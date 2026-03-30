import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { Product } from '../types/product';

const router = Router();
const dataFilePath = path.join(__dirname, '../data/products.json');

// GET /api/products
router.get('/', async (req: Request, res: Response) => {
  try {
    const data = await fs.readFile(dataFilePath, 'utf-8');
    const products: Product[] = JSON.parse(data);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Error al leer productos' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const data = await fs.readFile(dataFilePath, 'utf-8');
    const products: Product[] = JSON.parse(data);
    const product = products.find(p => p.id === req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Error al leer productos' });
  }
});

export default router;