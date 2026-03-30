import { Router, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { Product } from '../types/product';
import { SaleRequest, SaleItemDetail, Invoice } from '../types/sale';
import { AuthRequest, authenticateToken } from '../middleware/auth';

const router = Router();
const productsFilePath = path.join(__dirname, '../data/products.json');

// POST /api/sales
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { items, discount = 0 }: SaleRequest = req.body;

    // Validar que items sea un array no vacío
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Se requiere un array de items no vacío' });
    }

    // Validar porcentaje de descuento
    if (discount < 0 || discount > 100) {
      return res.status(400).json({ error: 'El descuento debe estar entre 0 y 100' });
    }

    // Leer productos actuales
    const productsData = await fs.readFile(productsFilePath, 'utf-8');
    const products: Product[] = JSON.parse(productsData);

    // Procesar cada item y calcular detalles
    const invoiceItems: SaleItemDetail[] = [];
    const productsToUpdate: Product[] = [...products];
    let subtotal = 0;

    for (const item of items) {
      const { productId, quantity } = item;

      // Validar cantidad
      if (!quantity || quantity <= 0 || !Number.isInteger(quantity)) {
        return res.status(400).json({ 
          error: `Cantidad inválida para el producto ${productId}` 
        });
      }

      // Buscar producto
      const productIndex = productsToUpdate.findIndex(p => p.id === productId);
      if (productIndex === -1) {
        return res.status(404).json({ error: `Producto ${productId} no encontrado` });
      }

      const product = productsToUpdate[productIndex];

      // Validar stock suficiente
      if (product.stock < quantity) {
        return res.status(400).json({ 
          error: `Stock insuficiente para el producto ${product.name}. 
                 Disponible: ${product.stock}, Solicitado: ${quantity}` 
        });
      }

      // Descontar stock
      productsToUpdate[productIndex].stock -= quantity;

      // Calcular subtotal del item
      const itemSubtotal = product.price * quantity;
      subtotal += itemSubtotal;

      // Agregar detalle del item a la factura
      invoiceItems.push({
        productId: product.id,
        name: product.name,
        quantity,
        unitPrice: product.price,
        subtotal: itemSubtotal
      });
    }

    // Calcular descuento y total
    const discountAmount = subtotal * (discount / 100);
    const total = subtotal - discountAmount;

    // Generar ID de factura
    const invoiceId = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Crear factura
    const invoice: Invoice = {
      id: invoiceId,
      items: invoiceItems,
      subtotal: Math.round(subtotal * 100) / 100,
      discountPercentage: discount,
      discountAmount: Math.round(discountAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
      createdAt: new Date().toISOString()
    };

    // Persistir productos actualizados
    await fs.writeFile(productsFilePath, JSON.stringify(productsToUpdate, null, 2));

    // Retornar factura
    res.status(201).json({
      success: true,
      message: 'Venta procesada exitosamente',
      invoice
    });

  } catch (error) {
    console.error('Error al procesar venta:', error);
    res.status(500).json({ error: 'Error interno al procesar la venta' });
  }
});

export default router;