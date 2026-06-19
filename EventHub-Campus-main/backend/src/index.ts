import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import mongoose from 'mongoose';
import userRoutes from './routes/userRoutes';
import eventRoutes from './routes/eventRoutes';
import venueRoutes from './routes/venueRoutes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';
import app from './app';

const port = process.env.PORT || 3000;

app.use(cors({
  origin: [
    'http://localhost:4200',
    'http://localhost:4300',
    'https://eventhub-campus.netlify.app'
  ],
  credentials: true
}));

// Middleware to parse JSON bodies
app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'UP' });
});

// Use the user routes for any requests to /api/users
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/venues', venueRoutes);

//  Swagger 
if (process.env.NODE_ENV !== 'test') {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

app.listen(port, () => {
  console.log(`Backend server is running on port ${port}`);
});

