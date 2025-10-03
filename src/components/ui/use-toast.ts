
import { toast as sonnerToast } from 'sonner';

// Export the toast function directly
export { sonnerToast as toast };

// Add additional types and utilities if needed
export const useToast = () => {
  return {
    toast: sonnerToast,
  };
};
