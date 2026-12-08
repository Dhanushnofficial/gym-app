/**
 * Cloudinary Integration Service for GymPro
 * Supports unsigned uploads, folder organization, transformations, and fallback local data URIs.
 */

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "gympro-cloud";
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "gympro_unsigned";

export const FOLDERS = {
  PROFILE: (userId) => `gymapp/profiles/${userId}`,
  EQUIPMENT: (equipmentId) => `gymapp/equipment/${equipmentId}`,
  WORKOUT: (userId, logId) => `gymapp/workouts/${userId}/${logId}`,
  PAYMENT: (paymentId) => `gymapp/payments/${paymentId}`,
};

export const TRANSFORMATION_PRESETS = {
  profile: "c_thumb,g_face,w_200,h_200,q_auto,f_auto",
  equipment: "c_fill,w_800,h_600,q_auto,f_auto",
  workout: "c_limit,w_1080,h_1080,q_auto,f_auto",
  receipt: "c_fit,w_1200,q_auto,f_auto",
};

/**
 * Transforms an existing Cloudinary URL with specified preset
 */
export function getTransformedUrl(originalUrl, presetName = "profile") {
  if (!originalUrl) return "";
  if (!originalUrl.includes("cloudinary.com")) return originalUrl;

  const transformation = TRANSFORMATION_PRESETS[presetName] || TRANSFORMATION_PRESETS.profile;
  return originalUrl.replace("/upload/", `/upload/${transformation}/`);
}

/**
 * Uploads a file to Cloudinary with folder organization
 * @param {File|Blob} file
 * @param {string} folder
 * @param {string} [presetName='profile']
 * @returns {Promise<string>} Secure URL
 */
export async function uploadToCloudinary(file, folder, presetName = "profile") {
  // If no cloud name set or in demo test mode, convert to local Data URL for instant preview
  if (!import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME === "gympro-cloud") {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", folder);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Cloudinary upload failed: ${res.statusText}`);
    }

    const data = await res.json();
    return getTransformedUrl(data.secure_url, presetName);
  } catch (error) {
    console.warn("Cloudinary upload failed, falling back to local data URL:", error);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }
}
