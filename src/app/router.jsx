import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Dashboard from '../pages/Dashboard/Dashboard';
import MyField from '../pages/MyField/MyField';
import MyRobot from '../pages/MyRobot/MyRobot';
import Weather from '../pages/Weather/Weather';
import Market from '../pages/Market/Market';
import Plans from '../pages/Plans/Plans';
import Settings from '../pages/Settings/Settings';
import SellerPortal from '../pages/SellerPortal/SellerPortal';
import AdminDashboard from '../pages/AdminDashboard/AdminDashboard';
import MarketAdminDashboard from '../pages/AdminDashboard/MarketAdminDashboard';
import FarmerProfile from '../pages/FarmerProfile/FarmerProfile';
import StorePage from '../pages/StorePage/StorePage';
import SellerPacks from '../pages/SellerPacks/SellerPacks';
import MarketAds from '../pages/MarketAds/MarketAds';
import { useAuth } from '../contexts/AuthContext';

// Protected Admin Route Guard (strictly prohibits guests and non-admin farmers)
function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

// Protected Farmer Route Guard: Admins should NEVER see farmer-specific pages (field, robot, user settings, plans, etc.)
function FarmerRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  return children;
}

// Market Ecosystem Guard: Admins go to /admin/market
function MarketRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (isAdmin) {
    return <Navigate to="/admin/market" replace />;
  }
  return children;
}

// Smart Root Route: Farmers/Guests stay on farmer Dashboard; Admins go straight to AdminDashboard
function RootRoute() {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  return <Dashboard />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <RootRoute />,
      },
      {
        path: 'field',
        element: (
          <FarmerRoute>
            <MyField />
          </FarmerRoute>
        ),
      },
      {
        path: 'robot',
        element: (
          <FarmerRoute>
            <MyRobot />
          </FarmerRoute>
        ),
      },
      {
        path: 'weather',
        element: (
          <FarmerRoute>
            <Weather />
          </FarmerRoute>
        ),
      },
      {
        path: 'market',
        element: (
          <MarketRoute>
            <Market />
          </MarketRoute>
        ),
      },
      {
        path: 'seller-portal',
        element: (
          <MarketRoute>
            <SellerPortal />
          </MarketRoute>
        ),
      },
      {
        path: 'my-store',
        element: <Navigate to="/profile?mode=store" replace />,
      },
      {
        path: 'store',
        element: <Navigate to="/profile?mode=store" replace />,
      },
      {
        path: 'store/:storeId',
        element: <StorePage />,
      },
      {
        path: 'ads',
        element: (
          <MarketRoute>
            <MarketAds />
          </MarketRoute>
        ),
      },
      {
        path: 'seller-packs',
        element: <Navigate to="/ads" replace />,
      },
      {
        path: 'packs',
        element: <Navigate to="/ads" replace />,
      },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        ),
      },
      {
        path: 'admin/market',
        element: (
          <AdminRoute>
            <MarketAdminDashboard />
          </AdminRoute>
        ),
      },
      {
        path: 'market/admin',
        element: <Navigate to="/admin/market" replace />,
      },
      {
        path: 'profile',
        element: (
          <FarmerRoute>
            <FarmerProfile />
          </FarmerRoute>
        ),
      },
      {
        path: 'profile/:userId',
        element: (
          <FarmerRoute>
            <FarmerProfile />
          </FarmerRoute>
        ),
      },
      {
        path: 'plans',
        element: (
          <FarmerRoute>
            <Plans />
          </FarmerRoute>
        ),
      },
      {
        path: 'settings',
        element: (
          <FarmerRoute>
            <Settings />
          </FarmerRoute>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
