import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import productRoutes from './routes/productRoutes';
import salesRoutes from './routes/salesRoutes';
import userRoutes from './routes/userRoutes';

const app: Application = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging de requests (simple)
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Rutas de prueba/salud
app.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'API del backend de pruebaLunes funcionando',
    version: '1.0.0',
    endpoints: {
      products: '/api/products',
      sales: '/api/sales',
      users: '/api/users'
    }
  });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Rutas de la API
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/users', userRoutes);

// Ruta 404
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.path}`
  });
});

// Manejador de errores global
app.use((err: Error, req: Request, res: Response, next: express.NextFunction) => {
  console.error('Error global:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export default app;