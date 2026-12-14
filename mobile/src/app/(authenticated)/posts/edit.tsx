import Button from '@/src/components/button';
import Input from '@/src/components/input';
import {
  api,
  ApiPost,
  appendPostImage,
  getApiErrorMessage,
  getPostImageUri,
  SelectedPostImage,
} from '@/src/lib/api';
import { showSuccessMessage } from '@/src/lib/feedback';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from 'react-native';

const HOME_ROUTE = '/(authenticated)/(tabs)/home';

export default function EditPost() {
  // Read the post ID from the route URL.
  const { id } = useLocalSearchParams<{ id: string }>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedPostImage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
    // Get the existing post and place its values into the edit form.
    setLoading(true);
    setLoadError(null);
    try {
      const { data } = await api.get<{ post: ApiPost }>(`/post/${id}`);
      setTitle(data.post.title);
      setDescription(data.post.description);
      setExistingImage(data.post.image);
      setSelectedImage(null);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void loadPost();
    }, [loadPost])
  );

  const chooseImage = async () => {
    // Choose a replacement image while keeping the old image as a fallback.
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) {
        setSelectedImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Unable to choose image', getApiErrorMessage(error, 'Please try again.'));
    }
  };

  const updatePost = async () => {
    // Prevent saving an incomplete post.
    if (!title.trim() || !description.trim()) {
      setFormError('Title and description are required.');
      return;
    }

    setFormError(null);
    setSaving(true);
    const form = new FormData();
    // Laravel receives this as a PUT request through method override.
    form.append('_method', 'PUT');
    form.append('title', title.trim());
    form.append('description', description.trim());

    try {
      if (selectedImage) {
        await appendPostImage(form, selectedImage);
      }
      await api.post(`/post/${id}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // Show success, then return home after the message is dismissed.
      showSuccessMessage('Post updated successfully.', () => router.replace(HOME_ROUTE));
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to update post. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (loadError) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <Text className="text-center text-red-600">{loadError}</Text>
        <Pressable onPress={() => void loadPost()}>
          <Text className="font-semibold text-blue-600">Try again</Text>
        </Pressable>
      </View>
    );
  }

  const imageUri = selectedImage?.uri ?? getPostImageUri(existingImage);

  return (
    <View className="flex-1 gap-4 p-6">
      <Input label="Title" value={title} onChangeText={setTitle} placeholder="Post title" />
      <Input
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Write a description"
        multiline
        textAlignVertical="top"
        className="h-28 py-3"
      />
      {imageUri ? (
        <Image source={{ uri: imageUri }} className="h-48 w-full rounded-lg bg-gray-100" resizeMode="cover" />
      ) : (
        <Text className="text-sm text-gray-500">No image selected. You can keep it empty.</Text>
      )}
      <Pressable onPress={() => void chooseImage()}>
        <Text className="font-semibold text-blue-600">
          {imageUri ? 'Change image' : 'Choose image'}
        </Text>
      </Pressable>
      {formError ? <Text className="text-sm text-red-600">{formError}</Text> : null}
      {saving ? (
        <ActivityIndicator />
      ) : (
        <Button label="Save changes" onPress={updatePost} />
      )}
    </View>
  );
}
