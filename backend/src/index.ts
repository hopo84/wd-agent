import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import { apiRouter } from './api';
import { errorHandler } from './middleware/errorHandler';
import { SchedulerService } from './scheduler/SchedulerService';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', apiRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 WD-Agent backend running on http://localhost:${PORT}`);
  
  // Initialize scheduler if enabled
  if (process.env.SCHEDULER_ENABLED === 'true') {
    const scheduler = SchedulerService.getInstance();
    await scheduler.initialize();
    console.log('⏰ Scheduler service initialized');
  }
});

export { app };
