import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import rateLimit from 'express-rate-limit';
import winston from 'winston';
import i18next from 'i18next';
import i18nextMiddleware from 'i18next-http-middleware';
import Backend from 'i18next-fs-backend';
import path from 'path';
import { fileURLToPath } from 'url';

// ...existing code for config, routes, middlewares...

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, 'config', '.env') });

const app = express();
const httpServer = createServer(app);
const io = new SocketIO(httpServer, { cors: { origin: process.env.FRONTEND_URL, methods: ["GET", "POST"] } });

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

// i18n setup
await i18next
  .use(Backend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    fallbackLng: 'en',
    backend: { loadPath: path.join(__dirname, 'locales/{{lng}}/translation.json') },
    preload: ['en', 'id'],
    detection: { order: ['header', 'querystring', 'cookie'] }
  });
app.use(i18nextMiddleware.handle(i18next));

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(helmet());
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => logger.info('MongoDB connected'))
  .catch(err => logger.error('MongoDB connection error:', err));



// Import routes and middlewares
import auditRoutes from './routes/audit.js';
import { authenticate, authorize } from './middlewares/auth.js';
import { audit } from './middlewares/audit.js';
import swaggerRouter from './swagger.js';

// API docs
app.use('/api-docs', swaggerRouter);



import ticketsRoutes from './routes/tickets.js';
import blogRoutes from './routes/blog.js';
// API routes
app.use('/api/audit-logs', auditRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/tickets', ticketsRoutes);

// Example protected route (for demo, remove if not needed)
// app.post('/api/sensitive-action', authenticate, authorize('admin', 'moderator'), audit('sensitive-action'), (req, res) => {
//   res.json({ message: 'Sensitive action performed' });
// });


// Global error handler
app.use((err, req, res, next) => {
  logger.error(err.stack || err.message);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
