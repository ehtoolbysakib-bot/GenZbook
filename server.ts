import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './server/db';
import { initWebSocketServer } from './server/websocket';
import authRoutes from './server/routes/auth';
import postsRoutes from './server/routes/posts';
import storiesRoutes from './server/routes/stories';
import conversationsRoutes from './server/routes/conversations';
import marketplaceRoutes from './server/routes/marketplace';
import groupsRoutes from './server/routes/groups';
import notificationsRoutes from './server/routes/notifications';
import usersRoutes from './server/routes/users';
import adminRoutes from './server/routes/admin';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;
  const httpServer = http.createServer(app);

  // Initialize DB Connection
  await connectDB();

  // Initialize WebSocket Server
  initWebSocketServer(httpServer);

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Health check endpoint
  app.get('/api/health', (_, res) => {
    res.json({
      status: 'ok',
      service: 'GenZbook Backend API',
      timestamp: new Date().toISOString()
    });
  });

  // Mount API Endpoints FIRST
  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postsRoutes);
  app.use('/api/stories', storiesRoutes);
  app.use('/api/conversations', conversationsRoutes);
  app.use('/api/marketplace', marketplaceRoutes);
  app.use('/api/groups', groupsRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/admin', adminRoutes);

  // Vite development vs Production Static Asset Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 GenZbook Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup error:', err);
});
