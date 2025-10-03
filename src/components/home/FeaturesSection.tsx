import { motion } from "framer-motion";
import { Lightbulb, Users, Target, TrendingUp } from "lucide-react";
import { FeatureCard } from "./FeatureCard";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useIsMobile } from "@/hooks/use-mobile";

export const FeaturesSection = () => {
  const isMobile = useIsMobile();

  // Définition des fonctionnalités principales avec nouveaux designs
  const features = [{
    icon: Lightbulb,
    title: "Innovation",
    description: "Des outils interactifs, des simulations et des ressources inédites pour apprendre autrement.",
    delay: 0.1,
    gradient: "from-cyan-400 to-teal-500",
    bgColor: "bg-gradient-to-br from-cyan-50 to-teal-50",
    iconBg: "bg-gradient-to-br from-cyan-400 to-teal-500"
  }, {
    icon: Users,
    title: "Accessibilité",
    description: "Disponible partout, sur tous les appareils, pour tous les élèves et enseignants.",
    delay: 0.2,
    gradient: "from-green-400 to-emerald-500",
    bgColor: "bg-gradient-to-br from-green-50 to-emerald-50",
    iconBg: "bg-gradient-to-br from-green-400 to-emerald-500"
  }, {
    icon: Target,
    title: "Personnalisation",
    description: "Un parcours adapté à chaque profil, avec suivi de progression et recommandations.",
    delay: 0.3,
    gradient: "from-purple-400 to-violet-500",
    bgColor: "bg-gradient-to-br from-purple-50 to-violet-50",
    iconBg: "bg-gradient-to-br from-purple-400 to-violet-500"
  }, {
    icon: TrendingUp,
    title: "Impact",
    description: "Une vraie transformation du secteur éducatif, pour plus d'équité et de réussite.",
    delay: 0.4,
    gradient: "from-orange-400 to-red-500",
    bgColor: "bg-gradient-to-br from-orange-50 to-red-50",
    iconBg: "bg-gradient-to-br from-orange-400 to-red-500"
  }];
  if (isMobile) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-white to-gray-50">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }} 
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-[#113254] mb-4">
            Nos Atouts
          </h2>
          <p className="text-[#113254]/70 text-lg max-w-2xl mx-auto">
            Découvrez ce qui rend notre plateforme unique
          </p>
        </motion.div>

        <Carousel className="w-full max-w-sm mx-auto">
          <CarouselContent>
            {features.map((feature, index) => (
              <CarouselItem key={index}>
                <FeatureCard 
                  icon={feature.icon} 
                  title={feature.title} 
                  description={feature.description} 
                  delay={feature.delay}
                  gradient={feature.gradient}
                  bgColor={feature.bgColor}
                  iconBg={feature.iconBg}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </section>
    );
  }

  return (
    <section className="relative py-24 px-4 bg-gradient-to-b from-white via-gray-50/30 to-white overflow-hidden">
      {/* Background animated elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute top-10 left-10 w-72 h-72 bg-gradient-to-r from-blue-100/20 to-purple-100/20 rounded-full blur-3xl"
          animate={{ 
            x: [0, 50, 0],
            y: [0, -30, 0],
          }}
          transition={{ 
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-10 right-10 w-96 h-96 bg-gradient-to-r from-green-100/20 to-cyan-100/20 rounded-full blur-3xl"
          animate={{ 
            x: [0, -40, 0],
            y: [0, 20, 0],
          }}
          transition={{ 
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>
      
      <div className="container mx-auto max-w-7xl relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 40 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 1, ease: "easeOut" }} 
          className="text-center mb-20"
        >
          <motion.h2 
            className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-[#113254] to-[#1e5a8a] bg-clip-text text-transparent mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            Nos Atouts
          </motion.h2>
          <motion.p 
            className="text-[#113254]/70 text-xl md:text-2xl max-w-4xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
          >
            Découvrez ce qui rend notre plateforme éducative unique et révolutionnaire
          </motion.p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 justify-items-center items-start w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.6 }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="w-full flex justify-center"
              initial={{ 
                opacity: 0, 
                y: 60,
                rotate: index % 2 === 0 ? -5 : 5
              }}
              animate={{ 
                opacity: 1, 
                y: 0,
                rotate: 0
              }}
              transition={{ 
                duration: 1, 
                delay: 0.8 + (index * 0.15),
                type: "spring",
                stiffness: 120,
                damping: 20
              }}
              whileInView={{
                y: [0, -10, 0],
                transition: {
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: index * 0.2
                }
              }}
              viewport={{ once: false, margin: "-100px" }}
            >
              <FeatureCard 
                icon={feature.icon} 
                title={feature.title} 
                description={feature.description} 
                delay={0}
                gradient={feature.gradient}
                bgColor={feature.bgColor}
                iconBg={feature.iconBg}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Floating particles effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-blue-300 to-purple-300 rounded-full opacity-20"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [-20, -100, -20],
                x: [0, Math.random() * 100 - 50, 0],
                opacity: [0, 0.3, 0],
              }}
              transition={{
                duration: 8 + Math.random() * 4,
                repeat: Infinity,
                delay: Math.random() * 5,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};