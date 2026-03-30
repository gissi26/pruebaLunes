import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({ error: 'Token de autenticación requerido' });
    return;
  }

  // En un proyecto real, verificarías el token con JWT u otro método
  // Para este ejemplo, simulamos una validación básica
  if (token === 'valid-token' || token.startsWith('eyJ')) {
    req.user = { id: 'user-1', email: 'user@example.com' };
    next();
  } else {
    res.status(403).json({ error: 'Token inválido' });
  }
};