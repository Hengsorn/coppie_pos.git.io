import { useState, useCallback } from 'react';

export function useCart() {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = useCallback((product, qty, size) => {
    setCartItems(prev => {
      const key = `${product.id}-${size}`;
      const existing = prev.find(i => i.key === key);
      if (existing) {
        return prev.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i);
      }
      return [...prev, { key, product, qty, size }];
    });
  }, []);

  const removeItem = useCallback((key) => {
    setCartItems(prev => prev.filter(i => i.key !== key));
  }, []);

  const updateQty = useCallback((key, delta) => {
    setCartItems(prev =>
      prev.map(i => i.key === key ? { ...i, qty: Math.max(1, i.qty + delta) } : i)
    );
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.qty * i.product.price, 0);

  return { cartItems, addToCart, removeItem, updateQty, clearCart, totalItems, totalPrice };
}
