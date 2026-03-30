import jwt from 'jsonwebtoken';
import { JwtPayload } from '../middleware/authenticateToken';

interface GenerateTokenOptions {
  expiresIn?: string;
}

interface UserData {
  id: string;
  username: string;
  email: string;
}

const generateToken = (
  user: UserData,
  options: GenerateTokenOptions = {}
): string => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error('JWT_SECRET no está configurado en las variables de entorno');
  }

  // Payload del token
  const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
    id: user.id,
    username: user.username,
    email: user.email
  };

  // Configuración del token
  const tokenOptions: jwt.SignOptions = {
    expiresIn: options.expiresIn || process.env.JWT_EXPIRES_IN || '24h'
  };

  // Generar el token
  const token = jwt.sign(payload, jwtSecret, tokenOptions);

  return token;
};

const verifyToken = (token: string): JwtPayload => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error('JWT_SECRET no está configurado en las variables de entorno');
  }

  const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
  return decoded;
};

export { generateToken, verifyToken };