export const serverUrl =
  import.meta.env.VITE_SERVER_URL?.trim() ||
  (import.meta.env.DEV
    ? "http://localhost:8000"
    : "https://exam-notes-generator-server-qqeg.onrender.com");
