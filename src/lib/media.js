// Resize + compress to WebP in the browser before upload (4GB-friendly).
export async function toWebP(file, maxSide = 960, quality = 0.78) {
  if (!file.type.startsWith('image/')) return file;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    const blob = await new Promise((res) => c.toBlob(res, 'image/webp', quality));
    return blob ? new File([blob], 'photo.webp', { type: 'image/webp' }) : file;
  } catch { return file; }
}
