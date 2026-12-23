import { ThemeProvider } from '../contexts/ThemeContext';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { FarmProvider } from '../contexts/FarmContext';
import { RobotProvider } from '../contexts/RobotContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { CartProvider } from '../contexts/CartContext';

function SessionScopedProviders({ children }) {
  const { user } = useAuth();
  // Keying inner providers by user ID guarantees complete re-initialization
  // on logout/login without keeping stale in-memory states
  const sessionKey = user ? (user.id || 'auth-user') : 'guest-anonymous';

  return (
    <NotificationProvider key={`notif-${sessionKey}`}>
      <CartProvider key={`cart-${sessionKey}`}>
        <FarmProvider key={`farm-${sessionKey}`}>
          <RobotProvider key={`robot-${sessionKey}`}>
            {children}
          </RobotProvider>
        </FarmProvider>
      </CartProvider>
    </NotificationProvider>
  );
}

export default function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SessionScopedProviders>
          {children}
        </SessionScopedProviders>
      </AuthProvider>
    </ThemeProvider>
  );
}

