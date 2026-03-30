import { Router } from 'express';
import { login, register } from '../controllers/authController';

const router = Router();

/**
 * POST /api/login
 * Autentica usuario y devuelve token JWT
 */
router.post('/login', login);

/**
 * POST /api/register
 * Registra un nuevo usuario
 */
router.post('/register', register);

export default router;