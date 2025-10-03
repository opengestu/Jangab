
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogIn, UserPlus } from "lucide-react";
import { motion } from "framer-motion";

export const ActionButtons = () => {
  const navigate = useNavigate();
  
  const handleNavigate = (path: string) => {
    try {
      console.log("Navigation vers:", path);
      navigate(path);
    } catch (err) {
      console.error("Erreur de navigation:", err);
      if (typeof window !== 'undefined') {
        window.location.href = path;
      }
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.7 }}
      className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md mx-auto"
    >
      <Button 
        size="lg"
        className="w-full bg-[#20b8c0] hover:bg-[#1ca0a7] h-12 rounded-xl text-base shadow-md font-medium"
        onClick={() => handleNavigate("/register")}
      >
        <UserPlus className="mr-2 h-5 w-5" />
        Créer un compte
      </Button>
      
      <Button 
        variant="outline" 
        size="lg"
        className="w-full border-[#20b8c0] text-[#20b8c0] hover:bg-[#20b8c0]/10 h-12 rounded-xl text-base font-medium"
        onClick={() => handleNavigate("/login")}
      >
        <LogIn className="mr-2 h-5 w-5" />
        Se connecter
      </Button>
    </motion.div>
  );
};
