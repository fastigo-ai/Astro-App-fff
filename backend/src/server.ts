import 'dotenv/config';
import http from 'http';
import app from './app';
import { cacheService } from './shared/services/redis.service';
import { connectMongo, closeMongo } from './shared/db/mongo.service';
import { hydrateAllCollectionsFromMongo, flushMongoWrites, seedDefaultPrograms } from './shared/db/dbStore';
import { initAstrologyWebSocket } from './shared/services/astrologyWs.service';
import { initRealtimeWebSocket } from './shared/services/realtimeWs.service';

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    // 1. Connect to MongoDB (via DATABASE_URL) & hydrate collections
    await connectMongo();
    await hydrateAllCollectionsFromMongo();
    seedDefaultPrograms();

    // 2. Connect to Redis (Upstash / Cloud / Local) with fallback
    await cacheService.ensureConnection();

    // 3. Start HTTP + WebSocket listener
    const server = http.createServer(app);
    initAstrologyWebSocket(server);
    initRealtimeWebSocket(server);
    server.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`🚀 API Server running on port ${PORT} (Accessible via LAN)`);
      console.log(`📚 Swagger Docs available at http://localhost:${PORT}/api-docs`);
    });

    let shuttingDown = false;
    const shutdown = async () => {
      if (shuttingDown) return;
      shuttingDown = true;
      const forceTimer = setTimeout(() => process.exit(0), 1000);
      forceTimer.unref();

      try {
        await flushMongoWrites();
        await closeMongo();
      } catch {}

      server.close(() => process.exit(0));
      server.closeAllConnections?.();
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
