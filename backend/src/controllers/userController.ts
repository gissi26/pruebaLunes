import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

// Usuarios de ejemplo (en producción sería una base de datos)
const users = [
  { id: 1, username: 'admin', password: 'admin123', email: 'admin@prueba.com', role: 'admin' },
  { id: 2, username: 'vendedor', password: 'vendedor123', email: 'vendedor@prueba.com', role: 'vendedor' },
];

const JWT_SECRET = process.env.JWT_SECRET || 'pruebaLunes_secret_key_2024';

// POST /api/login
export const login = (req: Request, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({
      success: false,
      error: 'Username y password son requeridos'
    });
    return;
  }

  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    res.status(401).json({
      success: false,
      error: 'Credenciales inválidas'
    });
    return;
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    success: true,
    message: 'Login exitoso',
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    }
  });
};

// POST /api/login/verify
export const verifyToken = (req: Request, res: Response): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Token no proporcionado'
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({
      success: true,
      valid: true,
      user: decoded
    });
  } catch {
    res.status(401).json({
      success: false,
      valid: false,
      error: 'Token inválido o expirado'
    });
  }
};