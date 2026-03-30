import { Router } from 'express';
import { createSale, getSaleHistory } from '../controllers/salesController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

/**
 * @route POST /api/sales
 * @desc Crear una nueva venta y actualizar inventario
 * @access Private (requiere autenticación)
 * @body { items: [{ productId: number, quantity: number }], discount?: number }
 */
router.post('/', authenticateToken, createSale);

/**
 * @route GET /api/sales/history
 * @desc Obtener historial de ventas
 * @access Private (requiere autenticación)
 */
router.get('/history', authenticateToken, getSaleHistory);

export default router;