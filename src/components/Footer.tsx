import React from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';
import { useAgencySettings } from '../hooks/useAgencySettings';

const Footer = () => {
  const { settings } = useAgencySettings();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                <img
                  src={settings?.logo_url || "/ChatGPT Image 28 ago 2025, 09_47_19 p.m..png"}
                  alt={`${settings?.agency_name || 'Agency'} Logo`}
                  className="w-10 h-10 object-contain"
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold">{settings?.agency_name || 'Aventurax'}</h3>
                <p className="text-gray-400">Tours</p>
              </div>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              Creamos experiencias de viaje únicas que conectan a las personas con culturas,
              naturaleza y aventuras extraordinarias alrededor del mundo.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors">
                <Facebook size={24} />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors">
                <Instagram size={24} />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors">
                <Twitter size={24} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2">
              <li><a href="#tours" className="text-gray-300 hover:text-yellow-400 transition-colors">Tours</a></li>
              <li><a href="#about" className="text-gray-300 hover:text-yellow-400 transition-colors">Nosotros</a></li>
              <li><a href="#contact" className="text-gray-300 hover:text-yellow-400 transition-colors">Contacto</a></li>
              <li><a href="#faq" className="text-gray-300 hover:text-yellow-400 transition-colors">Preguntas Frecuentes</a></li>
              <li><a href="#terms" className="text-gray-300 hover:text-yellow-400 transition-colors">Términos y Condiciones</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3">
                <Mail size={18} className="text-yellow-400" />
                <span className="text-gray-300">{settings?.contact_email || 'info@aventurax.com'}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-yellow-400" />
                <span className="text-gray-300">{settings?.contact_phone || '+1 (555) 123-4567'}</span>
              </li>
              <li className="flex items-center space-x-3">
                <MapPin size={18} className="text-yellow-400" />
                <span className="text-gray-300">{settings?.contact_city || 'Ciudad de México, México'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-400">
            © 2025 {settings?.agency_name || 'Aventurax'} Tours. Todos los derechos reservados. |
            <a href="#privacy" className="hover:text-yellow-400 transition-colors ml-1">
              Política de Privacidad
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;