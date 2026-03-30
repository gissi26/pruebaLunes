import { AuthRequest } from '../middleware/authenticateToken';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
    }
  }
}

export {};