import { Router } from 'express';
import { login, verifyToken } from '../controllers/userController';

const router = Router();

// POST /api/login - Iniciar sesión
router.post('/', login);

// POST /api/login/verify - Verificar token
router.post('/verify', verifyToken);

export default router;