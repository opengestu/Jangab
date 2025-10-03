
import { toast as sonnerToast } from "sonner";

type ToastProps = {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
};

export const useToast = () => {
  const toast = ({ title, description, variant = "default" }: ToastProps) => {
    if (variant === "destructive") {
      return sonnerToast.error(title, {
        description,
      });
    }
    
    return sonnerToast.success(title, {
      description,
    });
  };

  return toast;
};

// Export the sonner toast directly for easier usage
export { sonnerToast as toast };
