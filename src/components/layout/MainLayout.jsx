import { useState, useCallback, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Toast from '../feedback/Toast';
import CartDrawer from '../cart/CartDrawer';
import CheckoutModal from '../cart/CheckoutModal';
import './MainLayout.css';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Lock body scroll on mobile when sidebar drawer is open
  useEffect(() => {
    if (sidebarOpen && window.innerWidth <= 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />
      <Header onMenuToggle={handleMenuToggle} />

      <main className="layout__content">
        <div className="layout__page">
          <Outlet />
        </div>
      </main>

      <Toast />
      <CartDrawer />
      <CheckoutModal />
    </div>
  );
}
