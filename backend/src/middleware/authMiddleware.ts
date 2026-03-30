import { Request, Response, NextFunction } from 'express';

interface AuthRequest extends Request {
  user?: {
    id: number;
    username: string;
    role?: string;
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
    res.status(401).json({
      success: false,
      message: 'Token de autenticación requerido.'
    });
    return;
  }

  // En un entorno real, verificarías el token con JWT u otro método
  // Ejemplo básico de validación:
  try {
    // Simulación de decodificación de token
    // En producción, usa: const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const decoded = decodeToken(token);

    if (!decoded) {
      res.status(403).json({
        success: false,
        message: 'Token inválido o expirado.'
      });
      return;
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Error al validar el token.'
    });
    return;
  }
};

// Función auxiliar para decodificar token (simplificada)
function decodeToken(token: string): { id: number; username: string; role?: string } | null {
  try {
    // En producción real, usar jwt.verify()
    // Por ahora, aceptamos tokens en formato simple: "user_id-username-role"
    // O tokens JWT simulados
    
    if (token.includes('.')) {
      // Parece ser un JWT
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
        return payload;
      }
    }
    
    // Token simple: "id-username-role"
    const parts = token.split('-');
    if (parts.length >= 2) {
      return {
        id: parseInt(parts[0], 10),
        username: parts[1],
        role: parts[2] || 'user'
      };
    }
    
    return null;
  } catch (error) {
    return null;
  }
}

// Middleware opcional para verificar rol de administrador
export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere rol de administrador.'
    });
    return;
  }
  next();
};