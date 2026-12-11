import crypto from 'crypto';
import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { z } from 'zod';
import { env } from './config/env';
import {
  ALL_REGIONS,
  findNearestRegion,
  getRegionById,
  PROVINCE_REGISTRY,
  REGION_IDS,
} from './config/regions';
import { magmaClient } from './services/magmaClient';
import { notificationProvider } from './services/notificationProvider';
import { regionPoller } from './services/poller';
import { buildRegionSummary } from './services/regionAggregator';
import { HazardCategory, RegionId } from './types/geohazard';

const SummaryQuerySchema = z.object({
  region: z.enum(REGION_IDS),
});

const DetailParamsSchema = z.object({
  region: z.enum(REGION_IDS),
  category: z.enum(['ground_movement', 'volcano', 'earthquake']),
});

const MyLocationQuerySchema = z.object({
  // Official MAGMA Indonesia coordinate bounds (-11.5..6.5, 94.5..141.5)
  lat: z.coerce.number().min(-11.5).max(6.5),
  lng: z.coerce.number().min(94.5).max(141.5),
});

const AdminTestNotifBodySchema = z.object({
  region: z.enum(REGION_IDS),
});

function timingSafeKeyMatch(expected: string, provided: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow native mobile clients (no Origin header) or configured origins
        if (!origin || env.allowedOriginsList.includes(origin) || env.NODE_ENV === 'development') {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST'],
    })
  );
  app.use(express.json({ limit: '16kb' }));

  // Protect backend from abusive client loops
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        error: 'Terlalu banyak permintaan. Silakan coba lagi sebentar.',
      },
    })
  );

  // 1. Health & compliance status endpoint (never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'siaga-gampong-backend',
      sourceAttribution: 'MAGMA Indonesia, PVMBG',
      disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
      magmaMode: env.hasRealMagmaCredentials
        ? 'live_magma_v2'
        : 'live_public_geospatial_plus_placeholder',
      publicGeospatialLive: env.ENABLE_PUBLIC_GEOHAZARD_LIVE,
      openMeteoLive: env.ENABLE_OPEN_METEO_LIVE,
      notificationProvider: notificationProvider.providerName,
      pollIntervalSeconds: env.POLL_INTERVAL_SECONDS,
      cacheTtlSeconds: env.CACHE_TTL_SECONDS,
      timestampIso: new Date().toISOString(),
    });
  });

  // 2. Modular province & kabupaten/kota registry
  app.get('/api/regions', (_req: Request, res: Response) => {
    res.json({
      success: true,
      provinces: PROVINCE_REGISTRY,
      regions: ALL_REGIONS,
      sourceAttribution: 'MAGMA Indonesia, PVMBG',
      disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
    });
  });

  // 3. Single-call regional dashboard + widget summary (MAGMA + Open-Meteo)
  app.get('/api/summary', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = SummaryQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: 'Parameter region tidak valid.',
          allowedRegions: REGION_IDS,
        });
        return;
      }

      const regionId: RegionId = parsed.data.region;
      const summary = await buildRegionSummary(regionId);
      res.json(summary);
    } catch (err) {
      next(err);
    }
  });

  // 4. Detail endpoint for a specific hazard category in a region
  app.get('/api/detail/:region/:category', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = DetailParamsSchema.safeParse(req.params);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: 'Parameter region atau category tidak valid.',
        });
        return;
      }

      const regionId: RegionId = parsed.data.region;
      const category: HazardCategory = parsed.data.category;
      const summary = regionPoller.getLatestCached(regionId) ?? (await buildRegionSummary(regionId));
      const detail = summary.hazards[category];

      res.json({
        success: true,
        regionId: summary.regionId,
        regionName: summary.regionName,
        sourceAttribution: summary.sourceAttribution,
        disclaimer: summary.disclaimer,
        updatedAtDisplay: summary.updatedAtDisplay,
        isOfflineCache: summary.isOfflineCache,
        data: detail,
      });
    } catch (err) {
      next(err);
    }
  });

  // 5. GPS Geohazard Location Awareness (proxies official MAGMA public /my-location)
  app.get('/api/my-location', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = MyLocationQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: 'Koordinat lat (-11.5..6.5) dan lng (94.5..141.5) tidak valid untuk wilayah Indonesia.',
        });
        return;
      }

      const { lat, lng } = parsed.data;
      const nearestRegion = findNearestRegion(lat, lng);
      const magmaLocation = await magmaClient.getMyLocation(lat, lng);

      res.json({
        success: true,
        nearestRegion,
        magmaLocation: magmaLocation?.data ?? null,
        sourceAttribution: 'MAGMA Indonesia, PVMBG',
        updatedAtIso: new Date().toISOString(),
        disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
      });
    } catch (err) {
      next(err);
    }
  });

  // 6. Authenticated Admin Test Push Endpoint (disabled unless ADMIN_API_KEY is explicitly set)
  app.post('/api/admin/test-notification', async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!env.ADMIN_API_KEY) {
        res.status(403).json({
          success: false,
          error: 'Endpoint uji notifikasi dinonaktifkan karena ADMIN_API_KEY belum dikonfigurasi.',
        });
        return;
      }

      const providedKey = String(req.header('x-admin-api-key') || '');
      if (!providedKey || !timingSafeKeyMatch(env.ADMIN_API_KEY, providedKey)) {
        res.status(401).json({
          success: false,
          error: 'Autentikasi admin gagal.',
        });
        return;
      }

      const parsed = AdminTestNotifBodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: 'Body region tidak valid.',
        });
        return;
      }

      const region = getRegionById(parsed.data.region);
      if (!region) {
        res.status(404).json({ success: false, error: 'Wilayah tidak ditemukan.' });
        return;
      }

      const summary = await buildRegionSummary(region.id);
      const headline = summary.hazards[summary.headlineItemCategory];

      const result = await notificationProvider.sendTopicAlert({
        topic: region.fcmTopic,
        regionId: region.id,
        regionName: region.name,
        category: headline.category,
        title: `Informasi dari MAGMA — ${region.name}`,
        body: `${headline.title}. ${headline.shortActionVoice.id} Waktu: ${headline.publishedAtDisplay}. Sumber: MAGMA Indonesia, PVMBG. Bukan kanal peringatan resmi PVMBG.`,
        updatedAtDisplay: headline.publishedAtDisplay,
        shortActionId: headline.shortActionVoice.id,
        shortActionAceh: headline.shortActionVoice.aceh,
        shortActionGayo: headline.shortActionVoice.gayo,
      });

      res.json({
        success: true,
        provider: notificationProvider.providerName,
        result,
      });
    } catch (err) {
      next(err);
    }
  });

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, error: 'Endpoint tidak ditemukan.' });
  });

  // Safe error handler (never leaks stack traces in production)
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err.message);
    res.status(500).json({
      success: false,
      error: env.NODE_ENV === 'production' ? 'Terjadi kesalahan internal server.' : err.message,
    });
  });

  return app;
}
