import { Router } from 'express';
import { getProducts, getProductById } from '../controllers/productController';
import { authenticateToken } from '../middleware/authenticateToken';

const router = Router();

/**
 * @route   GET /api/products
 * @desc    Obtener todos los productos o filtrar por categoría
 * @access  Protected (requiere token JWT)
 * @query   category - Filtrar por categoría (opcional)
 * 
 * Ejemplos:
 *   GET /api/products                    - Todos los productos
 *   GET /api/products?category=electronics - Solo productos de electronics
 *   GET /api/products?category=clothing     - Solo productos de clothing
 *   GET /api/products?category=home         - Solo productos de home
 */
router.get('/', authenticateToken, getProducts);

/**
 * @route   GET /api/products/:id
 * @desc    Obtener un producto específico por ID
 * @access  Protected (requiere token JWT)
 * @param   id - ID del producto
 */
router.get('/:id', authenticateToken, getProductById);

export default router;