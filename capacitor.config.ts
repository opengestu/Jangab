
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.abb1d2eb8a8244d9bd1532f8c704db49',
  appName: 'JàngLab',
  webDir: 'dist',
  server: {
    url: 'https://abb1d2eb-8a82-44d9-bd15-32f8c704db49.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#ffffff",
      splashFullScreen: true,
      splashImmersive: true,
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      androidSpinnerStyle: "large",
      spinnerColor: "#24d0d9",
  icon: "/lovable-uploads/janglab-logo.png",
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"]
    }
  },
  ios: {
    contentInset: 'always',
    scheme: 'jangplus',
    limitsNavigationsToAppBoundDomains: true,
    backgroundColor: "#ffffff"
  },
  android: {
    allowMixedContent: true,
    backgroundColor: "#ffffff",
    buildOptions: {
      keystorePath: "jangplus.keystore",
      keystoreAlias: "jangplus"
    }
  }
};

export default config;
