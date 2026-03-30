import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { LoginRequest } from '../types/user';

export class AuthController {
  /**
   * POST /api/login
   * Autentica al usuario y devuelve un token JWT
   */
  public login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password } = req.body as LoginRequest;

      // Validar que se enviaron las credenciales
      if (!email || !password) {
        res.status(400).json({
          success: false,
          error: 'Email y contraseña son requeridos'
        });
        return;
      }

      // Ejecutar login a través del servicio
      const result = await authService.login({ email, password });

      if (!result.success) {
        res.status(401).json({
          success: false,
          error: result.error
        });
        return;
      }

      // Login exitoso
      res.status(200).json({
        success: true,
        message: result.message,
        token: result.token,
        user: result.user
      });
    } catch (error) {
      console.error('Error en AuthController.login:', error);
      
      // Manejo de errores inesperados
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  };

  /**
   * GET /api/health
   * Health check endpoint
   */
  public healthCheck = (_req: Request, res: Response): void => {
    res.status(200).json({
      status: 'ok',
      service: 'auth',
      timestamp: new Date().toISOString()
    });
  };
}

// Instancia singleton del controlador
export const authController = new AuthController();