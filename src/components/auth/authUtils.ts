
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Session } from '@supabase/supabase-js';

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  } catch (error: any) {
    console.error("Error signing out:", error.message);
    throw error;
  }
};

export const setupAuthListener = (
  callback: (event: string, session: Session | null) => void,
  errorCallback: (error: any) => void
) => {
  try {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("État d'authentification changé:", event);
      callback(event, session);
    });
    
    return data.subscription.unsubscribe;
  } catch (error) {
    errorCallback(error);
    return () => {}; // Return a no-op function in case of error
  }
};

export const checkSession = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  } catch (error: any) {
    console.error("Error checking session:", error.message);
    throw error;
  }
};
