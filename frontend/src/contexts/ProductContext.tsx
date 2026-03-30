import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { client } from '../api/client';

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
}

interface ProductState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

interface ProductContextType extends ProductState {
  fetchProducts: () => Promise<void>;
  updateProductStock: (productId: string, newStock: number) => void;
  refreshProducts: () => void;
  getProductById: (id: string) => Product | undefined;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProductState>({
    products: [],
    isLoading: false,
    error: null,
    lastUpdated: null,
  });
  
  const listenersRef = useRef<Set<() => void>>(new Set());
  const fetchInProgressRef = useRef(false);

  const notifyListeners = useCallback(() => {
    listenersRef.current.forEach(listener => listener());
  }, []);

  const fetchProducts = useCallback(async () => {
    if (fetchInProgressRef.current) return;
    
    fetchInProgressRef.current = true;
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await client.get('/products');
      const products: Product[] = response.data;
      
      setState({
        products,
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
      });
      notifyListeners();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al cargar productos';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    } finally {
      fetchInProgressRef.current = false;
    }
  }, [notifyListeners]);

  const updateProductStock = useCallback((productId: string, newStock: number) => {
    setState(prev => {
      const updatedProducts = prev.products.map(product =>
        product.id === productId
          ? { ...product, stock: newStock }
          : product
      );
      return {
        ...prev,
        products: updatedProducts,
        lastUpdated: new Date(),
      };
    });
    notifyListeners();
  }, [notifyListeners]);

  const refreshProducts = useCallback(() => {
    fetchProducts();
  }, [fetchProducts]);

  const getProductById = useCallback((id: string): Product | undefined => {
    return state.products.find(product => product.id === id);
  }, [state.products]);

  return (
    <ProductContext.Provider
      value={{
        ...state,
        fetchProducts,
        updateProductStock,
        refreshProducts,
        getProductById,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}

export function useProductSync() {
  const [, forceUpdate] = React.useState({});
  const listener = React.useCallback(() => forceUpdate({}), []);
  const listenersRef = React.useRef<Set<() => void>>();
  
  if (!listenersRef.current) {
    listenersRef.current = new Set();
  }
  
  React.useEffect(() => {
    const listeners = listenersRef.current!;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [listener]);
}