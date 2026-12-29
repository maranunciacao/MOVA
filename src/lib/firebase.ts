import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  OAuthProvider,
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  indexedDBLocalPersistence,
  initializeAuth,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type AuthCredential,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDefaultFocusYear } from '../config/appConfig';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { isNativeApp } from './native';
import firebaseConfig from '../../firebase-applet-config.json';

export type ThemeMode = 'light' | 'dark';
export type AuthProviderId = 'google.com' | 'apple.com' | 'password';

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  providerId: AuthProviderId;
  theme: ThemeMode;
  focusYear: number;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
// Dentro do app, getAuth() tentaria carregar o pop-up do Google e travaria.
export const auth = isNativeApp
  ? initializeAuth(firebaseApp, { persistence: indexedDBLocalPersistence })
  : getAuth(firebaseApp);

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function resolveProviderId(user: FirebaseUser): AuthProviderId {
  const primary = user.providerData[0]?.providerId;
  if (primary === 'google.com' || primary === 'apple.com' || primary === 'password') {
    return primary;
  }
  return 'password';
}

export function getProviderDisplayName(providerId: AuthProviderId | null): string {
  if (providerId === 'google.com') return 'Google';
  if (providerId === 'apple.com') return 'Apple';
  if (providerId === 'password') return 'E-mail';
  return 'Modo local';
}

function sanitizeRemotePhotoUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.length > 1000) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

function clampFocusYear(year: number | undefined): number {
  const fallback = Math.max(2026, getDefaultFocusYear());
  if (typeof year !== 'number' || !Number.isFinite(year)) return fallback;
  const rounded = Math.round(year);
  return Math.min(2035, Math.max(2024, rounded));
}

/** Abre a tela de login do próprio celular e devolve a credencial para o Firebase. */
async function getNativeCredential(
  providerId: 'google.com' | 'apple.com',
): Promise<AuthCredential> {
  try {
    if (providerId === 'google.com') {
      const { credential } = await FirebaseAuthentication.signInWithGoogle();
      return GoogleAuthProvider.credential(credential?.idToken, credential?.accessToken);
    }
    const { credential } = await FirebaseAuthentication.signInWithApple();
    return new OAuthProvider('apple.com').credential({
      idToken: credential?.idToken,
      rawNonce: credential?.nonce,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/cancel/i.test(message)) {
      throw Object.assign(new Error(message), { code: 'auth/popup-closed-by-user' });
    }
    throw error;
  }
}

export async function signInWithGoogle(): Promise<FirebaseUser> {
  if (isNativeApp) {
    return (await signInWithCredential(auth, await getNativeCredential('google.com'))).user;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithApple(): Promise<FirebaseUser> {
  if (isNativeApp) {
    return (await signInWithCredential(auth, await getNativeCredential('apple.com'))).user;
  }
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithEmail(email: string, password: string): Promise<FirebaseUser> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<FirebaseUser> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = name.trim();
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName.slice(0, 100) });
  }
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Verification email sending is best-effort; user can still continue locally.
  }
  return cred.user;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutFirebase(): Promise<void> {
  if (auth.currentUser) {
    await signOut(auth);
  }
}

/** Firebase only deletes an account whose sign-in is recent, so older sessions confirm it first. */
const RECENT_LOGIN_MS = 4 * 60 * 1000;

async function confirmIdentity(user: FirebaseUser, password?: string): Promise<void> {
  const providerId = resolveProviderId(user);
  if (providerId === 'password') {
    await reauthenticateWithCredential(
      user,
      EmailAuthProvider.credential(user.email ?? '', password ?? ''),
    );
    return;
  }
  const lastSignIn = Date.parse(user.metadata.lastSignInTime ?? '');
  if (Date.now() - lastSignIn < RECENT_LOGIN_MS) return;
  if (isNativeApp) {
    await reauthenticateWithCredential(user, await getNativeCredential(providerId));
    return;
  }
  await reauthenticateWithPopup(
    user,
    providerId === 'google.com' ? new GoogleAuthProvider() : new OAuthProvider('apple.com'),
  );
}

/** Deletes the cloud profile and then the login. Does nothing when nobody is signed in. */
export async function deleteFirebaseAccount(password?: string): Promise<void> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) return;
  await confirmIdentity(user, password);
  if (user.emailVerified) {
    // Only verified accounts can have a profile document (see firestore.rules).
    await user.getIdToken(true);
    await deleteDoc(doc(db, 'users', user.uid));
  }
  await deleteUser(user);
}

export function getFriendlyDeleteError(error: unknown): string {
  const code = String((error as { code?: unknown } | null)?.code ?? '');
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Senha incorreta. Nada foi apagado.';
  }
  if (code === 'auth/missing-password') return 'Digite sua senha para confirmar.';
  if (code === 'auth/user-mismatch') return 'Escolha a mesma conta que você usa no MOVA.';
  if (code === 'auth/requires-recent-login') {
    return 'Por segurança, saia, entre de novo na sua conta e repita a exclusão.';
  }
  return 'Não foi possível excluir sua conta agora. Seus dados neste aparelho continuam aqui. Verifique sua internet e tente de novo.';
}

export function getFriendlyAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'O login foi fechado antes de concluir. Tente novamente quando quiser.';
    case 'auth/cancelled-popup-request':
      return 'Solicitação de login cancelada. Clique novamente para entrar.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela de login. Libere pop-ups para este site e tente de novo.';
    case 'auth/operation-not-allowed':
      return 'Este método de login ainda não foi ativado no Firebase Console. Ative-o em Authentication > Sign-in method (ou entre com Google / modo local).';
    case 'auth/unauthorized-domain':
      return 'Este domínio ainda não está autorizado para login no Firebase Console.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Confira os dados ou clique em “Esqueci minha senha”.';
    case 'auth/invalid-email':
      return 'Digite um endereço de e-mail válido.';
    case 'auth/email-already-in-use':
      return 'Já existe uma conta cadastrada com este e-mail. Tente entrar na aba “Entrar”.';
    case 'auth/weak-password':
      return 'Escolha uma senha com pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
    case 'auth/network-request-failed':
      return 'Sem conexão no momento. Verifique sua internet ou continue sem cadastro.';
    default:
      return 'Não foi possível concluir o acesso agora. Tente novamente ou comece sem cadastro.';
  }
}

export async function fetchUserProfile(uid: string): Promise<CloudUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    const theme: ThemeMode = data.theme === 'dark' ? 'dark' : 'light';
    const providerId: AuthProviderId =
      data.providerId === 'google.com' ||
      data.providerId === 'apple.com' ||
      data.providerId === 'password'
        ? data.providerId
        : 'password';
    return {
      uid: typeof data.uid === 'string' ? data.uid : uid,
      displayName: typeof data.displayName === 'string' ? data.displayName : '',
      email: typeof data.email === 'string' ? data.email : '',
      photoURL: sanitizeRemotePhotoUrl(
        typeof data.photoURL === 'string' ? data.photoURL : null,
      ),
      providerId,
      theme,
      focusYear: clampFocusYear(typeof data.focusYear === 'number' ? data.focusYear : undefined),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function upsertUserProfile(
  user: FirebaseUser,
  extra: {
    displayName?: string;
    theme: ThemeMode;
    focusYear?: number;
  },
): Promise<void> {
  if (!user.emailVerified) {
    // Firestore rules require verified emails for writes; unverified email accounts keep local prefs until verified.
    return;
  }

  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeDisplayName = (extra.displayName ?? user.displayName ?? 'Visitante')
    .trim()
    .slice(0, 100);
  const safeEmail = (user.email ?? '').trim().slice(0, 200);
  const safePhotoUrl = sanitizeRemotePhotoUrl(user.photoURL);
  const providerId = resolveProviderId(user);
  const focusYear = clampFocusYear(extra.focusYear);

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeDisplayName,
        email: safeEmail,
        photoURL: safePhotoUrl,
        providerId,
        theme: extra.theme,
        focusYear,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        email: safeEmail,
        photoURL: safePhotoUrl,
        providerId,
        theme: extra.theme,
        focusYear,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
