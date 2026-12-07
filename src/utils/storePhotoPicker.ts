import * as DocumentPicker from "expo-document-picker";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

export type StorePhotoSource = "kamera" | "galeri" | "file_manager";

export interface PickedStorePhoto {
  dataUri: string;
  source: StorePhotoSource;
  fileName: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
}

const MAX_PHOTO_WIDTH = 720;
const JPEG_QUALITY = 0.68;

function estimateBase64Bytes(base64: string): number {
  return Math.round((base64.length * 3) / 4);
}

/**
 * Converts a local image URI (or fallback base64) into a compact JPEG data URI
 * so it renders cleanly across Android, iOS, and Web and persists in Supabase.
 */
export async function compressImageToDataUri(
  uri: string,
  fallbackBase64?: string | null,
  fallbackMimeType?: string,
): Promise<{
  dataUri: string;
  width?: number;
  height?: number;
  sizeBytes: number;
}> {
  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: MAX_PHOTO_WIDTH } }],
      {
        compress: JPEG_QUALITY,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    if (manipulated.base64) {
      return {
        dataUri: `data:image/jpeg;base64,${manipulated.base64}`,
        width: manipulated.width,
        height: manipulated.height,
        sizeBytes: estimateBase64Bytes(manipulated.base64),
      };
    }
  } catch {
    // Fallback below if manipulator cannot process the URI directly
  }

  if (fallbackBase64) {
    const cleanBase64 = fallbackBase64.replace(
      /^data:image\/[a-zA-Z0-9.+-]+;base64,/,
      "",
    );
    const mime = fallbackMimeType || "image/jpeg";
    return {
      dataUri: `data:${mime};base64,${cleanBase64}`,
      sizeBytes: estimateBase64Bytes(cleanBase64),
    };
  }

  if (uri.startsWith("data:image/")) {
    const base64Part = uri.split(",")[1] || "";
    return {
      dataUri: uri,
      sizeBytes: estimateBase64Bytes(base64Part),
    };
  }

  throw new Error(
    "Gagal memproses file gambar. Silakan pilih foto berformat JPG atau PNG.",
  );
}

/**
 * Picks a store photo from the device's photo gallery using expo-image-picker.
 */
export async function pickStorePhotoFromGallery(): Promise<PickedStorePhoto | null> {
  if (Platform.OS !== "web") {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      throw new Error(
        "Izin akses galeri ditolak. Aktifkan izin Galeri/Foto di pengaturan perangkat Anda.",
      );
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.75,
    base64: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  const processed = await compressImageToDataUri(
    asset.uri,
    asset.base64,
    asset.mimeType || "image/jpeg",
  );

  return {
    dataUri: processed.dataUri,
    source: "galeri",
    fileName: asset.fileName || `galeri-${Date.now()}.jpg`,
    width: processed.width ?? asset.width ?? undefined,
    height: processed.height ?? asset.height ?? undefined,
    sizeBytes: processed.sizeBytes,
  };
}

/**
 * Picks an image file from the device's file manager using expo-document-picker.
 */
export async function pickStorePhotoFromFileManager(): Promise<PickedStorePhoto | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["image/*"],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  const processed = await compressImageToDataUri(
    asset.uri,
    null,
    asset.mimeType || "image/jpeg",
  );

  return {
    dataUri: processed.dataUri,
    source: "file_manager",
    fileName: asset.name || `berkas-${Date.now()}.jpg`,
    width: processed.width,
    height: processed.height,
    sizeBytes: processed.sizeBytes,
  };
}

export function formatPhotoSizeKB(sizeBytes?: number): string {
  if (!sizeBytes || sizeBytes <= 0) return "";
  const kb = Math.max(1, Math.round(sizeBytes / 1024));
  return `${kb} KB`;
}
