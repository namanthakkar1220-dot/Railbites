import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  restaurant: string;
  isVeg: boolean;
  comboOfferId?: string; // tracks which offer this combo belongs to
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  appliedOffer: { id: string; title: string; code: string } | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Map offer IDs to discount logic
function getAppliedOffer(items: CartItem[]) {
  const comboItem = items.find(i => i.comboOfferId);
  if (!comboItem) return null;
  const offerMap: Record<string, { id: string; title: string; code: string }> = {
    o1: { id: 'o1', title: 'Flat 20% OFF', code: 'FIRST20' },
    o2: { id: 'o2', title: 'Free Delivery', code: 'FREEDEL' },
    o3: { id: 'o3', title: '₹50 Cashback', code: 'UPI50' },
  };
  return offerMap[comboItem.comboOfferId!] || null;
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (item: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
  };

  const clearCart = () => setItems([]);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const appliedOffer = getAppliedOffer(items);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, appliedOffer }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
