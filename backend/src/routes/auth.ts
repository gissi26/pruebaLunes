import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import { generateToken } from '../utils/jwt';

const router = Router();

// Interfaz para el usuario del archivo JSON
interface User {
  id: string;
  username: string;
  email: string;
  password: string; // Hash bcrypt
  createdAt: string;
}

// Interfaz para la respuesta de login
interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: {
    id: string;
    username: string;
    email: string;
  };
  error?: string;
}

// Interfaz para el cuerpo de la solicitud de login
interface LoginBody {
  username?: string;
  password?: string;
}

// Función para leer usuarios del archivo JSON
const getUsersFromFile = (): User[] => {
  try {
    const usersPath = path.join(__dirname, '../data/users.json');
    const data = fs.readFileSync(usersPath, 'utf-8');
    const users = JSON.parse(data);
    return users.users || [];
  } catch (error) {
    console.error('Error al leer el archivo de usuarios:', error);
    return [];
  }
};

// Ruta POST /api/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password }: LoginBody = req.body;

    // Validación de entrada
    if (!username || !password) {
      const response: LoginResponse = {
        success: false,
        error: 'Username y password son requeridos.'
      };
      res.status(400).json(response);
      return;
    }

    // Validar que username y password sean strings
    if (typeof username !== 'string' || typeof password !== 'string') {
      const response: LoginResponse = {
        success: false,
        error: 'Username y password deben ser strings.'
      };
      res.status(400).json(response);
      return;
    }

    // Validar longitud mínima
    if (username.trim().length < 3 || password.trim().length < 6) {
      const response: LoginResponse = {
        success: false,
        error: 'Username debe tener al menos 3 caracteres y password al menos 6 caracteres.'
      };
      res.status(400).json(response);
      return;
    }

    // Obtener usuarios del archivo
    const users = getUsersFromFile();

    if (users.length === 0) {
      const response: LoginResponse = {
        success: false,
        error: 'No se encontraron usuarios en el sistema.'
      };
      res.status(500).json(response);
      return;
    }

    // Buscar usuario por username
    const user = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase().trim()
    );

    if (!user) {
      const response: LoginResponse = {
        success: false,
        error: 'Credenciales inválidas. Usuario no encontrado.'
      };
      res.status(401).json(response);
      return;
    }

    // Comparar password con bcrypt
    const isPasswordValid = await bcrypt.compare(password.trim(), user.password);

    if (!isPasswordValid) {
      const response: LoginResponse = {
        success: false,
        error: 'Credenciales inválidas. Password incorrecto.'
      };
      res.status(401).json(response);
      return;
    }

    // Generar token JWT
    const token = generateToken({
      id: user.id,
      username: user.username,
      email: user.email
    });

    // Respuesta exitosa
    const response: LoginResponse = {
      success: true,
      message: 'Login exitoso.',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error en el proceso de login:', error);
    const response: LoginResponse = {
      success: false,
      error: 'Error interno del servidor. Por favor, intente más tarde.'
    };
    res.status(500).json(response);
  }
});

// Ruta de prueba para verificar que el auth funciona
router.get('/test', (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: 'Ruta de autenticación funcionando correctamente.'
  });
});

export default router;