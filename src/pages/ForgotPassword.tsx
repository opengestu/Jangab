
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { BackButton } from "@/components/ui/back-button";
import { supabase } from "@/integrations/supabase/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  // Logging pour le débogage
  useEffect(() => {
    console.log("ForgotPassword component mounted");
    return () => {
      console.log("ForgotPassword component unmounted");
    };
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation d'email
    if (!email || !email.includes('@')) {
      toast.error("Veuillez entrer une adresse email valide");
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log("Demande de réinitialisation pour:", { email });
      
      // Utiliser l'URL complète pour le redirectTo
      const siteUrl = window.location.origin;
      const redirectUrl = `${siteUrl}/reset-password`;
      console.log("URL de redirection:", redirectUrl);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (error) {
        console.error("Erreur de réinitialisation:", error);
        toast.error(error.message || "Erreur lors de l'envoi de l'email de réinitialisation");
      } else {
        console.log("Email de réinitialisation envoyé");
        setIsSuccess(true);
        toast.success("Email de réinitialisation envoyé avec succès");
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Erreur inattendue:", message);
      toast.error("Une erreur est survenue: " + (message || "Erreur inconnue"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-pastel p-4">
      <div className="absolute top-4 left-4">
        <BackButton to="/login" />
      </div>
      
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-sm animate-fade-in">
        <div className="text-center mb-6">
          <img 
            src="/lovable-uploads/janglab-logo.png" 
            alt="JàngLab Logo"
            className="h-16 w-16 mx-auto mb-4" 
          />
          <h1 className="text-3xl font-bold">Mot de passe oublié</h1>
          <p className="text-muted-foreground mt-2">
            {isSuccess 
              ? "Vérifiez votre email pour réinitialiser votre mot de passe" 
              : "Entrez votre email pour recevoir un lien de réinitialisation"}
          </p>
        </div>
        
        {!isSuccess ? (
          <form onSubmit={handleResetPassword} className="space-y-6">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
              {isLoading ? "Envoi en cours..." : "Envoyer le lien de réinitialisation"}
            </Button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-50 p-4 rounded-xl text-green-700 text-center">
              <p>Un email de réinitialisation a été envoyé à <strong>{email}</strong>.</p>
              <p className="mt-2">Vérifiez votre boîte de réception et suivez les instructions.</p>
            </div>
            
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl"
              onClick={() => {
                setEmail("");
                setIsSuccess(false);
              }}
            >
              Envoyer à une autre adresse
            </Button>
          </div>
        )}
        
        <p className="text-center text-gray-500 text-sm mt-8">
          <Link to="/login" className="text-[#24d0d9] hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
