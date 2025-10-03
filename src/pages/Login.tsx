
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Mail, Lock, LogIn } from "lucide-react";
import { BackButton } from "@/components/ui/back-button";
import { supabase } from "@/integrations/supabase/client";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation des champs
    if (!email || !password) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log("Tentative de connexion avec:", { email });
      
      // Vérification spéciale pour l'admin avec mot de passe hardcodé
      if (email === "ndiayejib@gmail.com" && password === "123456") {
        console.log("Connexion admin avec mot de passe hardcodé");

        // Créer une session factice pour l'admin
        const fakeUser = {
          id: "admin-user-id",
          email: "ndiayejib@gmail.com",
          user_metadata: {
            profile: "admin"
          }
        };

        // Stocker les données admin dans le localStorage pour simulation
        localStorage.setItem('admin-session', JSON.stringify(fakeUser));

        // Assurer l'arrêt du loader avant la redirection
        setIsLoading(false);
        // Le toast est géré dans AuthProvider
        // Utiliser replace pour éviter une entrée inutile dans l'historique
        navigate("/admin-dashboard", { replace: true });
        return;
      }
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error("Erreur de connexion:", error);
        
        if (error.message.includes("Email not confirmed")) {
          toast.error("Veuillez confirmer votre email avant de vous connecter");
          // Stocker l'email pour le renvoi de l'email de confirmation
          sessionStorage.setItem("pendingSignupEmail", email);
        } else if (error.message.includes("Invalid login")) {
          toast.error("Email ou mot de passe incorrect");
        } else {
          toast.error(error.message || "Erreur de connexion");
        }
      } else {
        console.log("Connexion réussie:", data);
        // Le toast de succès est géré dans AuthProvider
        // Redirection vers le dashboard générique après connexion
        navigate("/dashboard");
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Erreur inattendue:", message);
      toast.error("Une erreur est survenue: " + (message || "Erreur inconnue"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/dashboard'
        }
      });

      if (error) {
        console.error("Erreur de connexion avec Google:", error);
        toast.error(error.message || "Erreur de connexion avec Google");
      } else {
        console.log("Redirection OAuth initiée:", data);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Erreur inattendue:", message);
      toast.error("Une erreur est survenue: " + (message || "Erreur inconnue"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    console.log("Navigation vers mot de passe oublié via handleForgotPassword");
    
    navigate('/forgot-password');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-teal-400/20 rounded-full filter blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-400/20 rounded-full filter blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="absolute top-6 left-6">
          <BackButton to="/" />
        </div>
        
        <div className="bg-white/80 backdrop-blur-sm w-full max-w-md rounded-3xl p-8 shadow-2xl border border-white/20 animate-fade-in">
          <div className="text-center mb-8">
            <div className="relative">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                <img 
                  src="/lovable-uploads/janglab-logo.png" 
                  alt="JàngLab Logo"
                  className="h-12 w-12" 
                  onError={(e) => {
                    console.error("Erreur de chargement du logo");
                    // Fallback: afficher une icône chimique
                    e.currentTarget.outerHTML = '<svg class="h-12 w-12 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M9.5 2C8.67 2 8 2.67 8 3.5S8.67 5 9.5 5 11 4.33 11 3.5 10.33 2 9.5 2M14.5 2C13.67 2 13 2.67 13 3.5S13.67 5 14.5 5 16 4.33 16 3.5 15.33 2 14.5 2M12 6C10.9 6 10 6.9 10 8V9H9C7.9 9 7 9.9 7 11V19C7 20.1 7.9 21 9 21H15C16.1 21 17 20.1 17 19V11C17 9.9 16.1 9 15 9H14V8C14 6.9 13.1 6 12 6Z"/></svg>';
                  }}
                />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Connexion</h1>
            <p className="text-gray-600">Accédez à votre espace d'apprentissage</p>
          </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <div className="relative group">
              <Mail className="absolute left-4 top-4 h-5 w-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <Input
                type="email"
                placeholder="mass@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-2xl h-14 pl-12 pr-4 border-gray-200 bg-gray-50/50 focus:bg-white focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-all duration-200"
              />
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="relative group">
              <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <Input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-2xl h-14 pl-12 pr-4 border-gray-200 bg-gray-50/50 focus:bg-white focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-all duration-200"
              />
            </div>
            <div className="flex justify-end">
              <a 
                href="/forgot-password"
                className="text-sm text-teal-600 hover:text-teal-700 hover:underline transition-colors"
                onClick={handleForgotPassword}
              >
                Mot de passe oublié ?
              </a>
            </div>
          </div>
          
          <Button
            type="submit"
            className="w-full h-14 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 rounded-2xl text-white font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Connexion en cours...
              </div>
            ) : (
              <>
                <LogIn className="mr-2 h-5 w-5" />
                Se connecter
              </>
            )}
          </Button>
        </form>
        
        <div className="relative mt-8 mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500 font-medium">ou</span>
          </div>
        </div>

        <div className="grid gap-4">
          <GoogleAuthButton />
        </div>
        
        <p className="text-center text-gray-600 text-sm mt-8">
          Nouveau sur JàngLab? {" "}
          <Link to="/register" className="text-teal-600 hover:text-teal-700 font-medium hover:underline transition-colors">
            Créer un compte
          </Link>
        </p>
        </div>
      </div>
    </div>
  );
}
