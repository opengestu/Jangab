
import { motion } from "framer-motion";

export const AppHeader = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center mb-8"
    >
      <img 
        src="/lovable-uploads/janglab-logo.png" 
        alt="JàngLab Logo" 
        className="h-32 w-32 mb-6 drop-shadow-xl" 
        style={{ background: 'white', borderRadius: '50%' }}
      />
      <h1 className="text-6xl font-extrabold text-[#24d0d9] mb-4 tracking-tight">JàngLab</h1>
      <p className="text-2xl text-gray-600 font-medium mb-6">Apprendre pour faire</p>
      <div className="w-32 h-1 bg-[#24d0d9] rounded-full mx-auto mb-6" />
    </motion.div>
  );
};
