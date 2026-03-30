import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { api } from '../api';
import { Product, ApiResponse } from '../api/types';

interface ProductContextType {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  refetchProducts: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<Product>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  updateStock: (id: string, quantity: number) => Promise<void>;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response: ApiResponse<Product[]> = await api.getProducts();
      if (response.success && response.data) {
        setProducts(response.data);
      } else {
        throw new Error(response.message || 'Error al obtener productos');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error fetching products:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Auto-fetch cuando se dispara refreshTrigger
  useEffect(() => {
    if (refreshTrigger > 0) {
      refetchProducts();
    }
  }, [refreshTrigger, refetchProducts]);

  // Fetch inicial
  useEffect(() => {
    refetchProducts();
  }, [refetchProducts]);

  const addProduct = useCallback(async (product: Omit<Product, 'id'>): Promise<Product> => {
    try {
      const response: ApiResponse<Product> = await api.createProduct(product);
      if (response.success && response.data) {
        setProducts(prev => [...prev, response.data!]);
        triggerRefresh();
        return response.data;
      } else {
        throw new Error(response.message || 'Error al crear producto');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    }
  }, [triggerRefresh]);

  const updateProduct = useCallback(async (id: string, product: Partial<Product>): Promise<Product> => {
    try {
      const response: ApiResponse<Product> = await api.updateProduct(id, product);
      if (response.success && response.data) {
        setProducts(prev => prev.map(p => p.id === id ? response.data! : p));
        triggerRefresh();
        return response.data;
      } else {
        throw new Error(response.message || 'Error al actualizar producto');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    }
  }, [triggerRefresh]);

  const deleteProduct = useCallback(async (id: string): Promise<void> => {
    try {
      const response: ApiResponse<void> = await api.deleteProduct(id);
      if (response.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
        triggerRefresh();
      } else {
        throw new Error(response.message || 'Error al eliminar producto');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    }
  }, [triggerRefresh]);

  const updateStock = useCallback(async (id: string, quantity: number): Promise<void> => {
    try {
      const response: ApiResponse<Product> = await api.updateProduct(id, { quantity });
      if (response.success && response.data) {
        setProducts(prev => prev.map(p => p.id === id ? response.data! : p));
        triggerRefresh();
      } else {
        throw new Error(response.message || 'Error al actualizar stock');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    }
  }, [triggerRefresh]);

  const value: ProductContextType = {
    products,
    isLoading,
    error,
    refetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    refreshTrigger,
    triggerRefresh,
  };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
};

export const useProducts = (): ProductContextType => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

export default ProductContext;