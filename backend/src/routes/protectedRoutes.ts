import { Router, Request, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/authenticateToken';

const router = Router();

/**
 * GET /api/protected
 * Ruta protegida que requiere token JWT válido
 */
router.get('/protected', authenticateToken, (req: AuthRequest, res: Response) => {
  res.json({
    message: 'Acceso concedido a ruta protegida',
    user: req.user
  });
});

/**
 * GET /api/profile
 * Obtiene perfil del usuario autenticado
 */
router.get('/profile', authenticateToken, (req: AuthRequest, res: Response) => {
  res.json({
    user: req.user
  });
});

export default router;