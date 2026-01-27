import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CartItem } from '../data/lotteryData';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  getCartCount: () => number;
  getCartTotal: () => number;
  getCartByPickType: () => Record<number, CartItem[]>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (item: CartItem) => {
    setCart(prev => [...prev, item]);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartCount = () => {
    return cart.length;
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.totalCost, 0);
  };

  const getCartByPickType = () => {
    return cart.reduce((acc, item) => {
      const pickType = item.lottery.pickType;
      if (!acc[pickType]) {
        acc[pickType] = [];
      }
      acc[pickType].push(item);
      return acc;
    }, {} as Record<number, CartItem[]>);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        getCartCount,
        getCartTotal,
        getCartByPickType
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
