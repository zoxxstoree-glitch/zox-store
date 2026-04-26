"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // 🔥 أهم سطر: القيمة الابتدائية مصفوفة فارغة [] وليست undefined
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('zox_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        setCartItems([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('zox_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, selectedPlan) => {
    setCartItems(prev => {
      const currentItems = prev || []; // تأمين إضافي
      const exists = currentItems.find(item => item.id === product.id && item.planName === selectedPlan.name);
      if (exists) return currentItems; 
      return [...currentItems, { 
        id: product.id, 
        name: product.name, 
        image: product.image,
        planName: selectedPlan.name,
        price: Number(selectedPlan.price || 0),
        merchantPrice: Number(selectedPlan.merchantPrice || 0)
      }];
    });
  };

  const removeFromCart = (id, planName) => {
    setCartItems(prev => (prev || []).filter(item => !(item.id === id && item.planName === planName)));
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider value={{ cartItems: cartItems || [], addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) return { cartItems: [], addToCart: () => {}, removeFromCart: () => {}, clearCart: () => {} };
  return context;
};