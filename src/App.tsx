import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Header from './components/Header';
import Hero from './components/Hero';
import ToursSection from './components/ToursSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';

const AppContent = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<'home' | 'admin'>('home');
  
  const { user, userProfile, loading } = useAuth();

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
  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin' && isAdmin) {
        setCurrentView('admin');
      } else {
        setCurrentView('home');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg p-3">
            <img 
              src="/ChatGPT Image 28 ago 2025, 09_47_19 p.m..png" 
              alt="Aventurax Tours Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando Aventurax...</p>
        </div>
      </div>
    );
  }

  if (currentView === 'admin' && isAdmin) {
    return (
      <div>
        <Header />
        <AdminPanel />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header onOpenAuth={handleOpenAuth} />
      
      <main>
        <Hero 
          onExplore={handleExplore}
          onOpenAuth={() => handleOpenAuth('register')}
        />
        <ToursSection 
          onAuthRequired={handleAuthRequired}
          isAuthenticated={!!user}
        />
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