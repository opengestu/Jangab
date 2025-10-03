import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Download, ExternalLink, Info } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { toast } from "sonner";

// Add typings for Safari-specific navigator property
interface SafariNavigator extends Navigator {
  standalone?: boolean;
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface InstallPWAProps {
  forceShow?: boolean;
  onClose?: () => void;
}

// Global variable to store the installation prompt
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

// Listen for the beforeinstallprompt event at module level
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67+ from automatically showing the prompt
    e.preventDefault();
    console.log("Install prompt event captured at global level");
    // Store the event for later use
    deferredInstallPrompt = e as BeforeInstallPromptEvent;
  });
}

export function InstallPWA({ forceShow = false, onClose }: InstallPWAProps) {
  const [showPrompt, setShowPrompt] = useState(forceShow);
  const [dismissed, setDismissed] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isSafari, setIsSafari] = useState(false);
  const [isChrome, setIsChrome] = useState(false);
  const [isPWAInstalled, setIsPWAInstalled] = useState(false);
  const [hasInstallPrompt, setHasInstallPrompt] = useState(false);
  // Call hook unconditionally (rules of hooks)
  const isMobile = useIsMobile();

  // Detect installation capability
  useEffect(() => {
    // Check if the global prompt is available
    setHasInstallPrompt(!!deferredInstallPrompt);

    // Listen for future events too
    const promptHandler = (e: Event) => {
      e.preventDefault();
      console.log("Install prompt event captured in component");
      deferredInstallPrompt = e as BeforeInstallPromptEvent;
      setHasInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', promptHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', promptHandler);
    };
  }, []);

  useEffect(() => {
    try {
      // Force show if prop is passed
      if (forceShow) {
        setShowPrompt(true);
        setDismissed(false);
      }
      
      // Detect if app is already installed as PWA
      if (window.matchMedia('(display-mode: standalone)').matches || 
          (window.navigator as SafariNavigator).standalone === true) {
        console.log("Application already installed as PWA");
        setIsPWAInstalled(true);
        return;
      }
      
      // Detect platform and browser
      const ua = navigator.userAgent.toLowerCase();
      const isAndroidDevice = /android/.test(ua);
      const isIOSDevice = /iphone|ipad|ipod/.test(ua);
      const isSafariBrowser = /safari/.test(ua) && !/chrome/.test(ua);
      const isChromeBrowser = /chrome/.test(ua) && !/edge|edg|opr|opera/.test(ua);
      
      setIsAndroid(isAndroidDevice);
      setIsIOS(isIOSDevice);
      setIsSafari(isSafariBrowser);
      setIsChrome(isChromeBrowser);
      
      console.log(`Device: ${isAndroidDevice ? 'Android' : isIOSDevice ? 'iOS' : 'Desktop'}, Browser: ${isSafariBrowser ? 'Safari' : isChromeBrowser ? 'Chrome' : 'Other'}`);
      
      // Skip the prompt check if forceShow is true
      if (!forceShow) {
        // Check if user has dismissed the prompt recently (within last 3 days)
        const hasPrompted = localStorage.getItem('pwa-prompted');
        const promptedTime = localStorage.getItem('pwa-prompted-time');
        const threedays = 3 * 24 * 60 * 60 * 1000; // 3 days in milliseconds
        
        if (hasPrompted === 'true' && promptedTime) {
          const timeDiff = Date.now() - parseInt(promptedTime);
          if (timeDiff < threedays) {
            console.log("Installation prompt was recently dismissed");
            setDismissed(true);
            return;
          }
        }
      }

      // If we haven't shown the install banner yet and no install prompt event fired,
      // show the platform store links for mobile devices after a delay
      setTimeout(() => {
        if ((isAndroidDevice || isIOSDevice) && !isPWAInstalled && (!dismissed || forceShow) && !showPrompt) {
          console.log("Showing manual installation prompt");
          setShowPrompt(true);
        }
      }, 1500);

      // Check if service worker is registered successfully
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then(registration => {
          if (registration) {
            console.log("Service worker is registered:", registration);
          } else {
            console.warn("Service worker not registered yet");
          }
        });
      }
    } catch (error) {
      console.error("Error in InstallPWA effect:", error);
    }
  }, [isPWAInstalled, dismissed, showPrompt, forceShow]);

  const handleClose = () => {
    setShowPrompt(false);
    setDismissed(true);
    localStorage.setItem('pwa-prompted', 'true');
    localStorage.setItem('pwa-prompted-time', Date.now().toString());
    if (onClose) onClose();
  };

  const handleInstall = async () => {
    if (deferredInstallPrompt) {
      try {
        // Show the install prompt
        await deferredInstallPrompt.prompt();
        
        // Wait for the user to respond to the prompt
        const choiceResult = await deferredInstallPrompt.userChoice;
        
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the PWA installation');
          toast.success("Application installée avec succès!");
          // Clear the saved prompt as it can't be used twice
          deferredInstallPrompt = null;
          setHasInstallPrompt(false);
        } else {
          console.log('User dismissed the PWA installation');
        }
      } catch (error) {
        console.error("Error during installation:", error);
        toast.error("Erreur lors de l'installation");
        showInstallInstructions();
      } finally {
        setShowPrompt(false);
        localStorage.setItem('pwa-prompted', 'true');
        localStorage.setItem('pwa-prompted-time', Date.now().toString());
        if (onClose) onClose();
      }
    } else {
      // Show manual installation instructions if no installation prompt is available
      console.log("No installation prompt available, showing manual instructions");
      showInstallInstructions();
    }
  };

  // Show browser-specific installation instructions
  const showInstallInstructions = () => {
    let instructions = "";
    
    if (isIOS && isSafari) {
      instructions = "Pour installer l'application sur iOS:\n1. Appuyez sur le bouton de partage en bas de votre écran\n2. Faites défiler et sélectionnez 'Sur l'écran d'accueil'\n3. Appuyez sur 'Ajouter'";
    } else if (isAndroid && isChrome) {
      instructions = "Pour installer l'application sur Android:\n1. Appuyez sur les trois points en haut à droite\n2. Sélectionnez 'Installer l'application'\n3. Suivez les instructions à l'écran";
    } else {
      instructions = "Pour installer l'application:\n1. Dans le menu de votre navigateur, recherchez l'option 'Installer l'application' ou 'Ajouter à l'écran d'accueil'\n2. Suivez les instructions à l'écran";
    }
    
    toast(instructions, {
      description: "Comment installer JàngLab",
      duration: 10000,
    });
  };

  // Floating button to show when banner is dismissed but app not installed
  const handleShowInstallOptions = () => {
    setShowPrompt(true);
    setDismissed(false);
  };

  if (isPWAInstalled) {
    return null;
  }

  if (!showPrompt && !dismissed) {
    return null;
  }
  
  // Show floating install button if banner dismissed but app not installed
  if (dismissed && !showPrompt && !isPWAInstalled) {
    return (
      <div className="fixed bottom-20 right-4 z-50">
        <Button 
          onClick={handleShowInstallOptions}
          size="lg"
          className="rounded-full shadow-lg bg-[#24d0d9] hover:bg-[#20b8c0] p-3"
        >
          <Download className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  // Check if we have a native install button or need to show manual instructions
  const showNativeInstallButton = hasInstallPrompt || !!deferredInstallPrompt;
  const showIOSInstructions = isIOS && !showNativeInstallButton;
  const showAndroidInstructions = isAndroid && !showNativeInstallButton;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-md bg-white rounded-3xl shadow-lg p-4 border border-gray-200 animate-slide-up dark:bg-gray-800 dark:border-gray-700 dark:text-white">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          <img 
            src="/lovable-uploads/janglab-logo.png" 
            alt="JàngLab Logo" 
            className="h-10 w-10 mr-3" 
          />
          <h3 className="font-bold text-lg">Installer JàngLab</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={handleClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 mb-4">
        Accédez à l'application plus rapidement et utilisez-la hors ligne !
      </p>
      
      {/* Specific instructions based on device */}
      {showIOSInstructions && (
        <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-4 text-sm">
          <div className="flex items-start gap-2">
            <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <p>
              Sur iOS: Appuyez sur <strong>Partager</strong> puis <strong>Sur l'écran d'accueil</strong>
            </p>
          </div>
        </div>
      )}
      
      {showAndroidInstructions && (
        <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-4 text-sm">
          <div className="flex items-start gap-2">
            <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <p>
              Sur Android: Appuyez sur le menu (⋮) puis <strong>Installer l'application</strong>
            </p>
          </div>
        </div>
      )}
      
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={handleClose}>
          Plus tard
        </Button>
        
        {showNativeInstallButton ? (
          <Button 
            className="flex-1 bg-[#24d0d9] hover:bg-[#20b8c0]"
            onClick={handleInstall}
          >
            <Download className="mr-2 h-4 w-4" />
            Installer
          </Button>
        ) : (
          <Button 
            className="flex-1 bg-[#24d0d9] hover:bg-[#20b8c0]"
            onClick={showInstallInstructions}
          >
            <Info className="mr-2 h-4 w-4" />
            Comment installer
          </Button>
        )}
      </div>
    </div>
  );
}
