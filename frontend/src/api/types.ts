// Tipos de usuario
export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'cashier' | 'inventory_manager';
}

// Tipos de producto
export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
}

// Tipos de venta
export interface SaleItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: number;
  items: SaleItem[];
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  total: number;
  createdAt: string;
  cashierId: number;
  cashierName: string;
}

export interface CreateSaleRequest {
  items: {
    productId: number;
    quantity: number;
  }[];
  discountPercentage: number;
}

// Tipos de respuesta de API
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface SalesResponse {
  sale: Sale;
  message: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
}