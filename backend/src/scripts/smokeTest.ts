import http from 'http';
import { createApp } from '../app';

async function run() {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind ephemeral port');
  }
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    const health = (await healthRes.json()) as Record<string, unknown>;
    console.log('1) /api/health ->', healthRes.status, health.magmaMode, health.notificationProvider);
    if (healthRes.status !== 200) throw new Error('Health failed');

    // 2. Regions list
    const regionsRes = await fetch(`${baseUrl}/api/regions`);
    const regions = (await regionsRes.json()) as { regions: { id: string }[] };
    console.log('2) /api/regions ->', regionsRes.status, 'count =', regions.regions.length);
    if (regionsRes.status !== 200 || regions.regions.length !== 4) throw new Error('Regions failed');

    // 3. Summary across all 4 Aceh kabupaten/kota
    for (const r of regions.regions) {
      const sumRes = await fetch(`${baseUrl}/api/summary?region=${r.id}`);
      const sum = (await sumRes.json()) as {
        regionName: string;
        sourceAttribution: string;
        disclaimer: string;
        headlineItemCategory: string;
        openMeteo: { conditionLabel: string; temperatureC: number };
      };
      if (sumRes.status !== 200) throw new Error(`Summary failed for ${r.id}`);
      if (sum.sourceAttribution !== 'MAGMA Indonesia, PVMBG') {
        throw new Error(`Missing MAGMA attribution for ${r.id}`);
      }
      if (!sum.disclaimer.includes('bukan kanal peringatan resmi PVMBG')) {
        throw new Error(`Missing disclaimer for ${r.id}`);
      }
      console.log(
        `3) /api/summary?region=${r.id} -> 200`,
        `${sum.regionName} | headline=${sum.headlineItemCategory} | Open-Meteo=${sum.openMeteo.conditionLabel} ${sum.openMeteo.temperatureC}C`
      );
    }

    // 4. Detail endpoint
    const detRes = await fetch(`${baseUrl}/api/detail/bener_meriah/ground_movement`);
    const det = (await detRes.json()) as { success: boolean; data: { title: string; actionSteps: string[] } };
    console.log(
      '4) /api/detail/bener_meriah/ground_movement ->',
      detRes.status,
      det.data.title,
      `steps=${det.data.actionSteps.length}`
    );
    if (detRes.status !== 200 || !det.success) throw new Error('Detail endpoint failed');

    // 5. Live MAGMA public my-location for Banda Aceh
    const locRes = await fetch(`${baseUrl}/api/my-location?lat=5.5483&lng=95.3238`);
    const loc = (await locRes.json()) as {
      nearestRegion: { name: string };
      magmaLocation: Record<string, unknown> | null;
    };
    console.log('5) /api/my-location (Banda Aceh) ->', locRes.status, {
      nearest: loc.nearestRegion.name,
      hasLiveMagmaPolygon: Boolean(loc.magmaLocation),
      kabKota: loc.magmaLocation?.kab_kota,
    });
    if (locRes.status !== 200) throw new Error('my-location failed');

    // 6. Security & validation checks (invalid region, out-of-range coords, unauth admin, unknown route)
    const badRegion = await fetch(`${baseUrl}/api/summary?region=invalid_city`);
    const badCoord = await fetch(`${baseUrl}/api/my-location?lat=99&lng=200`);
    const badDetail = await fetch(`${baseUrl}/api/detail/bener_meriah/tsunami_fake`);
    const unauthAdmin = await fetch(`${baseUrl}/api/admin/test-notification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ region: 'bener_meriah' }),
    });
    const notFound = await fetch(`${baseUrl}/api/does-not-exist`);
    console.log(
      '6) Security & validation ->',
      `badRegion=${badRegion.status}`,
      `badCoord=${badCoord.status}`,
      `badDetail=${badDetail.status}`,
      `unauthAdmin=${unauthAdmin.status}`,
      `notFound=${notFound.status}`
    );
    if (
      badRegion.status !== 400 ||
      badCoord.status !== 400 ||
      badDetail.status !== 400 ||
      unauthAdmin.status !== 403 ||
      notFound.status !== 404
    ) {
      throw new Error('Security/validation check failed');
    }

    console.log('ALL BACKEND SMOKE TESTS PASSED!');
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
