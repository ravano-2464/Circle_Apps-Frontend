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

  const suspendedMatch = msg.match(
    /Your account is suspended until\s+([^\s(]+)(?:\s*\(Reason:\s*(.+)\))?/i
  );
  if (suspendedMatch) {
    const untilDate = new Date(suspendedMatch[1].trim());
    const formatted = Number.isNaN(untilDate.getTime())
      ? suspendedMatch[1].trim()
      : untilDate.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
    const reason = suspendedMatch[2]?.trim();
    return reason
      ? `Akun kamu ditangguhkan hingga ${formatted} (Alasan: ${reason})`
      : `Akun kamu ditangguhkan hingga ${formatted}`;
  }

  const lower = msg.toLowerCase();
  if (lower.includes("permanently banned")) {
    return "Email ini telah diblokir permanen dan tidak dapat digunakan untuk mendaftar";
  }
  if (lower.includes("account no longer exists")) {
    return "Akun sudah tidak tersedia";
  }
  if (lower.includes("cannot suspend your own") || lower.includes("cannot ban your own")) {
    return "Kamu tidak dapat menangguhkan atau memblokir akun sendiri";
  }
  if (lower.includes("cannot change your own role")) {
    return "Kamu tidak dapat mengubah role akun sendiri";
  }
  if (lower.includes("only delete your own messages")) {
    return "Kamu hanya dapat menghapus pesan milikmu sendiri";
  }
  if (lower.includes("message not found")) {
    return "Pesan tidak ditemukan";
  }
  if (lower.includes("message content or media is required")) {
    return "Pesan atau media wajib diisi";
  }
  if (lower.includes("banned email not found")) {
    return "Email terban tidak ditemukan";
  }
  if (lower.includes("invalid role")) {
    return "Role tidak valid";
  }
  if (lower.includes("cannot suspend an admin") || lower.includes("cannot ban an admin")) {
    return "Tidak dapat menangguhkan atau memblokir akun admin";
  }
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
  if (lower.includes("exceeds cloudinary account upload limit")) {
    return "Ukuran media melebihi batas kuota/limit upload Cloudinary";
  }
  if (lower.includes("video size exceeds")) {
    return "Ukuran video melebihi batas maksimal 25 MB";
  }
  if (lower.includes("only image and video files are allowed")) {
    return "Hanya file gambar dan video yang diperbolehkan";
  }
  if (lower.includes("only image files are allowed")) {
    return "Hanya file gambar yang diperbolehkan";
  }
  if (lower.includes("file size exceeds") || lower.includes("file too large")) {
    return "Ukuran file melebihi batas maksimal 4 MB";
  }
  if (lower.includes("content or images are required")) {
    return "Konten atau gambar wajib diisi untuk membuat thread";
  }

  return msg;
};
