import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

interface SaleItem {
  productId: number;
  quantity: number;
}

interface SaleRequest {
  items: SaleItem[];
  discount?: number; // Descuento opcional en porcentaje (0-100)
}

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
}

interface InvoiceItem {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Invoice {
  invoiceNumber: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  total: number;
  status: 'completed' | 'failed';
  message?: string;
}

const DATA_FILE = path.join(__dirname, '../data/products.json');

function generateInvoiceNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${year}${month}${day}-${random}`;
}

function getProducts(): Product[] {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading products file:', error);
    return [];
  }
}

function saveProducts(products: Product[]): boolean {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error saving products file:', error);
    return false;
  }
}

export const createSale = async (req: Request, res: Response): Promise<void> => {
  try {
    const { items, discount = 0 }: SaleRequest = req.body;

    // Validar que items exista y no esté vacío
    if (!items || !Array.isArray(items) || items.length === 0) {
      const errorResponse: Invoice = {
        invoiceNumber: generateInvoiceNumber(),
        date: new Date().toISOString(),
        items: [],
        subtotal: 0,
        discountPercentage: 0,
        discountAmount: 0,
        total: 0,
        status: 'failed',
        message: 'La solicitud debe incluir un array de items válido.'
      };
      res.status(400).json(errorResponse);
      return;
    }

    // Validar descuento
    if (discount < 0 || discount > 100) {
      const errorResponse: Invoice = {
        invoiceNumber: generateInvoiceNumber(),
        date: new Date().toISOString(),
        items: [],
        subtotal: 0,
        discountPercentage: 0,
        discountAmount: 0,
        total: 0,
        status: 'failed',
        message: 'El descuento debe estar entre 0 y 100 por ciento.'
      };
      res.status(400).json(errorResponse);
      return;
    }

    // Obtener productos actuales
    const products = getProducts();

    // Validar cada item y calcular subtotales
    const invoiceItems: InvoiceItem[] = [];
    let subtotal = 0;
    const insufficientStock: string[] = [];

    for (const item of items) {
      // Validar campos del item
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        const errorResponse: Invoice = {
          invoiceNumber: generateInvoiceNumber(),
          date: new Date().toISOString(),
          items: [],
          subtotal: 0,
          discountPercentage: 0,
          discountAmount: 0,
          total: 0,
          status: 'failed',
          message: `Item inválido: productId y quantity son requeridos, quantity debe ser mayor a 0.`
        };
        res.status(400).json(errorResponse);
        return;
      }

      // Buscar producto
      const productIndex = products.findIndex(p => p.id === item.productId);

      if (productIndex === -1) {
        const errorResponse: Invoice = {
          invoiceNumber: generateInvoiceNumber(),
          date: new Date().toISOString(),
          items: [],
          subtotal: 0,
          discountPercentage: 0,
          discountAmount: 0,
          total: 0,
          status: 'failed',
          message: `Producto con ID ${item.productId} no encontrado.`
        };
        res.status(404).json(errorResponse);
        return;
      }

      const product = products[productIndex];

      // Validar stock
      if (product.stock < item.quantity) {
        insufficientStock.push(
          `Producto "${product.name}" (ID: ${product.id}): stock disponible ${product.stock}, solicitado ${item.quantity}`
        );
      }

      // Calcular subtotal del item
      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      invoiceItems.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: itemSubtotal
      });
    }

    // Si hay productos sin stock suficiente, rechazar la venta
    if (insufficientStock.length > 0) {
      const errorResponse: Invoice = {
        invoiceNumber: generateInvoiceNumber(),
        date: new Date().toISOString(),
        items: invoiceItems,
        subtotal,
        discountPercentage: discount,
        discountAmount: 0,
        total: subtotal,
        status: 'failed',
        message: `Stock insuficiente:\n${insufficientStock.join('\n')}`
      };
      res.status(400).json(errorResponse);
      return;
    }

    // Descontar stock de cada producto
    for (const item of items) {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex].stock -= item.quantity;
      }
    }

    // Persistir cambios en products.json
    const saved = saveProducts(products);
    if (!saved) {
      const errorResponse: Invoice = {
        invoiceNumber: generateInvoiceNumber(),
        date: new Date().toISOString(),
        items: invoiceItems,
        subtotal,
        discountPercentage: discount,
        discountAmount: 0,
        total: subtotal,
        status: 'failed',
        message: 'Error al guardar los cambios en el inventario.'
      };
      res.status(500).json(errorResponse);
      return;
    }

    // Calcular descuento y total
    const discountAmount = subtotal * (discount / 100);
    const total = subtotal - discountAmount;

    // Generar factura
    const invoice: Invoice = {
      invoiceNumber: generateInvoiceNumber(),
      date: new Date().toISOString(),
      items: invoiceItems,
      subtotal,
      discountPercentage: discount,
      discountAmount: Math.round(discountAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
      status: 'completed',
      message: 'Venta procesada exitosamente. Inventario actualizado.'
    };

    console.log(`[SALE COMPLETED] Invoice: ${invoice.invoiceNumber}, Total: $${invoice.total}`);

    res.status(201).json(invoice);
  } catch (error) {
    console.error('Error processing sale:', error);
    const errorResponse: Invoice = {
      invoiceNumber: generateInvoiceNumber(),
      date: new Date().toISOString(),
      items: [],
      subtotal: 0,
      discountPercentage: 0,
      discountAmount: 0,
      total: 0,
      status: 'failed',
      message: 'Error interno del servidor al procesar la venta.'
    };
    res.status(500).json(errorResponse);
  }
};

export const getSaleHistory = async (req: Request, res: Response): Promise<void> => {
  // Este endpoint podría implementar historial de ventas usando una base de datos
  // Por ahora retorna un mensaje indicando que se necesita persistencia
  res.status(501).json({
    message: 'Historial de ventas no implementado. Requiere persistencia en base de datos.'
  });
};