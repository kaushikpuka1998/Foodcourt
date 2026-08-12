import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const STORAGE_KEY = 'foodhub-cart';

function readStoredCarts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (Array.isArray(parsed)) {
      return { __guest__: parsed };
    }
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getCartKey(user) {
  return user?.id || user?._id || '__guest__';
}

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState([]);
  const [pricing, setPricing] = useState({ taxRate: 0.08, deliveryFee: 3.99 });

  useEffect(() => {
    if (!isAuthenticated) {
      setCart([]);
      return;
    }

    const storedCarts = readStoredCarts();
    setCart(storedCarts[getCartKey(user)] || []);
  }, [user, isAuthenticated]);

  function updateCart(nextCart) {
    setCart(nextCart);
    const storedCarts = readStoredCarts();
    storedCarts[getCartKey(user)] = nextCart;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storedCarts));
  }

  function addItem(item, quantity = 1) {
    const itemId = item._id || item.menuItem;
    const existing = cart.find((entry) => entry.menuItem === itemId);
    if (existing) {
      updateCart(cart.map((entry) => entry.menuItem === itemId ? { ...entry, quantity: entry.quantity + quantity } : entry));
      return;
    }

    updateCart([...cart, {
      menuItem: itemId,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity
    }]);
  }

  function updateQuantity(menuItem, delta) {
    const nextCart = cart
      .map((entry) => entry.menuItem === menuItem ? { ...entry, quantity: entry.quantity + delta } : entry)
      .filter((entry) => entry.quantity > 0);

    updateCart(nextCart);
  }

  function removeItem(menuItem) {
    updateCart(cart.filter((entry) => entry.menuItem !== menuItem));
  }

  function clearCart() {
    updateCart([]);
  }

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Number((subtotal * pricing.taxRate).toFixed(2));
    const deliveryFee = Number(pricing.deliveryFee || 0);
    const total = Number((subtotal + tax + deliveryFee).toFixed(2));
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotal, tax, deliveryFee, total, count };
  }, [cart, pricing]);

  const value = useMemo(() => ({
    cart,
    pricing,
    totals,
    setPricing,
    addItem,
    updateQuantity,
    removeItem,
    clearCart
  }), [cart, pricing, totals]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
