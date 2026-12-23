// ==========================================================================
// SAQYA — Shopping Cart & Supply Procurement Context
// Cart state, local storage persistence, quantities & checkout order execution
// ==========================================================================

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import storageService from '../services/storageService';
import localDatabase from '../services/localDatabase';
import { useNotifications } from './NotificationContext';

const CartContext = createContext();

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => storageService.getCart());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { showToast, addNotification } = useNotifications();

  // Keep storage updated
  useEffect(() => {
    storageService.saveCart(cart);
  }, [cart]);

  // Add product to cart
  const addToCart = useCallback((product, qty = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + qty,
        };
        return next;
      } else {
        return [...prev, { product, quantity: qty }];
      }
    });
  }, []);

  // Update item quantity
  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  // Remove item completely
  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  // Clear all items
  const clearCart = useCallback(() => {
    setCart([]);
    storageService.clearCart();
  }, []);

  // Calculate totals
  const totalItems = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const deliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    // Free delivery above 500 MAD
    return subtotal >= 500 ? 0 : 40;
  }, [subtotal, cart.length]);

  const total = useMemo(() => {
    return subtotal + deliveryFee;
  }, [subtotal, deliveryFee]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => setIsCheckoutOpen(false), []);

  // Submit complete order
  const submitOrder = useCallback(
    (farmerDetails) => {
      if (cart.length === 0) return null;

      const orderId = `CMD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const order = {
        id: orderId,
        items: [...cart],
        subtotal,
        deliveryFee,
        total,
        farmer: farmerDetails,
        paymentMethod: farmerDetails.paymentMethod || 'cash_on_delivery',
        deliveryMethod: farmerDetails.deliveryMethod || 'farm_express',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        estimatedDeliveryDays: '24h - 48h',
      };

      // Save order and activity
      storageService.addOrder(order);
      storageService.addActivity({
        type: 'orderCreated',
        orderId: order.id,
        total: order.total,
        itemCount: totalItems,
      });

      // Dispatch order to seller store records in localDatabase
      try {
        const currentUser = localDatabase.getActiveSession()?.user;
        cart.forEach((item) => {
          if (item.product?.storeId) {
            localDatabase.createSellerOrder({
              id: `${order.id}-${item.product.id}`,
              storeId: item.product.storeId,
              productId: item.product.id,
              buyerId: currentUser?.id || null,
              productName: item.product.nameAr || item.product.nameFr || item.product.name || 'منتوج فلاحي',
              quantity: item.quantity,
              totalPriceMAD: (item.product.price || 0) * (item.quantity || 1),
              buyerName: farmerDetails.fullName,
              buyerPhone: farmerDetails.phone,
              buyerCity: farmerDetails.farmAddress || farmerDetails.region || 'المغرب',
              buyerNotes: farmerDetails.notes || '',
              paymentMethod: farmerDetails.paymentMethod || 'cash_on_delivery',
              status: 'pending',
            });
          }
        });
      } catch (err) {
        console.warn('Error dispatching to seller store:', err);
      }

      // System notification
      addNotification({
        category: 'order',
        title: 'orderConfirmedTitle',
        message: 'orderConfirmedMsg',
        orderId: order.id,
        total: order.total,
        source: 'store',
        conditionKey: `order-confirmed-${order.id}`,
        conditionDate: new Date().toISOString().slice(0, 10),
      });

      // Clear cart
      clearCart();

      return order;
    },
    [cart, subtotal, deliveryFee, total, totalItems, clearCart, addNotification]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal,
        deliveryFee,
        total,
        isCartOpen,
        setIsCartOpen,
        openCart,
        closeCart,
        isCheckoutOpen,
        setIsCheckoutOpen,
        openCheckout,
        closeCheckout,
        submitOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
