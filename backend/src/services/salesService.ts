import fs from 'fs';
import path from 'path';
import { AuthRequest } from '../middleware/auth';

interface SaleItem {
  productId: string;
  quantity: number;
}

interface SaleRequest {
  items: SaleItem[];
  discount?: number; // Descuento opcional en porcentaje (0-100)
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

interface InvoiceItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Invoice {
  id: string;
  date: string;
  customer?: {
    userId: string;
    userName: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  total: number;
  status: 'completed' | 'failed';
}

const DATA_DIR = path.join(__dirname, '../data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const SALES_FILE = path.join(DATA_DIR, 'sales.json');

export class SalesService {
  /**
   * Lee los productos del archivo JSON
   */
  private readProducts(): Product[] {
    try {
      const data = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error al leer productos:', error);
      return [];
    }
  }

  /**
   * Escribe los productos actualizados al archivo JSON
   */
  private writeProducts(products: Product[]): void {
    try {
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
    } catch (error) {
      console.error('Error al escribir productos:', error);
      throw new Error('Error al persistir los cambios en el inventario');
    }
  }

  /**
   * Lee las ventas/facturas del archivo JSON
   */
  private readSales(): Invoice[] {
    try {
      if (!fs.existsSync(SALES_FILE)) {
        return [];
      }
      const data = fs.readFileSync(SALES_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error al leer ventas:', error);
      return [];
    }
  }

  /**
   * Escribe una nueva factura al archivo JSON
   */
  private writeSale(invoice: Invoice): void {
    try {
      const sales = this.readSales();
      sales.push(invoice);
      fs.writeFileSync(SALES_FILE, JSON.stringify(sales, null, 2));
    } catch (error) {
      console.error('Error al escribir venta:', error);
      throw new Error('Error al persistir la factura');
    }
  }

  /**
   * Genera un ID único para la factura
   */
  private generateInvoiceId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `INV-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Valida que todos los productos existan y tengan stock suficiente
   */
  private validateStock(items: SaleItem[], products: Product[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    for (const item of items) {
      const product = products.find(p => p.id === item.productId);

      if (!product) {
        errors.push(`Producto con ID '${item.productId}' no encontrado`);
        continue;
      }

      if (item.quantity <= 0) {
        errors.push(`Cantidad inválida para producto '${product.name}': debe ser mayor a 0`);
        continue;
      }

      if (product.stock < item.quantity) {
        errors.push(
          `Stock insuficiente para '${product.name}': disponible=${product.stock}, solicitado=${item.quantity}`
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Calcula el subtotal de un item
   */
  private calculateItemSubtotal(product: Product, quantity: number): number {
    return product.price * quantity;
  }

  /**
   * Procesa una venta y genera la factura
   */
  public processSale(req: AuthRequest, saleRequest: SaleRequest): { success: boolean; invoice?: Invoice; error?: string; errors?: string[] } {
    // Validaciones básicas
    if (!saleRequest.items || saleRequest.items.length === 0) {
      return { success: false, error: 'La lista de items no puede estar vacía' };
    }

    // Validar descuento
    const discount = saleRequest.discount ?? 0;
    if (discount < 0 || discount > 100) {
      return { success: false, error: 'El descuento debe estar entre 0 y 100 por ciento' };
    }

    // Leer productos actuales
    const products = this.readProducts();

    // Validar stock
    const validation = this.validateStock(saleRequest.items, products);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    // Preparar los items de la factura y calcular subtotales
    const invoiceItems: InvoiceItem[] = [];
    let totalSubtotal = 0;

    for (const item of saleRequest.items) {
      const product = products.find(p => p.id === item.productId)!;
      const subtotal = this.calculateItemSubtotal(product, item.quantity);

      invoiceItems.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal
      });

      totalSubtotal += subtotal;

      // Descontar del stock
      product.stock -= item.quantity;
    }

    // Persistir productos actualizados
    this.writeProducts(products);

    // Calcular descuento y total
    const discountAmount = totalSubtotal * (discount / 100);
    const total = totalSubtotal - discountAmount;

    // Crear factura
    const invoice: Invoice = {
      id: this.generateInvoiceId(),
      date: new Date().toISOString(),
      customer: req.userId ? { userId: req.userId, userName: req.userName || 'Anónimo' } : undefined,
      items: invoiceItems,
      subtotal: Math.round(totalSubtotal * 100) / 100,
      discountPercentage: discount,
      discountAmount: Math.round(discountAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
      status: 'completed'
    };

    // Persistir factura
    this.writeSale(invoice);

    return { success: true, invoice };
  }
}

// Exportar instancia singleton
export const salesService = new SalesService();