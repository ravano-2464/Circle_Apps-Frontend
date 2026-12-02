import { Language } from "./translations";

export const translateBackendMessage = (
  rawMessage: string | undefined,
  lang: Language,
  fallback: string
): string => {
  const msg = (rawMessage || "").trim();
  if (!msg) return fallback;
  if (lang === "en") return msg;

  // Dynamic restricted word message
  const restrictedMatch = msg.match(
    /Your content contains a restricted word:\s*"([^"]+)"/i
  );
  if (restrictedMatch) {
    return `Konten kamu mengandung kata terlarang: "${restrictedMatch[1]}"`;
  }

  const lower = msg.toLowerCase();
  if (lower.includes("current password is incorrect")) {
    return "Password saat ini salah";
  }
  if (lower.includes("user or password is not valid")) {
    return "Username atau password tidak valid";
  }
  if (lower.includes("poll has ended")) {
    return "Polling sudah berakhir";
  }
  if (lower.includes("already voted")) {
    return "Kamu sudah memberikan suara pada polling ini";
  }
  if (lower.includes("already reported")) {
    return "Kamu sudah melaporkan thread ini";
  }
  if (lower.includes("blocked user")) {
    return "Tidak dapat mengirim pesan ke pengguna yang diblokir";
  }
  if (lower.includes("already exists in filter list")) {
    return "Kata tersebut sudah ada di daftar filter";
  }
  if (lower.includes("file size exceeds") || lower.includes("file too large")) {
    return "Ukuran file melebihi batas maksimal 4 MB";
  }
  if (lower.includes("content or images are required")) {
    return "Konten atau gambar wajib diisi untuk membuat thread";
  }

  return msg;
};
