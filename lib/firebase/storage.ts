import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getAuth } from "firebase/auth";

function verifyAuthentication(): void {
  const auth = getAuth();
  if (!auth.currentUser) {
    throw new Error(
      "User is not authenticated. Please sign in before uploading files.",
    );
  }
}

export async function uploadToFirebaseStorage(
  file: File,
  firebasePath: string,
  contentType?: string,
): Promise<string> {
  try {
    verifyAuthentication();
    const storage = getStorage();
    const fileRef = ref(storage, firebasePath);
    const metadata = {
      contentType: contentType || file.type || "application/octet-stream",
    };
    await uploadBytes(fileRef, file, metadata);
    return getDownloadURL(fileRef);
  } catch (error) {
    console.error("Firebase Storage upload failed:", error);
    throw error;
  }
}

export async function uploadBytesToFirebaseStorage(
  fileBytes: ArrayBuffer | Uint8Array | Buffer,
  firebasePath: string,
  contentType: string,
): Promise<string> {
  try {
    verifyAuthentication();
    const storage = getStorage();
    const fileRef = ref(storage, firebasePath);
    const metadata = { contentType };
    await uploadBytes(fileRef, fileBytes, metadata);
    return getDownloadURL(fileRef);
  } catch (error) {
    console.error("Firebase Storage upload failed:", error);
    throw error;
  }
}
