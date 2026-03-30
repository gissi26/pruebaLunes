import { Router, Request, Response } from 'express';
import TaskController from '../controllers/task.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', (req: Request, res: Response) => TaskController.getAllTasks(req, res));
router.get('/:id', (req: Request, res: Response) => TaskController.getTaskById(req, res));
router.post('/', (req: Request, res: Response) => TaskController.createTask(req, res));
router.put('/:id', (req: Request, res: Response) => TaskController.updateTask(req, res));
router.delete('/:id', (req: Request, res: Response) => TaskController.deleteTask(req, res));

export default router;