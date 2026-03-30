import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getAllSales, getSaleById, createSale } from '../controllers/salesController';

const router = Router();

// GET /api/sales - Obtener todas las ventas (requiere auth)
router.get('/', authMiddleware, getAllSales);

// GET /api/sales/:id - Obtener venta por ID (requiere auth)
router.get('/:id', authMiddleware, getSaleById);

// POST /api/sales - Crear nueva venta (requiere auth)
router.post('/', authMiddleware, createSale);

export default router;