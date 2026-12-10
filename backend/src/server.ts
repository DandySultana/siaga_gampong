import { createApp } from './app';
import { env } from './config/env';
import { regionPoller } from './services/poller';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`[Siaga Gampong Backend] Listening on http://localhost:${env.PORT}`);
  console.log(
    `[Siaga Gampong Backend] Mode: ${
      env.hasRealMagmaCredentials
        ? 'LIVE MAGMA API v2'
        : 'Placeholder MAGMA v2 + LIVE Public Geospatial & Open-Meteo'
    }`
  );
  regionPoller.start();
});

const shutdown = () => {
  regionPoller.stop();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
