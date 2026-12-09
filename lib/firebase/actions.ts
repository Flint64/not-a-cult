import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword as _signInWithEmailAndPassword,
  createUserWithEmailAndPassword as _createUserWithEmailAndPassword,
} from "firebase/auth";

import { auth } from "@/lib/firebase/clientApp";

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  await signInWithPopup(auth, provider);
}

export async function signInWithEmailAndPassword(
  email: string,
  password: string,
) {
  try {
    return await _signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    throw error;
  }
}

export async function createUserWithEmailAndPassword(
  email: string,
  password: string,
) {
  try {
    return await _createUserWithEmailAndPassword(auth, email, password);
  } catch (error) {
    throw error;
  }
}

export async function signOut() {
  try {
    return auth.signOut();
  } catch (error) {
    console.error("Error signing out with Google", error);
  }
}
