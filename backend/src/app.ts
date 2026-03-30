import express from 'express';
import productsRouter from './routes/products';
import salesRouter from './routes/sales';

const app = express();

app.use(express.json());

// Rutas
app.use('/api/products', productsRouter);
app.use('/api/sales', salesRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;