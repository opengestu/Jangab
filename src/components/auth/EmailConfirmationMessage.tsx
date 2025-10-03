
import { Button } from "@/components/ui/button";
import { Mail, RefreshCw, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const EmailConfirmationMessage = () => {
  const isMobile = useIsMobile();
  const [isResending, setIsResending] = useState(false);
  
  // Récupérer l'email depuis sessionStorage
  const email = sessionStorage.getItem("pendingSignupEmail") || "";

  const handleResendEmail = async () => {
    if (!email) {
      toast.error("Impossible de retrouver votre email");
      return;
    }
    
    setIsResending(true);
    
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email
      });
      
      if (error) {
        console.error("Erreur lors du renvoi de l'email:", error);
        toast.error("Erreur lors du renvoi de l'email: " + error.message);
      } else {
        toast.success("Email de confirmation renvoyé avec succès");
      }
    } catch (err: any) {
      console.error("Erreur inattendue:", err);
      toast.error("Une erreur est survenue: " + (err.message || "Erreur inconnue"));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
        <Mail className="h-8 w-8 text-green-600" />
      </div>
      
      <h2 className="text-2xl font-bold">Vérifiez votre email</h2>
      
      <div className="space-y-4">
        <p className="text-muted-foreground">
          Nous avons envoyé un email de confirmation à {email ? <strong>{email}</strong> : "votre adresse email"}.
          Veuillez cliquer sur le lien dans l'email pour activer votre compte.
        </p>
        
        <p className="text-sm text-muted-foreground">
          Si vous ne trouvez pas l'email, vérifiez votre dossier de spam ou courrier indésirable.
        </p>
      </div>
      
      <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-center">
        <Button 
          variant="outline" 
          size={isMobile ? "default" : "lg"} 
          className="w-full sm:w-auto"
          onClick={handleResendEmail}
          disabled={isResending}
        >
          {isResending ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Envoi en cours...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Renvoyer l'email
            </>
          )}
        </Button>
        
        <Link to="/login">
          <Button className="w-full sm:w-auto bg-[#24d0d9] hover:bg-[#20b8c0]" size={isMobile ? "default" : "lg"}>
            Retourner à la connexion
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
};
