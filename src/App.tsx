import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Header from './components/Header';
import Hero from './components/Hero';
import ToursSection from './components/ToursSection';
import StripeProducts from './components/StripeProducts';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';
import AdminSetup from './components/AdminSetup';
import UserProfile from './components/UserProfile';
import SuccessPage from './components/SuccessPage';
import CancelPage from './components/CancelPage';
import { useStripe } from './hooks/useStripe';

const AppContent = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<'home' | 'admin' | 'profile'>('home');
  const [showAdminSetup, setShowAdminSetup] = useState(false);

  const { user, isAdmin, loading } = useAuth();
  const { getActivePlan } = useStripe();
  const location = useLocation();

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleExplore = () => {
    document.getElementById('tours')?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleAuthRequired = () => {
    handleOpenAuth('register');
  };

  // Update header component to handle navigation

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin' && isAdmin) {
        setCurrentView('admin');
      } else if (window.location.hash === '#profile' && user) {
        setCurrentView('profile');
      } else if (window.location.hash === '#admin-setup') {
        setShowAdminSetup(true);
      } else {
        setCurrentView('home');
        setShowAdminSetup(false);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAdmin, user]);

  // Handle success and cancel pages
  if (location.pathname === '/success') {
    return <SuccessPage />;
  }

  if (location.pathname === '/cancel') {
    return <CancelPage />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <img 
              src="/ChatGPT Image 28 ago 2025, 09_47_19 p.m..png" 
              alt="Aventurax Tours Logo"
              className="w-16 h-16 object-contain"
            />
          </div>
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando Aventurax...</p>
        </div>
      </div>
    );
  }

  if (showAdminSetup) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header onOpenAuth={handleOpenAuth} />
        <div className="py-16">
          <AdminSetup />
        </div>
      </div>
    );
  }

  if (currentView === 'admin' && isAdmin) {
    return (
      <div>
        <Header onOpenAuth={handleOpenAuth} activePlan={user ? getActivePlan() : null} />
        <AdminPanel />
      </div>
    );
  }

  if (currentView === 'profile' && user) {
    return (
      <div>
        <Header onOpenAuth={handleOpenAuth} activePlan={user ? getActivePlan() : null} />
        <UserProfile />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header onOpenAuth={handleOpenAuth} activePlan={user ? getActivePlan() : null} />
      
      <main>
        <Hero 
          onExplore={handleExplore}
          onOpenAuth={() => handleOpenAuth('register')}
        />
        <ToursSection 
          onAuthRequired={handleAuthRequired}
          isAuthenticated={!!user}
        />
        <StripeProducts />
        <AboutSection />
        <ContactSection />
      </main>

      <Footer />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="*" element={<AppContent />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;