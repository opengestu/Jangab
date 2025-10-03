import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  delay: number;
  gradient?: string;
  bgColor?: string;
  iconBg?: string;
}
export const FeatureCard = ({
  icon: Icon,
  title,
  description,
  delay,
  gradient = "from-blue-400 to-blue-600",
  bgColor = "bg-white",
  iconBg = "bg-gradient-to-br from-blue-400 to-blue-600"
}: FeatureCardProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30, scale: 0.95 }} 
      animate={{ opacity: 1, y: 0, scale: 1 }} 
      transition={{ 
        duration: 0.8, 
        delay,
        type: "spring",
        stiffness: 120,
        damping: 20
      }}
      whileHover={{ 
        y: -8,
        scale: 1.02,
        transition: { 
          duration: 0.4,
          type: "spring",
          stiffness: 300
        }
      }}
      className="group cursor-pointer w-full max-w-sm mx-auto relative"
    >
      <Card className={`w-full h-full ${bgColor} border border-gray-100 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-visible relative rounded-3xl backdrop-blur-sm flex flex-col`}>
        {/* Gradient overlay on hover */}
        <motion.div 
          className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-[0.02] transition-opacity duration-700`}
        />
        
        {/* Floating orbs decoration */}
        <div className="absolute top-4 right-4 w-12 h-12 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
          <div className={`w-full h-full rounded-full bg-gradient-to-br ${gradient} blur-sm`} />
        </div>
        <div className="absolute bottom-4 left-4 w-8 h-8 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
          <div className={`w-full h-full rounded-full bg-gradient-to-br ${gradient} blur-sm`} />
        </div>
        
        <div className="relative z-10 w-full px-6 pt-10 pb-4" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
          {/* Icon centered at the top */}
          <motion.div 
            className={`w-20 h-20 rounded-3xl ${iconBg} flex items-center justify-center shadow-2xl relative overflow-hidden mb-6`}
            style={{ flexShrink: 0 }}
            whileHover={{ 
              scale: 1.1,
              rotate: [0, -5, 5, 0],
              transition: { 
                duration: 0.6,
                type: "spring",
                stiffness: 300
              }
            }}
          >
            {/* Icon background glow */}
            <div className="absolute inset-0 bg-white opacity-20 rounded-3xl blur-xl transform scale-110" />
            <Icon className="h-10 w-10 text-white relative z-10" />
          </motion.div>
          
          {/* Title centered below icon */}
          <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-gray-900 transition-colors duration-300 w-full" style={{ textAlign: 'center' }}>
            {title}
          </h3>
        </div>
        
        <div className="text-center px-6 pb-8 pt-2 relative z-10 flex-1 flex items-center justify-center">
          <p className="text-gray-600 leading-relaxed text-base group-hover:text-gray-700 transition-colors duration-300 w-full text-center">
            {description}
          </p>
        </div>

        {/* Bottom shine effect */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </Card>
    </motion.div>
  );
};