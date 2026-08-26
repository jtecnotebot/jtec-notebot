import { auth } from "./firebase.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

export function watchAuth(callback){ return onAuthStateChanged(auth,callback); }
export async function login(email,password){ return signInWithEmailAndPassword(auth,email,password); }
export async function logout(){ return signOut(auth); }
