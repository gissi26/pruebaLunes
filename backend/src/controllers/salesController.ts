import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';

// Datos de ejemplo para ventas
let sales = [
  { id: 1, productId: 1, quantity: 2, total: 30000, date: '2024-03-15', userId: 1 },
  { id: 2, productId: 2, quantity: 5, total: 1750, date: '2024-03-16', userId: 2 },
  { id: 3, productId: 3, quantity: 1, total: 1200, date: '2024-03-17', userId: 1 },
];

let nextId = 4;

// GET /api/sales
export const getAllSales = (req: AuthRequest, res: Response): void => {
  res.json({
    success: true,
    data: sales,
    total: sales.length,
    user: req.user?.username
  });
};

// GET /api/sales/:id
export const getSaleById = (req: AuthRequest, res: Response): void => {
  const id = parseInt(req.params.id);
  const sale = sales.find(s => s.id === id);

  if (!sale) {
    res.status(404).json({
      success: false,
      error: 'Venta no encontrada'
    });
    return;
  }

  res.json({
    success: true,
    data: sale
  });
};

// POST /api/sales
export const createSale = (req: AuthRequest, res: Response): void => {
  const { productId, quantity, total } = req.body;

  if (!productId || !quantity || !total) {
    res.status(400).json({
      success: false,
      error: 'Faltan campos requeridos: productId, quantity, total'
    });
    return;
  }

  const newSale = {
    id: nextId++,
    productId,
    quantity,
    total,
    date: new Date().toISOString().split('T')[0],
    userId: req.user?.id || 0
  };

  sales.push(newSale);

  res.status(201).json({
    success: true,
    message: 'Venta creada exitosamente',
    data: newSale
  });
};