import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { ref as dbRef, update } from "firebase/database";
import { updateProfile } from "firebase/auth";
import { auth, storage, db } from "./firebase";

export const uploadProfilePicture = async (file: File) => {
  if (!auth.currentUser) return;

  const uid = auth.currentUser.uid;

  const imageRef = storageRef(storage, `profile_pictures/${uid}`);
  await uploadBytes(imageRef, file);

  const downloadURL = await getDownloadURL(imageRef);

  // Update Firebase Auth
  await updateProfile(auth.currentUser, {
    photoURL: downloadURL
  });

  // Update Realtime Database
  await update(dbRef(db, `users/${uid}`), {
    photoURL: downloadURL
  });

  return downloadURL;
};
