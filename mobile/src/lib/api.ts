import AsyncStorage from '@react-native-async-storage/async-storage';
import { create, isAxiosError } from 'axios';

const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
const apiUrl = configuredUrl
  ? `${configuredUrl.replace(/\/api$/i, '')}/api`
  : undefined;

export const api = create({
  baseURL: apiUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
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

export function appendPostImage(form: FormData, image: SelectedPostImage) {
  form.append(
    'image',
    {
      uri: image.uri,
      name: image.fileName || 'post.jpg',
      type: image.mimeType || 'image/jpeg',
    } as unknown as Blob
  );
}

export function getPostImageUri(image: string | null) {
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image)) return image;

  const serverUrl = configuredUrl?.replace(/\/api$/i, '');
  if (!serverUrl) return undefined;

  const imagePath = image.replace(/^\/+/, '').replace(/^storage\//, '');
  return `${serverUrl}/storage/${imagePath}`;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) return fallback;

  const response = error.response?.data as
    | { message?: string; errors?: Record<string, string[]> }
    | undefined;
  const validationMessages = response?.errors
    ? Object.values(response.errors).flat()
    : [];

  return validationMessages.join('\n') || response?.message || fallback;
}
