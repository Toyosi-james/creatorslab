/**
 * Extract a representative JPEG frame from a video file for vision analysis.
 */
export function extractVideoFrame(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    const url = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, video.duration / 3 || 0);
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        const maxDim = 1280;
        let { videoWidth: w, videoHeight: h } = video;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d")?.drawImage(video, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (blob) resolve(blob);
            else reject(new Error("Could not extract video frame"));
          },
          "image/jpeg",
          0.85,
        );
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load video for analysis"));
    };

    video.src = url;
  });
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        resolve(result.split(",")[1] ?? "");
      } else {
        reject(new Error("Failed to read file"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function prepareMediaForApi(file, mediaType) {
  if (mediaType === "video") {
    const frameBlob = await extractVideoFrame(file);
    const base64 = await fileToBase64(
      new File([frameBlob], "frame.jpg", { type: "image/jpeg" }),
    );
    return { imageBase64: base64, mimeType: "image/jpeg", fromVideo: true };
  }

  const base64 = await fileToBase64(file);
  return { imageBase64: base64, mimeType: file.type || "image/jpeg", fromVideo: false };
}
