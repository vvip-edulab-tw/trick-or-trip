/**
 * 壓縮圖片並上傳至 Cloudinary Unsigned Preset
 * 回傳永久 HTTPS 圖片網址，避免將 Base64 塞爆 Firestore
 */
export async function compressAndUploadToCloudinary(file) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('尚未設定 Cloudinary 環境變數');
  }

  // 1. 前端縮圖壓縮為 Blob（最大邊 1200px，品質 0.78）
  const compressedBlob = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.onload = (event) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('圖片格式無法解析'));
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('圖片壓縮失敗'))),
          'image/jpeg',
          0.78
        );
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

  // 2. 直傳 Cloudinary Upload API（資料夾由 Upload Preset 的 Asset folder 控管）
  const formData = new FormData();
  formData.append('file', compressedBlob, `${Date.now()}.jpg`);
  formData.append('upload_preset', uploadPreset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    throw new Error('上傳圖片至 Cloudinary 失敗');
  }

  const data = await res.json();
  return {
    url: data.secure_url,
    bytes: data.bytes,
  };
}
