import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.petualanganpelangi.app', // cannot change once the app is in a store
  appName: 'Petualangan Pelangi',
  webDir: 'out',
  backgroundColor: '#8fd0ff',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never' },
};
export default config;
