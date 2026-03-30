import { Router, Request, Response } from 'express';
import UserController from '../controllers/user.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', (req: Request, res: Response) => UserController.getAllUsers(req, res));
router.get('/:id', (req: Request, res: Response) => UserController.getUserById(req, res));
router.put('/:id', (req: Request, res: Response) => UserController.updateUser(req, res));
router.delete('/:id', (req: Request, res: Response) => UserController.deleteUser(req, res));

export default router;