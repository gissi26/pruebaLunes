import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticateToken } from '../middleware/authenticateToken';

const router = Router();

/**
 * @route   POST /api/login
 * @desc    Autentica al usuario y devuelve un token JWT
 * @access  Public
 */
router.post('/login', authController.login);

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', authController.healthCheck);

/**
 * @route   GET /api/protected
 * @desc    Endpoint protegido de ejemplo
 * @access  Private
 */
router.get('/protected', authenticateToken, (req, res) => {
  const authReq = req as any;
  res.status(200).json({
    success: true,
    message: 'Acceso concedido a ruta protegida',
    user: {
      id: authReq.userId,
      email: authReq.userEmail
    }
  });
});

export default router;