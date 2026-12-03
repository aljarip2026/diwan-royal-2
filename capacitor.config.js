import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.diwan.royal.app2',
  appName: 'حساباتي',
  webDir: 'www',
  backgroundColor: '#0A0A0A',
  plugins: {
    SplashScreen: {
      launchShowDuration: 800,
      launchAutoHide: true,
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: false,
      splashImmersive: false,
      backgroundColor: '#0A0A0A'
    }
  }
};

export default config;
