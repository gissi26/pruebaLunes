export interface SaleItem {
  productId: string;
  quantity: number;
}

export interface SaleRequest {
  items: SaleItem[];
  discount?: number; // Porcentaje de descuento (0-100)
}

export interface SaleItemDetail {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Invoice {
  id: string;
  items: SaleItemDetail[];
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  total: number;
  createdAt: string;
}