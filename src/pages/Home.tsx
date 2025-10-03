import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Globe, BookOpen, Video, UserPlus, LogIn, Award, Briefcase, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import '../styles/Home.css';

export default function Home() {
  // Variables faciles à modifier pour la bannière showcase
  const showcaseImage = "/lovable-uploads/showcase.jpg"; // déposez votre image à ce chemin
  const showcaseTitle = "JàngLab : l'apprentissage réinventé";
  const showcaseCaption = "Kits pratiques, simulations et une plateforme moderne pour apprendre en faisant.";
  const [showcaseSrc, setShowcaseSrc] = React.useState<string>(showcaseImage);
  
  // Défilement fluide vers une section interne
  const scrollToSection = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // Fallback: changer le hash (au cas où)
      window.location.hash = id;
    }
  };
  
  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Background image global sur toute la page */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/lovable-uploads/janglab-kids-lab.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-teal-600/75 via-cyan-500/70 to-emerald-400/75"></div>
      </div>

      {/* Contenu de la page */}
      <div className="relative z-10">
      {/* Header */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-gray-200/50 shadow-sm fixed top-0 left-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/lovable-uploads/janglab-logo.png"
              alt="JàngLab Logo"
              className="w-10 h-10 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/lovable-uploads/janglab-logo.png';
              }}
            />
            <span className="text-2xl font-bold text-cyan-700 tracking-tight">JàngLab</span>
          </div>
          <nav className="hidden md:flex gap-8 text-gray-700 font-medium">
            <a href="/" className="hover:text-cyan-600 transition">Accueil</a>
            <a href="#ressources" onClick={scrollToSection('ressources')} className="hover:text-cyan-600 transition">Ressources</a>
            <a href="#simulations" onClick={scrollToSection('simulations')} className="hover:text-cyan-600 transition">Simulations</a>
            <a href="/login" className="hover:text-cyan-600 transition">Connexion</a>
          </nav>
          <div className="md:hidden">
            {/* Mobile menu button (optionally add a menu icon here) */}
          </div>
        </div>
      </header>

      <main className="w-full flex flex-col items-center">
        {/* Hero section - headline, subheading, CTA, illustration */}
        <section className="w-full flex flex-col items-center pt-24 pb-12 animate-fadein relative overflow-hidden">
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-0 rounded-2xl overflow-hidden shadow-lg relative z-10">
            {/* Bloc texte et CTA */}
            <div className="flex flex-col justify-center items-start p-12 min-h-[400px] backdrop-blur-md bg-gradient-to-br from-teal-700/80 via-cyan-600/75 to-emerald-600/80">
              <h3 className="text-3xl md:text-4xl font-bold leading-tight mb-4 text-white animate-fadein drop-shadow-md">
                <span className="block">Une plateforme qui stimule la réussite et la créativité des apprenants.</span>
              </h3>
              <p className="text-lg text-white mb-8 max-w-lg drop-shadow-md">Connectez-vous, découvrez des ressources adaptées, expérimentez et progressez. JàngLab, votre plateforme d'apprentissage scientifique et pratique.</p>
              <div className="flex gap-4 mb-6 flex-wrap">
                <a href="/register-google" className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl text-white font-bold text-lg jl-btn shadow-lg">
                  <Globe className="h-6 w-6" /> S'inscrire maintenant
                </a>
              </div>
              <div className="text-white font-medium mt-2 drop-shadow-md">Vous pouvez essayer JàngLab gratuitement aussi longtemps que vous le souhaitez</div>
            </div>
            {/* Illustration */}
            <div className="relative flex flex-col justify-center items-center bg-transparent p-8 min-h-[400px] overflow-hidden">
              {/* decorative blobs */}
              <div className="blob -z-10 rounded-full w-72 h-72 bg-cyan-400/30 absolute top-6 right-6"></div>
              <div className="blob -z-10 rounded-full w-80 h-80 bg-emerald-400/30 absolute -bottom-8 left-10"></div>
              <img src="/lovable-uploads/mockup-janglab.png" alt="Mockup JàngLab ordinateur et téléphone" className="w-full max-w-none rounded-2xl shadow-xl animate-zoom" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/384/online-learning.png'; }} />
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
          {/* Fond blanc semi-transparent pour la lisibilité */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-3xl -mx-4"></div>
          
          <div className="text-center mb-16 relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent mb-6">
              Pourquoi choisir JàngLab ?
            </h2>
            <p className="text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed">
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
            <motion.div 
              initial={{ opacity: 0, y: 50, rotate: -5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.1, type: "spring", stiffness: 100 }}
              whileHover={{ y: -10, scale: 1.05, transition: { duration: 0.3 } }}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 overflow-hidden"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-teal-50 to-cyan-50"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
              <div className="relative z-10" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6"
                  whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <img src="/assets/innovation.png" alt="Innovation" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/idea.png'; }} />
                </motion.div>
                <h3 className="text-xl font-bold text-teal-600 mb-4 text-center group-hover:text-cyan-600 transition-colors w-full">Innovation</h3>
                <p className="text-gray-700 text-center leading-relaxed w-full">Des outils interactifs, des simulations et des ressources inédites pour apprendre autrement.</p>
              </div>
            </motion.div>

            {/* Accessibilité Card */}
            <motion.div 
              initial={{ opacity: 0, y: 50, rotate: 5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.25, type: "spring", stiffness: 100 }}
              whileHover={{ y: -10, scale: 1.05, transition: { duration: 0.3 } }}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 overflow-hidden"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-green-50"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
              <div className="relative z-10" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-500 rounded-2xl flex items-center justify-center mb-6"
                  whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <img src="/assets/accessibilite.png" alt="Accessibilité" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/internet.png'; }} />
                </motion.div>
                <h3 className="text-xl font-bold text-emerald-600 mb-4 text-center group-hover:text-teal-600 transition-colors w-full">Accessibilité</h3>
                <p className="text-gray-700 text-center leading-relaxed w-full">Disponible partout, sur tous les appareils, pour tous les élèves et enseignants.</p>
              </div>
            </motion.div>

            {/* Personnalisation Card */}
            <motion.div 
              initial={{ opacity: 0, y: 50, rotate: -5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.4, type: "spring", stiffness: 100 }}
              whileHover={{ y: -10, scale: 1.05, transition: { duration: 0.3 } }}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 overflow-hidden"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-purple-50 to-indigo-50"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
              <div className="relative z-10" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mb-6"
                  whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <img src="/assets/personnalisation.png" alt="Personnalisation" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/settings.png'; }} />
                </motion.div>
                <h3 className="text-xl font-bold text-purple-600 mb-4 text-center group-hover:text-teal-600 transition-colors w-full">Personnalisation</h3>
                <p className="text-gray-700 text-center leading-relaxed w-full">Un parcours adapté à chaque profil, avec suivi de progression et recommandations.</p>
              </div>
            </motion.div>

            {/* Impact Card */}
            <motion.div 
              initial={{ opacity: 0, y: 50, rotate: 5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.55, type: "spring", stiffness: 100 }}
              whileHover={{ y: -10, scale: 1.05, transition: { duration: 0.3 } }}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 overflow-hidden"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-orange-50"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
              <div className="relative z-10" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6"
                  whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <img src="/assets/impact.png" alt="Impact" className="w-12 h-12" onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/fluency/96/goal.png'; }} />
                </motion.div>
                <h3 className="text-xl font-bold text-yellow-600 mb-4 text-center group-hover:text-teal-600 transition-colors w-full">Impact</h3>
                <p className="text-gray-700 text-center leading-relaxed w-full">Une vraie transformation du secteur éducatif, pour plus d'équité et de réussite.</p>
              </div>
            </motion.div>
          </div>
        </section>

  {/* Fonctionnalités clés (ancre Ressources) */}
  <section id="ressources" className="max-w-5xl w-full mx-auto mb-16 animate-fadein relative px-4 scroll-mt-24">
          {/* Fond blanc semi-transparent pour la lisibilité */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-3xl -mx-4"></div>
          
          <div className="relative z-10 py-8">
            <h2 className="text-2xl font-bold text-center mb-6 flex items-center justify-center gap-2 text-gray-800">⚙️ Fonctionnalités clés</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Apprendre */}
            <motion.div 
              initial={{ opacity: 0, x: -50, rotateY: -15 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.1, type: "spring", stiffness: 80 }}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 40px rgba(6, 182, 212, 0.2)" }}
              className="bg-white rounded-xl shadow p-6 flex flex-col gap-2"
            >
              <motion.div 
                className="flex items-center gap-2 mb-2"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                >
                  <BookOpen className="h-6 w-6 text-cyan-500" />
                </motion.div>
                <span className="font-semibold text-lg">Apprendre</span>
              </motion.div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Cours organisés par thèmes et niveaux</li>
                <li>Formats variés : vidéos, articles, exercices, quiz</li>
                <li>Approche interactive axée sur la compréhension et l'application</li>
              </ul>
            </motion.div>
            {/* Pratiquer (Labo virtuel) (ancre Simulations) */}
            <motion.div 
              id="simulations"
              initial={{ opacity: 0, x: 50, rotateY: 15 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.2, type: "spring", stiffness: 80 }}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 40px rgba(16, 185, 129, 0.2)" }}
              className="bg-white rounded-xl shadow p-6 flex flex-col gap-2 scroll-mt-24"
            >
              <motion.div 
                className="flex items-center gap-2 mb-2"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                >
                  <Globe className="h-6 w-6 text-emerald-500" />
                </motion.div>
                <span className="font-semibold text-lg">Pratiquer (Labo virtuel)</span>
              </motion.div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Espaces d'expérimentation pour appliquer ce qui a été appris</li>
                <li>Ateliers pratiques, études de cas, simulations interactives</li>
                <li>Un "labo numérique" qui favorise l'apprentissage par la pratique</li>
              </ul>
            </motion.div>
            {/* Personnalisation */}
            <motion.div 
              initial={{ opacity: 0, x: -50, rotateY: -15 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.3, type: "spring", stiffness: 80 }}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 40px rgba(168, 85, 247, 0.2)" }}
              className="bg-white rounded-xl shadow p-6 flex flex-col gap-2"
            >
              <motion.div 
                className="flex items-center gap-2 mb-2"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                >
                  <UserPlus className="h-6 w-6 text-purple-500" />
                </motion.div>
                <span className="font-semibold text-lg">Personnalisation</span>
              </motion.div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Chaque apprenant progresse à son rythme</li>
                <li>Recommandations selon forces, faiblesses et objectifs</li>
                <li>Méthodes adaptées à chaque profil (visuel, pratique, collaboratif...)</li>
              </ul>
            </motion.div>
            
            {/* Évaluation continue */}
            <motion.div 
              initial={{ opacity: 0, x: -50, rotateY: -15 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.5, type: "spring", stiffness: 80 }}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 40px rgba(14, 116, 144, 0.2)" }}
              className="bg-white rounded-xl shadow p-6 flex flex-col gap-2"
            >
              <motion.div 
                className="flex items-center gap-2 mb-2"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                >
                  <Award className="h-6 w-6 text-cyan-700" />
                </motion.div>
                <span className="font-semibold text-lg">Évaluation continue</span>
              </motion.div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Quiz et exercices réguliers</li>
                <li>Suivi de progression personnalisé</li>
                <li>Feedback immédiat pour s'améliorer</li>
              </ul>
            </motion.div>
          </div>
          {/* Expérience utilisateur */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.1, type: "spring", stiffness: 80 }}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 40px rgba(8, 145, 178, 0.25)" }}
              className="bg-cyan-50 rounded-xl shadow p-6 flex flex-col gap-2"
            >
              <motion.div 
                className="flex items-center gap-2 mb-2"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                >
                  <Mail className="h-6 w-6 text-cyan-600" />
                </motion.div>
                <span className="font-semibold text-lg">📱 Expérience utilisateur</span>
              </motion.div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Accessible sur ordinateur et mobile</li>
                <li>Interface simple, intuitive et motivante</li>
                <li>Pensée pour un usage local (Sénégal et Afrique), connectivité limitée prise en compte</li>
              </ul>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.25, type: "spring", stiffness: 80 }}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 40px rgba(16, 185, 129, 0.25)" }}
              className="bg-emerald-50 rounded-xl shadow p-6 flex flex-col gap-2"
            >
              <motion.div 
                className="flex items-center gap-2 mb-2"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.6 }}
                >
                  <Globe className="h-6 w-6 text-emerald-700" />
                </motion.div>
                <span className="font-semibold text-lg">🌍 Impact visé</span>
              </motion.div>
              <ul className="list-disc list-inside text-gray-700">
                <li>Aligner l'éducation avec le marché du travail, compétences pratiques</li>
                <li>Favoriser l'égalité d'accès à une éducation de qualité</li>
                <li>Développer une génération de jeunes capables de transformer leur savoir en savoir-faire</li>
              </ul>
            </motion.div>
          </div>
          {/* Résumé */}
          <motion.div 
            className="mt-12 text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, delay: 0.2, type: "spring", stiffness: 100 }}
          >
            <motion.div 
              className="inline-block bg-cyan-100 rounded-full px-6 py-3 text-cyan-800 font-semibold text-lg shadow"
              whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(6, 182, 212, 0.3)" }}
              transition={{ duration: 0.3 }}
            >
              👉 En résumé, <span className="font-bold">JàngLab</span> = un laboratoire d'apprentissage moderne, où la théorie rencontre la pratique, et où chaque apprenant peut trouver une voie adaptée pour réussir.
            </motion.div>
          </motion.div>
          </div> {/* Fin relative z-10 */}
        </section>

        {/* Pour qui ? */}
        <section className="max-w-4xl w-full mx-auto mb-16 animate-fadein relative px-4">
          {/* Fond blanc semi-transparent pour la lisibilité */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-3xl -mx-4"></div>
          
          <div className="relative z-10 py-8">
          <motion.h2 
            className="text-2xl font-bold text-center mb-6"
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
          >
            Pour qui ?
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <motion.div 
              className="bg-white rounded-xl shadow p-6 flex flex-col items-center"
              initial={{ opacity: 0, y: 60, rotate: -5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.1, type: "spring", stiffness: 80 }}
              whileHover={{ y: -10, scale: 1.05, boxShadow: "0 20px 40px rgba(6, 182, 212, 0.25)" }}
            >
              <motion.img 
                src="/assets/student.png" 
                alt="Élèves" 
                className="w-14 h-14 mb-2" 
                whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
                onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/96/student-male--v2.png'; }} 
              />
              <h3 className="text-lg font-semibold text-cyan-600 mb-2">Élèves</h3>
              <p className="text-gray-700">Progressez à votre rythme, révisez avec des ressources adaptées et suivez vos progrès.</p>
            </motion.div>
            <motion.div 
              className="bg-white rounded-xl shadow p-6 flex flex-col items-center"
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.25, type: "spring", stiffness: 80 }}
              whileHover={{ y: -10, scale: 1.05, boxShadow: "0 20px 40px rgba(16, 185, 129, 0.25)" }}
            >
              <motion.img 
                src="/assets/teacher.png" 
                alt="Enseignants" 
                className="w-14 h-14 mb-2" 
                whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
                onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/96/teacher.png'; }} 
              />
              <h3 className="text-lg font-semibold text-emerald-600 mb-2">Enseignants</h3>
              <p className="text-gray-700">Créez des séances, partagez des ressources et accompagnez vos élèves facilement.</p>
            </motion.div>
            <motion.div 
              className="bg-white rounded-xl shadow p-6 flex flex-col items-center"
              initial={{ opacity: 0, y: 60, rotate: 5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.4, type: "spring", stiffness: 80 }}
              whileHover={{ y: -10, scale: 1.05, boxShadow: "0 20px 40px rgba(168, 85, 247, 0.25)" }}
            >
              <motion.img 
                src="/assets/school.png" 
                alt="Établissements" 
                className="w-14 h-14 mb-2" 
                whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
                onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/96/school-building.png'; }} 
              />
              <h3 className="text-lg font-semibold text-purple-600 mb-2">Établissements</h3>
              <p className="text-gray-700">Centralisez les contenus, suivez les usages et valorisez l'innovation pédagogique.</p>
            </motion.div>
          </div>
          </div> {/* Fin relative z-10 */}
        </section>

        {/* Témoignages / chiffres */}
        <section className="max-w-4xl w-full mx-auto mb-16 animate-fadein relative px-4">
          {/* Fond blanc semi-transparent pour la lisibilité */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-3xl -mx-4"></div>
          
          <div className="relative z-10 py-8">
          <motion.h2 
            className="text-2xl font-bold text-center mb-6"
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
          >
            Ils nous font confiance
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <motion.div 
              className="bg-cyan-50 rounded-xl shadow p-6"
              initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.1, type: "spring", stiffness: 100 }}
              whileHover={{ 
                y: -10, 
                scale: 1.08, 
                boxShadow: "0 25px 50px rgba(6, 182, 212, 0.3)",
                transition: { duration: 0.3 }
              }}
            >
              <motion.div 
                className="text-3xl font-bold text-cyan-600 mb-2"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3, type: "spring", stiffness: 200 }}
              >
                +5000
              </motion.div>
              <div className="text-gray-700">Élèves inscrits</div>
            </motion.div>
            <motion.div 
              className="bg-emerald-50 rounded-xl shadow p-6"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.25, type: "spring", stiffness: 100 }}
              whileHover={{ 
                y: -10, 
                scale: 1.08, 
                boxShadow: "0 25px 50px rgba(16, 185, 129, 0.3)",
                transition: { duration: 0.3 }
              }}
            >
              <motion.div 
                className="text-3xl font-bold text-emerald-600 mb-2"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.45, type: "spring", stiffness: 200 }}
              >
                +300
              </motion.div>
              <div className="text-gray-700">Enseignants actifs</div>
            </motion.div>
            <motion.div 
              className="bg-purple-50 rounded-xl shadow p-6"
              initial={{ opacity: 0, scale: 0.5, rotate: 15 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.4, type: "spring", stiffness: 100 }}
              whileHover={{ 
                y: -10, 
                scale: 1.08, 
                boxShadow: "0 25px 50px rgba(168, 85, 247, 0.3)",
                transition: { duration: 0.3 }
              }}
            >
              <motion.div 
                className="text-3xl font-bold text-purple-600 mb-2"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.6, type: "spring", stiffness: 200 }}
              >
                +50
              </motion.div>
              <div className="text-gray-700">Établissements partenaires</div>
            </motion.div>
          </div>
          </div> {/* Fin relative z-10 */}
        </section>

        {/* Kits pratiques à venir */}
        <section className="max-w-3xl w-full mx-auto mb-16 animate-fadein relative px-4">
          {/* Fond blanc semi-transparent pour la lisibilité */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-3xl -mx-4"></div>
          
          <div className="relative z-10 py-8">
          <motion.div 
            className="bg-yellow-50 border-l-4 border-yellow-400 rounded-xl shadow p-6 flex flex-col items-center"
            initial={{ opacity: 0, x: -100, rotateY: -20 }}
            whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 70 }}
            whileHover={{ 
              scale: 1.03, 
              borderLeftWidth: '8px',
              boxShadow: "0 25px 50px rgba(234, 179, 8, 0.3)",
              transition: { duration: 0.3 }
            }}
          >
            <motion.h2 
              className="text-xl font-bold text-yellow-700 mb-2"
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Kits pratiques à venir
            </motion.h2>
            <motion.img 
              src="/assets/kit-pratique.png" 
              alt="Kits pratiques" 
              className="w-32 h-32 object-contain mx-auto mb-3 rounded-lg shadow" 
              initial={{ opacity: 0, scale: 0, rotate: -180 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3, type: "spring", stiffness: 100 }}
              whileHover={{ 
                scale: 1.15, 
                rotate: [0, -5, 5, -5, 0],
                transition: { duration: 0.6 }
              }}
              onError={e => { (e.target as HTMLImageElement).src = 'https://img.icons8.com/color/128/toolbox.png'; }} 
            />
            <motion.p 
              className="text-gray-700 text-center mb-2"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              Bientôt disponibles : des kits pratiques pour expérimenter, manipuler et apprendre autrement !
            </motion.p>
            <motion.span 
              className="inline-block px-4 py-1 bg-yellow-200 text-yellow-800 rounded-full text-sm font-semibold"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.7, type: "spring", stiffness: 150 }}
              whileHover={{ 
                scale: 1.1,
                backgroundColor: "rgb(253, 224, 71)",
                transition: { duration: 0.2 }
              }}
            >
              Restez connectés
            </motion.span>
          </motion.div>
          </div> {/* Fin relative z-10 */}
        </section>

        {/* Footer */}
        <footer className="w-full py-6 bg-white/90 backdrop-blur-sm border-t text-center text-gray-700 text-sm animate-fadein">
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
      </div> {/* Fin du contenu relatif z-10 */}
    </div>
  );
}