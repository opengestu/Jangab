
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BookX } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <div className="text-center max-w-md">
        <BookX className="h-20 w-20 text-primary mx-auto mb-6" />
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-6">
          Oops! Cette page est introuvable.
        </p>
        <p className="text-muted-foreground mb-8">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <Button asChild className="bg-primary hover:bg-primary/90">
          <Link to="/dashboard">Retour à l'accueil</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
