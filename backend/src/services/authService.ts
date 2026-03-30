import bcrypt from 'bcrypt';
import path from 'path';
import { User, UsersDatabase, LoginRequest, LoginResponse } from '../types/user';
import { generateToken } from '../utils/jwt';
import { readJsonFile } from '../utils/fileHelper';

const SALT_ROUNDS = 10;

export class AuthService {
  private usersFilePath: string;

  constructor() {
    this.usersFilePath = path.resolve(
      process.env.USERS_FILE_PATH || 
      path.join(__dirname, '../../data/users.json')
    );
  }

  /**
   * Valida las credenciales del usuario
   */
  public async validateCredentials(
    email: string, 
    password: string
  ): Promise<{ isValid: boolean; user?: User; error?: string }> {
    // Validaciones de entrada
    const validationError = this.validateInput(email, password);
    if (validationError) {
      return { isValid: false, error: validationError };
    }

    try {
      // Leer usuarios del archivo JSON
      const db = readJsonFile<UsersDatabase>(this.usersFilePath);
      
      // Buscar usuario por email
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        return { isValid: false, error: 'Credenciales inválidas' };
      }

      // Comparar contraseña con bcrypt
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        return { isValid: false, error: 'Credenciales inválidas' };
      }

      return { isValid: true, user };
    } catch (error) {
      console.error('Error en validateCredentials:', error);
      return { 
        isValid: false, 
        error: 'Error interno del servidor' 
      };
    }
  }

  /**
   * Autentica al usuario y genera un token JWT
   */
  public async login(credentials: LoginRequest): Promise<LoginResponse> {
    const { email, password } = credentials;

    const validationResult = await this.validateCredentials(email, password);
    
    if (!validationResult.isValid) {
      return {
        success: false,
        error: validationResult.error
      };
    }

    try {
      const user = validationResult.user!;
      
      // Generar token JWT
      const token = generateToken({
        userId: user.id,
        email: user.email
      });

      return {
        success: true,
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      };
    } catch (error) {
      console.error('Error en login:', error);
      return {
        success: false,
        error: 'Error al generar el token'
      };
    }
  }

  /**
   * Hashea una contraseña
   */
  public async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Valida el formato de email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(email: string, password: string): string | null {
    if (!email || typeof email !== 'string') {
      return 'El email es requerido';
    }

    if (!password || typeof password !== 'string') {
      return 'La contraseña es requerida';
    }

    if (!this.isValidEmail(email)) {
      return 'El formato del email es inválido';
    }

    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }

    return null;
  }
}

// Instancia singleton del servicio
export const authService = new AuthService();