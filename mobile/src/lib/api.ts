import AsyncStorage from '@react-native-async-storage/async-storage';
import { create, isAxiosError } from 'axios';
import { Platform } from 'react-native';

// Read the server address from Expo environment settings.
const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
// Convert the server address into the Laravel /api base URL.
const apiUrl = configuredUrl
  ? `${configuredUrl.replace(/\/api$/i, '')}/api`
  : undefined;

export const api = create({
  // All app API requests start from this address.
  baseURL: apiUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  // Read the saved login token before every request.
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    // Attach the token so Laravel can recognize the logged-in user.
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type ApiPost = {
  id: string | number;
  title: string;
  description: string;
  image: string | null;
  created_at?: string;
  user?: {
    id: string | number;
    name: string;
  };
};

export type SelectedPostImage = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export async function appendPostImage(form: FormData, image: SelectedPostImage) {
  const fileName = image.fileName || 'post.jpg';
  const mimeType = image.mimeType || 'image/jpeg';

  if (Platform.OS === 'web') {
    // Expo web returns a blob URL, so convert it into a real browser Blob.
    const response = await fetch(image.uri);
    const blob = await response.blob();
    form.append('image', blob, fileName);
    return;
  }

  // React Native mobile uploads use the URI object format.
  form.append(
    'image',
    {
      uri: image.uri,
      name: fileName,
      type: mimeType,
    } as unknown as Blob,
  );
}

export function getPostImageUri(image: string | null) {
  // Return no image when the post has not uploaded one.
  if (!image) return undefined;
  // Keep already-complete web image addresses unchanged.
  if (/^https?:\/\//i.test(image)) return image;

  const serverUrl = configuredUrl?.replace(/\/api$/i, '');
  if (!serverUrl) return undefined;

  const imagePath = image.replace(/^\/+/, '').replace(/^storage\//, '');
  // Build the public storage URL used by the backend.
  return `${serverUrl}/storage/${imagePath}`;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  // Use the fallback message for non-Axios errors.
  if (!isAxiosError(error)) return fallback;

  const response = error.response?.data as
    | { message?: string; errors?: Record<string, string[]> }
    | undefined;
  const validationMessages = response?.errors
    ? Object.values(response.errors).flat()
    : [];

  // Prefer validation details, then the backend message, then a fallback.
  return validationMessages.join('\n') || response?.message || fallback;
}
