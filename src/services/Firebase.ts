import { initializeApp, FirebaseError, getApps, getApp } from 'firebase/app'
import {
  initializeAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import * as FirebaseAuth from 'firebase/auth'
import type { Persistence } from 'firebase/auth'
import AsyncStorage from '@react-native-async-storage/async-storage'

// Configurações do Firebase
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
}

// Evita duplicidade no Fast Refresh do Expo
const conexao = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)

// Compatibilidade com os tipos do Firebase que não reconhecem
// getReactNativePersistence na importação pública.
const getReactNativePersistence = (
  FirebaseAuth as typeof FirebaseAuth & {
    getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence
  }
).getReactNativePersistence

// Mantém a sessão do usuário salva no dispositivo
const autenticacao = initializeAuth(conexao, {
  persistence: getReactNativePersistence(AsyncStorage),
})

export { autenticacao, FirebaseError, signInWithEmailAndPassword }