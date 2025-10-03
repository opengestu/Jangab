
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Vérifier si nous avons un hash dans l'URL (réinitialisation de mot de passe)
    const checkSession = async () => {
      console.log("Vérification du token dans ResetPassword");
      
      // Vérifier si nous avons un type et un token dans les paramètres d'URL
      const type = searchParams.get("type");
      const accessToken = searchParams.get("access_token");
      
      if (type && accessToken) {
        console.log("Paramètres de réinitialisation trouvés:", { type, hasAccessToken: !!accessToken });
        setIsValidToken(true);
        return;
      }
      
      // Vérifier la session Supabase
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Erreur de vérification de session:", error);
        toast.error("Lien de réinitialisation invalide ou expiré");
        return;
      }

      // Si nous avons une session et que nous sommes sur la page de réinitialisation
      if (data?.session) {
        console.log("Session trouvée pour la réinitialisation");
        setIsValidToken(true);
      } else {
        console.warn("Session non trouvée pour la réinitialisation");
        toast.error("Lien de réinitialisation invalide ou expiré");
      }
    };

    checkSession();
  }, [searchParams]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation des mots de passe
    if (password.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }
    
    if (password !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log("Mise à jour du mot de passe");
      
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        console.error("Erreur de réinitialisation:", error);
        toast.error(error.message || "Erreur lors de la réinitialisation du mot de passe");
      } else {
        console.log("Mot de passe réinitialisé avec succès");
        toast.success("Votre mot de passe a été réinitialisé avec succès");
        
        // Redirection vers la page de connexion après 2 secondes
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Erreur inattendue:", message);
      toast.error("Une erreur est survenue: " + (message || "Erreur inconnue"));
    } finally {
      setIsLoading(false);
    }
  };

  if (!isValidToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-pastel p-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-sm animate-fade-in text-center">
          <div className="text-center mb-6">
            <img 
              src="/lovable-uploads/janglab-logo.png" 
              alt="JàngLab Logo"
              className="h-16 w-16 mx-auto mb-4" 
            />
            <h1 className="text-3xl font-bold">Lien invalide</h1>
            <p className="text-muted-foreground mt-2">
              Ce lien de réinitialisation est invalide ou a expiré.
            </p>
          </div>
          
          <Button 
            className="mt-4 bg-[#24d0d9] hover:bg-[#20b8c0]"
            onClick={() => navigate("/forgot-password")}
          >
            Demander un nouveau lien
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-pastel p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-sm animate-fade-in">
        <div className="text-center mb-6">
          <img 
            src="/lovable-uploads/janglab-logo.png" 
            alt="JàngLab Logo"
            className="h-16 w-16 mx-auto mb-4" 
          />
          <h1 className="text-3xl font-bold">Nouveau mot de passe</h1>
          <p className="text-muted-foreground mt-2">
            Choisissez un nouveau mot de passe sécurisé
          </p>
        </div>
        
        <form onSubmit={handleResetPassword} className="space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <Input
                type="password"
                placeholder="Nouveau mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl h-12 pl-10 border-gray-200"
                disabled={isLoading}
              />
            </div>
            
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <Input
                type="password"
                placeholder="Confirmer le mot de passe"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-xl h-12 pl-10 border-gray-200"
                disabled={isLoading}
              />
            </div>
          </div>
          
          <Button
            type="submit"
            className="w-full h-12 bg-[#24d0d9] hover:bg-[#20b8c0] rounded-xl text-white font-medium"
            disabled={isLoading}
          >
            {isLoading ? "Réinitialisation en cours..." : "Réinitialiser le mot de passe"}
          </Button>
        </form>
      </div>
    </div>
  );
}
