import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "./firebase";

export async function signIn(email: string, password: string) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { user: credential.user, error: null };
  } catch (err: unknown) {
    const error = err as { code?: string };
    const messages: Record<string, string> = {
      "auth/user-not-found": "Correo no registrado.",
      "auth/wrong-password": "Contraseña incorrecta.",
      "auth/invalid-credential": "Credenciales inválidas.",
      "auth/too-many-requests": "Demasiados intentos. Intenta más tarde.",
    };
    return {
      user: null,
      error: messages[error.code ?? ""] ?? "Error al iniciar sesión.",
    };
  }
}

export async function signOut() {
  await firebaseSignOut(auth);
}

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
