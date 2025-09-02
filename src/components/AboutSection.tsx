import React from 'react';
import { Shield, Award, Users, Globe } from 'lucide-react';

const AboutSection = () => {
  const stats = [
    { icon: Users, number: '500+', label: 'Viajeros Felices' },
    { icon: Globe, number: '50+', label: 'Destinos' },
    { icon: Award, number: '15+', label: 'Años de Experiencia' },
    { icon: Shield, number: '100%', label: 'Seguro y Confiable' },
  ];

  const values = [
    {
      title: 'Experiencias Auténticas',
      description: 'Creamos conexiones reales con las culturas locales y la naturaleza.',
      icon: '🌟'
    },
    {
      title: 'Guías Expertos',
      description: 'Nuestros guías son especialistas locales con profundo conocimiento.',
      icon: '👨‍🏫'
    },
    {
      title: 'Grupos Pequeños',
      description: 'Tours íntimos que permiten experiencias personalizadas y significativas.',
      icon: '👥'
    },
    {
      title: 'Sostenibilidad',
      description: 'Comprometidos con el turismo responsable y la conservación.',
      icon: '🌱'
    },
  ];

  return (
    <section id="about" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Sobre Aventurax
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Somos pioneros en crear experiencias de viaje transformadoras que van más allá del turismo convencional
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <stat.icon className="w-8 h-8 text-gray-900" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.number}</div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Story */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Nuestra Historia
            </h3>
            <p className="text-gray-600 mb-4">
              Fundada en 2009 por un grupo de aventureros apasionados, Aventurax nació 
              del deseo de compartir las maravillas ocultas del mundo con viajeros que 
              buscan algo más que una simple vacación.
            </p>
            <p className="text-gray-600">
              Cada tour que diseñamos es el resultado de años de exploración personal, 
              investigación cultural y colaboración con comunidades locales. Creemos 
              que viajar puede transformar vidas y crear conexiones duraderas.
            </p>
          </div>
          <div className="relative">
            <img 
              src="https://images.pexels.com/photos/1591375/pexels-photo-1591375.jpeg"
              alt="Aventurax team"
              className="rounded-lg shadow-xl"
            />
          </div>
        </div>

        {/* Values */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Nuestros Valores
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                <div className="text-4xl mb-4">{value.icon}</div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h4>
                <p className="text-gray-600 text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;