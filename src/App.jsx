import { useState, useCallback } from 'react';
import { RouterProvider } from 'react-router-dom';
import AppProviders from './app/AppProviders';
import { useAuth } from './contexts/AuthContext';
import { router } from './app/router';
import SaqyaIntro from './components/intro/SaqyaIntro';
import AuthPage from './pages/auth/AuthPage';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  
  // Track whether the cinematic intro has finished for this session
  const [introFinished, setIntroFinished] = useState(false);

  // Transition stage for cinematic entry into app: 'none' | 'fading-black' | 'revealing'
  const [curtainStage, setCurtainStage] = useState('none');

  const handleStartGuestTransition = useCallback((onBlackReached) => {
    // Reset browser address bar and router state to root App 1 ('/')
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/');
    }
    try {
      router.navigate('/', { replace: true });
    } catch (e) {
      // router not yet active
    }

    // 1. Gently fade screen to black (550ms)
    setCurtainStage('fading-black');

    setTimeout(() => {
      // 2. Screen is completely black: perform authentication state update
      if (typeof onBlackReached === 'function') {
        onBlackReached();
      }
      try {
        router.navigate('/', { replace: true });
      } catch (e) {}

      // 3. Begin smooth dissolve from black to reveal the app (1250ms)
      setCurtainStage('revealing');

      setTimeout(() => {
        setCurtainStage('none');
      }, 1250);
    }, 550);
  }, []);

  // Instant session check indicator over dark oasis background
  if (loading) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: '#0c1811',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-busy="true"
        aria-label="Loading SAQYA..."
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            border: '3px solid rgba(128, 185, 147, 0.2)',
            borderTopColor: '#80B993',
            borderRadius: '50%',
            animation: 'authSpin 800ms linear infinite',
          }}
        />
      </div>
    );
  }

  // Authenticated users go directly to the SAQYA dashboard
  if (isAuthenticated) {
    return (
      <>
        <RouterProvider router={router} />

        {curtainStage !== 'none' && (
          <div
            className={`cinematic-curtain ${
              curtainStage === 'fading-black'
                ? 'cinematic-curtain--fading-black'
                : 'cinematic-curtain--revealing'
            }`}
            aria-hidden="true"
          />
        )}
      </>
    );
  }

  // 1. Play the cinematic SAQYA introduction first
  if (!introFinished) {
    return <SaqyaIntro onFinish={() => setIntroFinished(true)} />;
  }

  // 2. Only AFTER intro completes, display the Login / Signup page over the animated background
  return (
    <>
      <AuthPage onStartGuestTransition={handleStartGuestTransition} />

      {curtainStage !== 'none' && (
        <div
          className={`cinematic-curtain ${
            curtainStage === 'fading-black'
              ? 'cinematic-curtain--fading-black'
              : 'cinematic-curtain--revealing'
          }`}
          aria-hidden="true"
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
