
import { Link } from "react-router-dom";
import { BackButton } from "@/components/ui/back-button";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export default function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-pastel p-4">
      <div className="absolute top-4 left-4">
        <BackButton to="/" />
      </div>
      
      <div className="bg-white w-full max-w-xl rounded-3xl p-8 shadow-sm animate-fade-in">
        <div className="text-center mb-6">
          <img 
            src="/lovable-uploads/janglab-logo.png" 
            alt="JàngLab Logo"
            className="h-16 w-16 mx-auto mb-4" 
          />
          <h1 className="text-3xl font-bold">Inscription</h1>
          <p className="text-muted-foreground mt-2">Rejoignez JàngLab et commencez à apprendre efficacement</p>
        </div>

        <RegisterForm />
        
        <div className="relative mt-8 mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">ou</span>
          </div>
        </div>

        <div className="grid gap-3">
          <GoogleAuthButton />
        </div>
        
        <p className="text-center text-gray-500 text-sm mt-8">
          Déjà un compte? {" "}
          <Link to="/login" className="text-[#24d0d9] hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
