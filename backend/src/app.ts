import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { requestLogger } from './middlewares/logging.middleware';
import { errorHandler, HttpError } from './middlewares/error.middleware';
import apiRoutes from './routes';

const app: Application = express();

// Security Middlewares
app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin,
  })
);

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logger Middleware
app.use(requestLogger);

// API Endpoints
app.use('/api', apiRoutes);

// Catch-all route for unmatched paths (404 Not Found)
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

// Global Error Handler
app.use(errorHandler);

export default app;
