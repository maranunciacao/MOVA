import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Definitivo depois da primeira publicação: não pode mudar nas lojas.
  appId: 'com.movaapp.mova',
  appName: 'MOVA',
  webDir: 'dist',
  backgroundColor: '#F5EFE9',
  plugins: {
    FirebaseAuthentication: {
      // O login nativo só obtém a credencial; a sessão fica no Firebase JS SDK.
      skipNativeAuth: true,
      providers: ['google.com', 'apple.com'],
    },
  },
  experimental: {
    ios: {
      spm: {
        swiftToolsVersion: '6.1',
        packageTraits: {
          '@capacitor-firebase/authentication': ['Google'],
        },
      },
    },
  },
};

export default config;
