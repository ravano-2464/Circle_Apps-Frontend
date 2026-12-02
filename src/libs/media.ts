export const isVideoUrl = (url?: string | null): boolean => {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return (
    /\.(mp4|webm|mov|m4v|ogg|ogv)$/.test(clean) ||
    url.includes("/video/upload/")
  );
};
