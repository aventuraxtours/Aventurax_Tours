import React from 'react';
import { Play, ArrowDown } from 'lucide-react';
import { useAgencySettings } from '../hooks/useAgencySettings';

interface HeroProps {
  onExplore: () => void;
  onOpenAuth: () => void;
}

const Hero: React.FC<HeroProps> = ({ onExplore, onOpenAuth }) => {
  const { settings } = useAgencySettings();

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={settings?.hero_background_url || "https://images.pexels.com/photos/1591373/pexels-photo-1591373.jpeg"}
          alt="Adventure landscape"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <div className="w-32 h-32 mx-auto mb-6 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center shadow-2xl border-4 border-white/30">
            {settings?.logo_url ? (
              <img
                src={settings.logo_url}
                alt="Agency Logo"
                className="w-24 h-24 object-contain"
              />
            ) : (
              <img
                src="/ChatGPT Image 28 ago 2025, 09_47_19 p.m..png"
                alt="Default Logo"
                className="w-24 h-24 object-contain"
              />
            )}
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {settings?.hero_title || 'AVENTURAX'}
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-2 font-light">
            {settings?.hero_subtitle || 'Tours'}
          </p>
        </div>

        <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
          {settings?.hero_description || 'Descubre el mundo con experiencias únicas e inolvidables.'}<br />
          <span className="text-yellow-400 font-medium">{settings?.hero_secondary_text || 'Tu próxima aventura te está esperando.'}</span>
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <button 
            onClick={onExplore}
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 shadow-xl hover:shadow-2xl"
          >
            Explorar Tours
          </button>
          <button 
            onClick={onOpenAuth}
            className="border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105"
          >
            Comenzar Aventura
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mb-12">
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">500+</div>
            <div className="text-gray-300 text-sm">Aventureros</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">50+</div>
            <div className="text-gray-300 text-sm">Destinos</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">5★</div>
            <div className="text-gray-300 text-sm">Calificación</div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="animate-bounce">
          <ArrowDown className="w-8 h-8 mx-auto text-white/70" />
        </div>
      </div>
    </div>
  );
};

export default Hero;