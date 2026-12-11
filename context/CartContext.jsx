'use client';

import { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CartContext = createContext(null);

const initialState = {
  items: [],
  loaded: false,
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_ITEMS':
      return { ...state, items: action.payload, loaded: true };
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.id === action.payload.id
              ? { ...i, quantity: i.quantity + action.payload.quantity }
              : i
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: action.payload.quantity || 1 }],
      };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.id !== action.payload) };
    case 'SET_QUANTITY':
      return {
        ...state,
        items: state.items.map(i =>
          i.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i
        ),
      };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [cartId, setCartId] = useState(null);

  // Generate or load a persistent cartId
  useEffect(() => {
    const existing = localStorage.getItem('cart_id');
    if (existing) {
      setCartId(existing);
    } else {
      const newId = 'cart_' + uuidv4();
      localStorage.setItem('cart_id', newId);
      setCartId(newId);
    }
  }, []);

  // Load cart from server on mount
  useEffect(() => {
    if (!cartId) return;
    fetch(`/api/cart?cartId=${encodeURIComponent(cartId)}`)
      .then((r) => r.json())
      .then((data) => {
        dispatch({ type: 'SET_ITEMS', payload: data.items || [] });
      })
      .catch((err) => {
        console.error('Failed to load cart from server:', err);
        dispatch({ type: 'SET_ITEMS', payload: [] });
      });
  }, [cartId]);

  const headers = cartId ? { 'X-Cart-Id': cartId, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };

  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const addToCart = async (product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { ...product, quantity } });
    try {
      await fetch('/api/cart/add', {
        method: 'POST',
        headers,
        body: JSON.stringify({ cartId, productId: product.id, quantity }),
      });
    } catch (err) {
      console.error('Failed to sync add to server:', err);
    }
  };

  const removeFromCart = async (id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
    try {
      await fetch('/api/cart/remove', {
        method: 'POST',
        headers,
        body: JSON.stringify({ cartId, productId: id }),
      });
    } catch (err) {
      console.error('Failed to sync remove from server:', err);
    }
  };

  const setQuantity = async (id, quantity) => {
    if (quantity < 1) {
      dispatch({ type: 'REMOVE_ITEM', payload: id });
      try {
        await fetch('/api/cart/remove', {
          method: 'POST',
          headers,
          body: JSON.stringify({ cartId, productId: id }),
        });
      } catch (err) {
        console.error('Failed to sync remove from server:', err);
      }
    } else {
      dispatch({ type: 'SET_QUANTITY', payload: { id, quantity } });
      try {
        await fetch('/api/cart/update', {
          method: 'POST',
          headers,
          body: JSON.stringify({ cartId, productId: id, quantity }),
        });
      } catch (err) {
        console.error('Failed to sync update to server:', err);
      }
    }
  };

  const clearCart = async () => {
    dispatch({ type: 'CLEAR_CART' });
    try {
      await fetch('/api/cart/clear', {
        method: 'POST',
        headers,
        body: JSON.stringify({ cartId }),
      });
    } catch (err) {
      console.error('Failed to sync clear to server:', err);
    }
  };

  return (
    <CartContext.Provider value={{
      items: state.items,
      itemCount,
      subtotal,
      cartId,
      addToCart,
      removeFromCart,
      setQuantity,
      clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
