import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"

const apiKey = (
  import.meta.env.VITE_FIREBASE_API_KEY ??
  import.meta.env.VITE_FIREBASE_APIKEY
)?.trim();

const firebaseConfig = {
  apiKey,
  authDomain: "authexamnotes-a3aca.firebaseapp.com",
  projectId: "authexamnotes-a3aca"
};

const app = apiKey ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const provider = auth ? new GoogleAuthProvider() : null;
provider?.setCustomParameters({ prompt: "select_account" });
const isFirebaseConfigured = Boolean(apiKey);

export { auth, provider, isFirebaseConfigured }