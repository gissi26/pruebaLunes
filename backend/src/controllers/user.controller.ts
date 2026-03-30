import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { readJSONFile, writeJSONFile, usersFile } from '../config/database';

interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: string;
}

class UserController {
  static getAllUsers(_req: Request, res: Response): void {
    try {
      const users: User[] = readJSONFile<User[]>(usersFile);
      const safeUsers = users.map(({ password, ...user }) => user);
      
      res.json({
        status: 'success',
        data: safeUsers
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
  }

  static getUserById(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const users: User[] = readJSONFile<User[]>(usersFile);
      const user = users.find(u => u.id === id);

      if (!user) {
        res.status(404).json({ status: 'error', message: 'User not found' });
        return;
      }

      const { password, ...safeUser } = user;
      
      res.json({
        status: 'success',
        data: safeUser
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
  }

  static updateUser(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const { name, email, password } = req.body;
      const users: User[] = readJSONFile<User[]>(usersFile);
      const userIndex = users.findIndex(u => u.id === id);

      if (userIndex === -1) {
        res.status(404).json({ status: 'error', message: 'User not found' });
        return;
      }

      if (name) users[userIndex].name = name;
      if (email) users[userIndex].email = email;
      if (password) {
        users[userIndex].password = bcrypt.hashSync(password, 10);
      }

      writeJSONFile(usersFile, users);

      const { password: _, ...safeUser } = users[userIndex];
      
      res.json({
        status: 'success',
        message: 'User updated successfully',
        data: safeUser
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
  }

  static deleteUser(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const users: User[] = readJSONFile<User[]>(usersFile);
      const filteredUsers = users.filter(u => u.id !== id);

      if (filteredUsers.length === users.length) {
        res.status(404).json({ status: 'error', message: 'User not found' });
        return;
      }

      writeJSONFile(usersFile, filteredUsers);

      res.json({
        status: 'success',
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
  }
}

export default UserController;