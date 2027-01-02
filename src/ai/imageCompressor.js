/**
 * Zero-persistence image compressor.
 * Resizes images to <= 1024px longest edge as JPEG in transient memory only.
 * Callers MUST discard the returned object after AI parsing or modal close.
 */
export function compressImageFile(file, { maxEdge = 1024, quality = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('未選擇圖片檔案'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('圖片格式無法解析，請改拍 JPG/PNG'));
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (!w || !h) {
            reject(new Error('圖片尺寸異常'));
            return;
          }
          if (w > maxEdge || h > maxEdge) {
            if (w >= h) {
              h = Math.round((h * maxEdge) / w);
              w = maxEdge;
            } else {
              w = Math.round((w * maxEdge) / h);
              h = maxEdge;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('裝置不支援圖片壓縮'));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const previewDataUrl = canvas.toDataURL('image/jpeg', quality);
          const commaIdx = previewDataUrl.indexOf(',');
          const base64 = commaIdx >= 0 ? previewDataUrl.slice(commaIdx + 1) : previewDataUrl;
          const approxKB = Math.round((base64.length * 3) / 4 / 1024);

          // Free canvas memory eagerly
          canvas.width = 0;
          canvas.height = 0;
          resolve({
            base64,
            mimeType: 'image/jpeg',
            previewDataUrl,
            width: w,
            height: h,
            approxKB,
          });
        } catch (_) {
          reject(new Error('壓縮圖片時發生錯誤'));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
