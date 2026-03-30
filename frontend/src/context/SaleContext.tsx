import React, { createContext, useContext, useCallback, ReactNode, useState } from 'react';
import { api } from '../api';
import { Sale, ApiResponse, Product } from '../api/types';

interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface SaleContextType {
  currentSale: SaleItem[];
  isProcessing: boolean;
  error: string | null;
  addToSale: (product: Product, quantity: number) => void;
  removeFromSale: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearSale: () => void;
  processSale: (paymentMethod: 'cash' | 'card' | 'transfer') => Promise<Sale | null>;
  getTotal: () => number;
  onSaleComplete: (callback: () => void) => void;
}

const SaleContext = createContext<SaleContextType | undefined>(undefined);

export const SaleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentSale, setCurrentSale] = useState<SaleItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [onCompleteCallback, setOnCompleteCallback] = useState<(() => void) | null>(null);

  const addToSale = useCallback((product: Product, quantity: number) => {
    setCurrentSale(prev => {
      const existingIndex = prev.findIndex(item => item.productId === product.id);
      
      if (existingIndex >= 0) {
        const updated = [...prev];
        const newQuantity = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQuantity,
          subtotal: newQuantity * updated[existingIndex].unitPrice,
        };
        return updated;
      }
      
      return [...prev, {
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice: product.price,
        subtotal: quantity * product.price,
      }];
    });
    setError(null);
  }, []);

  const removeFromSale = useCallback((productId: string) => {
    setCurrentSale(prev => prev.filter(item => item.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCurrentSale(prev => prev.filter(item => item.productId !== productId));
      return;
    }
    
    setCurrentSale(prev => prev.map(item => 
      item.productId === productId
        ? { ...item, quantity, subtotal: quantity * item.unitPrice }
        : item
    ));
  }, []);

  const clearSale = useCallback(() => {
    setCurrentSale([]);
    setError(null);
  }, []);

  const getTotal = useCallback(() => {
    return currentSale.reduce((sum, item) => sum + item.subtotal, 0);
  }, [currentSale]);

  const processSale = useCallback(async (paymentMethod: 'cash' | 'card' | 'transfer'): Promise<Sale | null> => {
    if (currentSale.length === 0) {
      setError('No hay productos en la venta');
      return null;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const saleData = {
        items: currentSale.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        paymentMethod,
        total: getTotal(),
      };

      const response: ApiResponse<Sale> = await api.createSale(saleData);

      if (response.success && response.data) {
        setCurrentSale([]);
        
        // Notificar que la venta se completó
        if (onCompleteCallback) {
          onCompleteCallback();
        }
        
        return response.data;
      } else {
        throw new Error(response.message || 'Error al procesar venta');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error processing sale:', err);
      return null;
    } finally {
      setIsProcessing(false);
    }
  }, [currentSale, getTotal, onCompleteCallback]);

  const onSaleComplete = useCallback((callback: () => void) => {
    setOnCompleteCallback(() => callback);
  }, []);

  const value: SaleContextType = {
    currentSale,
    isProcessing,
    error,
    addToSale,
    removeFromSale,
    updateQuantity,
    clearSale,
    processSale,
    getTotal,
    onSaleComplete,
  };

  return <SaleContext.Provider value={value}>{children}</SaleContext.Provider>;
};

export const useSale = (): SaleContextType => {
  const context = useContext(SaleContext);
  if (context === undefined) {
    throw new Error('useSale must be used within a SaleProvider');
  }
  return context;
};

export default SaleContext;