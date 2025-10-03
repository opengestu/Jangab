import React from 'react';

export const WhyChooseJangLab = () => {
  return (
    <section className="max-w-7xl w-full mx-auto mt-20 mb-20 px-4 animate-fadein relative">
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent mb-6">
          Pourquoi choisir JàngLab ?
        </h2>
        <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
          JàngLab révolutionne l'éducation au Sénégal grâce à une plateforme EdTech innovante : 
          accessible partout, interactive, personnalisée et pensée pour tous les profils. 
          <span className="text-teal-600 font-medium"> Découvrez une nouvelle façon d'apprendre, de progresser et de réussir !</span>
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Innovation Card */}
        <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-orange-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-6 transition-transform duration-300">
              <img src="/assets/innovation.png" alt="Innovation" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/idea.png'; }} />
            </div>
            <h3 className="text-xl font-bold text-yellow-600 mb-4 text-center group-hover:text-orange-600 transition-colors">Innovation</h3>
            <p className="text-gray-700 text-center leading-relaxed">Des outils interactifs, des simulations et des ressources inédites pour apprendre autrement.</p>
          </div>
        </div>

        {/* Accessibilité Card */}
        <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-6 transition-transform duration-300">
              <img src="/assets/accessibilite.png" alt="Accessibilité" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/internet.png'; }} />
            </div>
            <h3 className="text-xl font-bold text-emerald-600 mb-4 text-center group-hover:text-teal-600 transition-colors">Accessibilité</h3>
            <p className="text-gray-700 text-center leading-relaxed">Disponible partout, sur tous les appareils, pour tous les élèves et enseignants.</p>
          </div>
        </div>

        {/* Personnalisation Card */}
        <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-6 transition-transform duration-300">
              <img src="/assets/personnalisation.png" alt="Personnalisation" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/settings.png'; }} />
            </div>
            <h3 className="text-xl font-bold text-purple-600 mb-4 text-center group-hover:text-indigo-600 transition-colors">Personnalisation</h3>
            <p className="text-gray-700 text-center leading-relaxed">Un parcours adapté à chaque profil, avec suivi de progression et recommandations.</p>
          </div>
        </div>

        {/* Impact Card */}
        <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-gradient-to-br from-red-400 to-pink-500 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-6 transition-transform duration-300">
              <img src="/assets/impact.png" alt="Impact" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/goal.png'; }} />
            </div>
            <h3 className="text-xl font-bold text-red-500 mb-4 text-center group-hover:text-pink-600 transition-colors">Impact</h3>
            <p className="text-gray-700 text-center leading-relaxed">Une vraie transformation du secteur éducatif, pour plus d'équité et de réussite.</p>
          </div>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-teal-200 to-cyan-300 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-br from-purple-200 to-pink-300 rounded-full opacity-20 blur-3xl"></div>
      </div>
    </section>
  );
};