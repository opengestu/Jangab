import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Globe, BookOpen, Video, MessageSquare, UserPlus, LogIn, Award, Briefcase, Mail } from 'lucide-react';
import '../styles/Home.css';

export default function Home() {
  // Variables faciles à modifier pour la bannière showcase
  const showcaseImage = "/lovable-uploads/showcase.jpg"; // déposez votre image à ce chemin
  const showcaseTitle = "JàngLab : l'apprentissage réinventé";
  const showcaseCaption = "Kits pratiques, simulations et une plateforme moderne pour apprendre en faisant.";
  const [showcaseSrc, setShowcaseSrc] = React.useState<string>(showcaseImage);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex flex-col">
      {/* Header */}
      <header className="w-full bg-white/80 backdrop-blur border-b border-gray-100 shadow-sm fixed top-0 left-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <img src="/assets/logo.png" alt="JàngLab Logo" className="w-10 h-10" />
            <span className="text-2xl font-bold text-cyan-700 tracking-tight">JàngLab</span>
          </div>
          <nav className="hidden md:flex gap-8 text-gray-700 font-medium">
            <a href="/" className="hover:text-cyan-600 transition">Accueil</a>
            <a href="/ressources" className="hover:text-cyan-600 transition">Ressources</a>
            <a href="/simulations" className="hover:text-cyan-600 transition">Simulations</a>
            <a href="/login" className="hover:text-cyan-600 transition">Connexion</a>
          </nav>
          <div className="md:hidden">
            {/* Mobile menu button (optionally add a menu icon here) */}
          </div>
        </div>
      </header>

      <main className="w-full flex flex-col items-center">
        {/* Hero section - headline, subheading, CTA, illustration */}
        <section className="w-full flex flex-col items-center pt-24 pb-12 bg-gradient-to-br from-teal-600 via-cyan-500 to-emerald-400 animate-fadein">
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-0 rounded-2xl overflow-hidden shadow-lg">
            {/* Bloc texte et CTA */}
            <div className="flex flex-col justify-center items-start p-12 min-h-[400px]">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-white animate-fadein">
                <span className="block">Plateforme conçue pour optimiser la réussite et la créativité des apprenants.</span>
              </h1>
              <p className="text-lg text-white/90 mb-8 max-w-lg">Connectez-vous, découvrez des ressources adaptées, expérimentez et progressez. JàngLab, votre plateforme d'apprentissage scientifique et pratique.</p>
              <div className="flex gap-4 mb-6 flex-wrap">
                <a href="/register-google" className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl text-white font-bold text-lg jl-btn">
                  <Globe className="h-6 w-6" /> S'inscrire maintenant
                </a>
              </div>
              <div className="text-white/80 font-medium mt-2">Vous pouvez essayer JàngLab gratuitement aussi longtemps que vous le souhaitez</div>
            </div>
            {/* Illustration */}
            <div className="relative flex flex-col justify-center items-center bg-white p-8 min-h-[400px] overflow-hidden">
              {/* decorative blobs */}
              <div className="blob -z-10 rounded-full w-72 h-72 bg-cyan-400/30 absolute top-6 right-6"></div>
              <div className="blob -z-10 rounded-full w-80 h-80 bg-emerald-400/30 absolute -bottom-8 left-10"></div>
              <img src="/lovable-uploads/mockup-janglab.png" alt="Mockup JàngLab ordinateur et téléphone" className="w-full max-w-lg rounded-2xl shadow-xl animate-zoom" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/384/online-learning.png'; }} />
            </div>
          </div>
        </section>

        {/* Showcase visuel plein écran (placez votre image dans /lovable-uploads/showcase.jpg) */}
        <section className="w-full animate-fadein">
          <div className="relative w-full max-w-6xl mx-auto my-8 rounded-3xl overflow-hidden shadow-2xl group">
            {/* Image principale – utilisons <img> pour éviter les soucis de cache/extension */}
            <img
              src={showcaseSrc}
              alt="Bannière JàngLab"
              className="absolute inset-0 w-full h-full object-cover kenburns will-change-transform"
              aria-hidden="true"
              onError={() => {
                // Essayer .png puis .jpeg si .jpg est introuvable
                if (showcaseSrc.endsWith('.jpg')) setShowcaseSrc('/lovable-uploads/showcase.png');
                else if (showcaseSrc.endsWith('.png')) setShowcaseSrc('/lovable-uploads/showcase.jpeg');
              }}
            />
            {/* Voile dégradé pour lisibilité */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" aria-hidden="true" />
            {/* Contenu */}
            <div className="relative z-20 p-8 md:p-12 text-white">
              <h3 className="text-2xl md:text-3xl font-extrabold drop-shadow">{showcaseTitle}</h3>
              <p className="mt-2 max-w-2xl text-white/90">{showcaseCaption}</p>
            </div>
            <div className="h-[280px] md:h-[360px]" />
          </div>
        </section>

        {/* Avantage et révolution EdTech */}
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

          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-10 left-10 w-32 h-32 bg-teal-100 rounded-full blur-3xl opacity-20"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-cyan-100 rounded-full blur-3xl opacity-20"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {/* Innovation Card */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-cyan-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <img src="/assets/innovation.png" alt="Innovation" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/idea.png'; }} />
                </div>
                <h3 className="text-xl font-bold text-teal-600 mb-4 text-center group-hover:text-cyan-600 transition-colors">Innovation</h3>
                <p className="text-gray-700 text-center leading-relaxed">Des outils interactifs, des simulations et des ressources inédites pour apprendre autrement.</p>
              </div>
            </div>

            {/* Accessibilité Card */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-green-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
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
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <img src="/assets/personnalisation.png" alt="Personnalisation" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/settings.png'; }} />
                </div>
                <h3 className="text-xl font-bold text-purple-600 mb-4 text-center group-hover:text-teal-600 transition-colors">Personnalisation</h3>
                <p className="text-gray-700 text-center leading-relaxed">Un parcours adapté à chaque profil, avec suivi de progression et recommandations.</p>
              </div>
            </div>

            {/* Impact Card */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-orange-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <img src="/assets/impact.png" alt="Impact" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/goal.png'; }} />
                </div>
                <h3 className="text-xl font-bold text-yellow-600 mb-4 text-center group-hover:text-teal-600 transition-colors">Impact</h3>
                <p className="text-gray-700 text-center leading-relaxed">Une vraie transformation du secteur éducatif, pour plus d'équité et de réussite.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Fonctionnalités clés */}
        <section className="max-w-5xl w-full mx-auto mb-16 animate-fadein">
          <h2 className="text-2xl font-bold text-center mb-6 flex items-center justify-center gap-2">⚙️ Fonctionnalités clés</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Apprendre */}
            <div className="bg-white rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><BookOpen className="h-6 w-6 text-cyan-500" /><span className="font-semibold text-lg">Apprendre</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Cours organisés par thèmes et niveaux</li>
                <li>Formats variés : vidéos, articles, exercices, quiz</li>
                <li>Approche interactive axée sur la compréhension et l'application</li>
              </ul>
            </div>
            {/* Pratiquer (Labo virtuel) */}
            <div className="bg-white rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><Globe className="h-6 w-6 text-emerald-500" /><span className="font-semibold text-lg">Pratiquer (Labo virtuel)</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Espaces d'expérimentation pour appliquer ce qui a été appris</li>
                <li>Ateliers pratiques, études de cas, simulations interactives</li>
                <li>Un "labo numérique" qui favorise l'apprentissage par la pratique</li>
              </ul>
            </div>
            {/* Personnalisation */}
            <div className="bg-white rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><UserPlus className="h-6 w-6 text-purple-500" /><span className="font-semibold text-lg">Personnalisation</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Chaque apprenant progresse à son rythme</li>
                <li>Recommandations selon forces, faiblesses et objectifs</li>
                <li>Méthodes adaptées à chaque profil (visuel, pratique, collaboratif...)</li>
              </ul>
            </div>
            {/* Collaboration et partage */}
            <div className="bg-white rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><MessageSquare className="h-6 w-6 text-yellow-500" /><span className="font-semibold text-lg">Collaboration et partage</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Sessions d'étude collectives</li>
                <li>Discussions et échanges entre apprenants</li>
                <li>Mise en relation avec mentors ou enseignants</li>
              </ul>
            </div>
            {/* Évaluation continue */}
            <div className="bg-white rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><Award className="h-6 w-6 text-cyan-700" /><span className="font-semibold text-lg">Évaluation continue</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Quiz et exercices réguliers</li>
                <li>Suivi de progression personnalisé</li>
                <li>Feedback immédiat pour s'améliorer</li>
              </ul>
            </div>
          </div>
          {/* Expérience utilisateur */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-cyan-50 rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><Mail className="h-6 w-6 text-cyan-600" /><span className="font-semibold text-lg">📱 Expérience utilisateur</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Accessible sur ordinateur et mobile</li>
                <li>Interface simple, intuitive et motivante</li>
                <li>Pensée pour un usage local (Sénégal et Afrique), connectivité limitée prise en compte</li>
              </ul>
            </div>
            <div className="bg-emerald-50 rounded-xl shadow p-6 flex flex-col gap-2 card-raise">
              <div className="flex items-center gap-2 mb-2"><Globe className="h-6 w-6 text-emerald-700" /><span className="font-semibold text-lg">🌍 Impact visé</span></div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Aligner l'éducation avec le marché du travail, compétences pratiques</li>
                <li>Favoriser l'égalité d'accès à une éducation de qualité</li>
                <li>Développer une génération de jeunes capables de transformer leur savoir en savoir-faire</li>
              </ul>
            </div>
          </div>
          {/* Résumé */}
          <div className="mt-12 text-center">
            <div className="inline-block bg-cyan-100 rounded-full px-6 py-3 text-cyan-800 font-semibold text-lg shadow">
              👉 En résumé, <span className="font-bold">JàngLab</span> = un laboratoire d'apprentissage moderne, où la théorie rencontre la pratique, et où chaque apprenant peut trouver une voie adaptée pour réussir.
            </div>
          </div>
        </section>

        {/* Pour qui ? */}
        <section className="max-w-4xl w-full mx-auto mb-16 animate-fadein">
          <h2 className="text-2xl font-bold text-center mb-6">Pour qui ?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center card-raise">
              <img src="/assets/student.png" alt="Élèves" className="w-14 h-14 mb-2" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/96/student-male--v2.png'; }} />
              <h3 className="text-lg font-semibold text-cyan-600 mb-2">Élèves</h3>
              <p className="text-gray-700">Progressez à votre rythme, révisez avec des ressources adaptées et suivez vos progrès.</p>
            </div>
            <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center card-raise">
              <img src="/assets/teacher.png" alt="Enseignants" className="w-14 h-14 mb-2" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/96/teacher.png'; }} />
              <h3 className="text-lg font-semibold text-emerald-600 mb-2">Enseignants</h3>
              <p className="text-gray-700">Créez des séances, partagez des ressources et accompagnez vos élèves facilement.</p>
            </div>
            <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center card-raise">
              <img src="/assets/school.png" alt="Établissements" className="w-14 h-14 mb-2" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/96/school-building.png'; }} />
              <h3 className="text-lg font-semibold text-purple-600 mb-2">Établissements</h3>
              <p className="text-gray-700">Centralisez les contenus, suivez les usages et valorisez l'innovation pédagogique.</p>
            </div>
          </div>
        </section>

        {/* Témoignages / chiffres */}
        <section className="max-w-4xl w-full mx-auto mb-16 animate-fadein">
          <h2 className="text-2xl font-bold text-center mb-6">Ils nous font confiance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div className="bg-cyan-50 rounded-xl shadow p-6 card-raise">
              <div className="text-3xl font-bold text-cyan-600 mb-2">+5000</div>
              <div className="text-gray-700">Élèves inscrits</div>
            </div>
            <div className="bg-emerald-50 rounded-xl shadow p-6 card-raise">
              <div className="text-3xl font-bold text-emerald-600 mb-2">+300</div>
              <div className="text-gray-700">Enseignants actifs</div>
            </div>
            <div className="bg-purple-50 rounded-xl shadow p-6 card-raise">
              <div className="text-3xl font-bold text-purple-600 mb-2">+50</div>
              <div className="text-gray-700">Établissements partenaires</div>
            </div>
          </div>
        </section>

        {/* Kits pratiques à venir */}
        <section className="max-w-3xl w-full mx-auto mb-16 animate-fadein">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 rounded-xl shadow p-6 flex flex-col items-center card-raise">
            <h2 className="text-xl font-bold text-yellow-700 mb-2">Kits pratiques à venir</h2>
            <img src="/assets/kit-pratique.png" alt="Kits pratiques" className="w-32 h-32 object-contain mx-auto mb-3 rounded-lg shadow" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/128/toolbox.png'; }} />
            <p className="text-gray-700 text-center mb-2">Bientôt disponibles : des kits pratiques pour expérimenter, manipuler et apprendre autrement !</p>
            <span className="inline-block px-4 py-1 bg-yellow-200 text-yellow-800 rounded-full text-sm font-semibold">Restez connectés</span>
          </div>
        </section>

        {/* Footer */}
        <footer className="w-full py-6 bg-white border-t text-center text-gray-400 text-sm animate-fadein">
          © {new Date().getFullYear()} JàngLab — Apprendre pour faire
        </footer>
      </main>
      
      {/* Consolidated custom styles for animations and effects */}
      <style>{`
        .animate-fadein { animation: fadein 0.9s ease-out both; }
        @keyframes fadein { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

        .animate-zoom { animation: zoomImg 10s ease-in-out infinite; transform-origin: center; }
        @keyframes zoomImg { 0%,49% { transform: scale(1); } 60% { transform: scale(1.08); } 80%,100% { transform: scale(1); } }

        .card-raise { transition: transform .25s ease, box-shadow .25s ease; }
        .card-raise:hover { transform: translateY(-6px); box-shadow: 0 10px 25px rgba(0,0,0,.08); }

        .jl-btn { background: linear-gradient(90deg, #06b6d4, #059669); box-shadow: 0 10px 24px rgba(6,182,212,.35); }
        .jl-btn:hover { box-shadow: 0 14px 30px rgba(6,182,212,.45); }

        .blob { filter: blur(40px); opacity: .6; }

        /* Ken Burns effect for showcase image */
        .kenburns { animation: kenburns 18s ease-in-out infinite alternate; transform-origin: center; }
        @keyframes kenburns {
          0%   { transform: scale(1) translate3d(0, 0, 0); }
          50%  { transform: scale(1.06) translate3d(0.5%, 0, 0); }
          100% { transform: scale(1.1) translate3d(-1%, 0, 0); }
        }
        /* Slightly faster on hover for a lively feel */
        .group:hover .kenburns { animation-duration: 12s; }
        /* Respect users who prefer reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .kenburns, .animate-zoom, .animate-fadein { animation: none !important; }
        }
      `}</style>
    </div>
  );
}