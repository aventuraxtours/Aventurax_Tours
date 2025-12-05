import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAgencySettings } from '../hooks/useAgencySettings';

interface HeaderProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  activePlan?: string | null;
}

const Header = ({ onOpenAuth, activePlan }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  const { user, isAdmin, signOut } = useAuth();
  const { settings } = useAgencySettings();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
    await signOut();
    setShowUserMenu(false);
    window.location.hash = '';
  };

  // Track hash changes
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    setIsMenuOpen(false);
    if (window.location.hash === '#admin' || window.location.hash === '#profile') {
      window.location.hash = '';
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 100);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const goToAdmin = () => {
    window.location.hash = 'admin';
    setShowUserMenu(false);
  };

  const goToProfile = () => {
    window.location.hash = 'profile';
    setShowUserMenu(false);
  };

  const goToHome = () => {
    window.location.hash = '';
  };

  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={goToHome}>
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt="Agency Logo"
                  className="w-10 h-10 object-contain"
                />
              ) : (
                <img
                  src="/ChatGPT Image 28 ago 2025, 09_47_19 p.m..png"
                  alt="Default Logo"
                  className="w-10 h-10 object-contain"
                />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{settings?.agency_name || 'Aventurax'}</h1>
              <p className="text-sm text-gray-600">{settings?.hero_subtitle || 'Tours'}</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {currentHash !== '#admin' && currentHash !== '#profile' && (
              <>
                <button
                  onClick={() => scrollToSection('tours')}
                  className="text-gray-700 hover:text-yellow-600 transition-colors font-medium"
                >
                  Tours
                </button>
                <button
                  onClick={() => scrollToSection('products')}
                  className="text-gray-700 hover:text-yellow-600 transition-colors font-medium"
                >
                  Productos
                </button>
                <button
                  onClick={() => scrollToSection('about')}
                  className="text-gray-700 hover:text-yellow-600 transition-colors font-medium"
                >
                  Nosotros
                </button>
                <button
                  onClick={() => scrollToSection('contact')}
                  className="text-gray-700 hover:text-yellow-600 transition-colors font-medium"
                >
                  Contacto
                </button>
              </>
            )}
            
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full transition-colors"
                >
                  <User size={20} />
                  <span>{user.user_metadata?.full_name || user.email}</span>
                </button>
                
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2">
                    <div className="px-4 py-2 text-sm text-gray-600 border-b">
                      {user.email}
                      {activePlan && (
                        <div className="text-xs text-yellow-600 mt-1">
                          Plan: {activePlan}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={goToProfile}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <User size={16} />
                      <span>Mi Perfil</span>
                    </button>
                    {isAdmin && (
                      <button 
                        onClick={goToAdmin}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <Settings size={16} />
                        <span>Panel Admin</span>
                      </button>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center space-x-2 text-red-600"
                    >
                      <LogOut size={16} />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-x-4">
                <button 
                  onClick={() => onOpenAuth('login')}
                  className="text-gray-700 hover:text-yellow-600 transition-colors font-medium"
                >
                  Iniciar Sesión
                </button>
                <button 
                  onClick={() => onOpenAuth('register')}
                  className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 px-6 py-2 rounded-full font-medium transition-all transform hover:scale-105"
                >
                  Registrarse
                </button>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-4 border-t">
            {currentHash !== '#admin' && currentHash !== '#profile' && (
              <>
                <button
                  onClick={() => scrollToSection('tours')}
                  className="block w-full text-left text-gray-700 hover:text-yellow-600 transition-colors"
                >
                  Tours
                </button>
                <button
                  onClick={() => scrollToSection('products')}
                  className="block w-full text-left text-gray-700 hover:text-yellow-600 transition-colors"
                >
                  Productos
                </button>
                <button
                  onClick={() => scrollToSection('about')}
                  className="block w-full text-left text-gray-700 hover:text-yellow-600 transition-colors"
                >
                  Nosotros
                </button>
                <button
                  onClick={() => scrollToSection('contact')}
                  className="block w-full text-left text-gray-700 hover:text-yellow-600 transition-colors"
                >
                  Contacto
                </button>
              </>
            )}
            {!user && (
              <div className="space-y-2 pt-4 border-t">
                <button 
                  onClick={() => onOpenAuth('login')}
                  className="w-full text-left text-gray-700 hover:text-yellow-600 transition-colors"
                >
                  Iniciar Sesión
                </button>
                <button 
                  onClick={() => onOpenAuth('register')}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 py-2 rounded-full font-medium transition-colors"
                >
                  Registrarse
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;