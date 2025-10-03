
import { Loader } from "lucide-react";

export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] py-10">
      <Loader className="h-8 w-8 text-primary animate-spin mb-4" />
      <p className="text-muted-foreground animate-pulse">Chargement en cours...</p>
    </div>
  );
}
