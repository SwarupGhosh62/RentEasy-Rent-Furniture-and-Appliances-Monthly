import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api('/auth/me').then((d) => setUser(d.user)).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);

  const login = (d) => { localStorage.setItem('token', d.token); setUser(d.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const addToCart = (product, months) =>
    setCart((c) => [...c.filter((i) => i.product._id !== product._id), { product, months, qty: 1 }]);
  const updateCart = (id, patch) => setCart((c) => c.map((i) => (i.product._id === id ? { ...i, ...patch } : i)));
  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.product._id !== id));
  const clearCart = () => setCart([]);

  return (
    <Ctx.Provider value={{ user, ready, login, logout, cart, addToCart, updateCart, removeFromCart, clearCart }}>
      {children}
    </Ctx.Provider>
  );
}
