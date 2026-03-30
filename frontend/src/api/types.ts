export interface Product {
  id: string | number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}