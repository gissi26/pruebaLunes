import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readJSONFile, writeJSONFile, usersFile } from '../config/database';

interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: string;
}

class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        res.status(400).json({ status: 'error', message: 'All fields are required' });
        return;
      }

      const users: User[] = readJSONFile<User[]>(usersFile);

      // Check if user already exists
      const existingUser = users.find(u => u.email === email);
      if (existingUser) {
        res.status(409).json({ status: 'error', message: 'Email already registered' });
        return;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser: User = {
        id: Date.now().toString(),
        email,
        password: hashedPassword,
        name,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      writeJSONFile(usersFile, users);

      res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
        data: { id: newUser.id, email: newUser.email, name: newUser.name }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ status: 'error', message: 'Email and password are required' });
        return;
      }

      const users: User[] = readJSONFile<User[]>(usersFile);
      const user = users.find(u => u.email === email);

      if (!user) {
        res.status(401).json({ status: 'error', message: 'Invalid credentials' });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        res.status(401).json({ status: 'error', message: 'Invalid credentials' });
        return;
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || 'default-secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      res.json({
        status: 'success',
        message: 'Login successful',
        data: {
          token,
          user: { id: user.id, email: user.email, name: user.name }
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
  }

  static logout(_req: Request, res: Response): void {
    // For JWT, logout is handled client-side by removing the token
    res.json({
      status: 'success',
      message: 'Logout successful'
    });
  }
}

export default AuthController;