import { Router, Request, Response } from 'express';

const router = Router();

// Endpoint de prueba para usuarios
router.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Ruta de usuarios (placeholder)',
    endpoints: {
      login: 'POST /api/users/login',
      register: 'POST /api/users/register'
    }
  });
});

router.post('/login', (req: Request, res: Response) => {
  // Placeholder para login - en producción usar JWT
  const { username, password } = req.body;
  
  if (!username || !password) {
    res.status(400).json({
      success: false,
      message: 'Username y password son requeridos'
    });
    return;
  }

  // Simulacro de autenticación (reemplazar con lógica real)
  res.json({
    success: true,
    token: 'simulated-jwt-token-for-testing',
    user: {
      id: 1,
      username: username,
      role: 'user'
    }
  });
});

router.post('/register', (req: Request, res: Response) => {
  const { username, password, email } = req.body;
  
  if (!username || !password || !email) {
    res.status(400).json({
      success: false,
      message: 'Todos los campos son requeridos'
    });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Usuario registrado exitosamente',
    user: {
      id: 1,
      username: username,
      email: email,
      role: 'user'
    }
  });
});

export default router;