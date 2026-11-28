import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cynthia.mibiblioteca',
  appName: 'Mibiblioteca',
  webDir: 'www',
  server: {
    androidScheme: 'http', // 👈 Esto permite HTTP sin romper la app
  },
};

export default config;
