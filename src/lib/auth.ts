import { signInWithPopup, signOut } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, db } from "./firebase";
import { GoogleAuthProvider } from "firebase/auth";
import { ALLOWED_DOMAINS } from "@/constants/universityDomains";

const provider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  if (!user.email) {
    await signOut(auth);
    throw new Error("Email not available");
  }

  //  Extract domain from email
  const emailDomain = user.email.split("@")[1];

  //  Block non-university emails
  if (!ALLOWED_DOMAINS.includes(emailDomain)) {
    await signOut(auth);
    throw new Error("Only university email addresses are allowed");
  }

  //  Save user data
  await set(ref(db, `users/${user.uid}`), {
    uid: user.uid,
    name: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
    domain: emailDomain,
    lastLogin: Date.now()
  });

  return user;
};
