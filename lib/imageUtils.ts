/**
 * Image processing and compression utility.
 * Compresses large images from smartphones and digital cameras (3MB - 15MB)
 * down to crisp, lightweight web-ready profile pictures (~20KB - 40KB).
 * This completely prevents browser LocalStorage QuotaExceeded errors.
 */

export interface CompressionResult {
  dataUrl: string;
  originalSizeKB: number;
  compressedSizeKB: number;
  fileName: string;
  width: number;
  height: number;
}

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0 (default 0.82)
}

/**
 * Format bytes / KB to human-readable string
 */
export function formatKB(kb: number): string {
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Compresses an image file from user's device using HTML5 Canvas.
 */
export function compressImage(
  file: File,
  options: CompressOptions = {}
): Promise<CompressionResult> {
  const { maxWidth = 480, maxHeight = 580, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন।'));
      return;
    }

    const originalSizeKB = file.size / 1024;
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('ফাইল পড়তে সমস্যা হয়েছে। অনুগ্রহ করে অন্য ছবি চেষ্টা করুন।'));
    };

    reader.onload = (event) => {
      const img = new Image();

      img.onerror = () => {
        reject(new Error('ছবির ফরম্যাট লোড করা যায়নি।'));
      };

      img.onload = () => {
        try {
          let { width, height } = img;

          // Calculate aspect ratio scaling
          if (width > maxWidth || height > maxHeight) {
            const widthRatio = maxWidth / width;
            const heightRatio = maxHeight / height;
            const scale = Math.min(widthRatio, heightRatio);

            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }

          // Create canvas
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context তৈরি করা যায়নি।'));
            return;
          }

          // High quality smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Fill white background in case of transparent PNGs converted to JPEG
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);

          // Draw scaled image
          ctx.drawImage(img, 0, 0, width, height);

          // Export as JPEG
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          // Calculate approx size of data URL in KB
          const stringLength = dataUrl.length - 'data:image/jpeg;base64,'.length;
          const sizeInBytes = 4 * Math.ceil(stringLength / 3) * 0.5624896334383437;
          const compressedSizeKB = sizeInBytes / 1024;

          resolve({
            dataUrl,
            originalSizeKB: Math.round(originalSizeKB),
            compressedSizeKB: Math.round(compressedSizeKB),
            fileName: file.name,
            width,
            height,
          });
        } catch (err: any) {
          reject(new Error(err?.message || 'ছবি অপ্টিমাইজ করতে ব্যর্থ হয়েছে।'));
        }
      };

      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
}
