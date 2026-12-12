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
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from 'react-native';

export default function EditPost() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedPostImage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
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
    if (!title.trim() || !description.trim()) {
      Alert.alert('Check the form', 'Title and description are required.');
      return;
    }

    setSaving(true);
    const form = new FormData();
    form.append('_method', 'PUT');
    form.append('title', title.trim());
    form.append('description', description.trim());
    if (selectedImage) {
      appendPostImage(form, selectedImage);
    }

    try {
      await api.post(`/post/${id}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Post updated', 'Your changes were saved.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Unable to update post', getApiErrorMessage(error, 'Please try again.'));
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
      {saving ? (
        <ActivityIndicator />
      ) : (
        <Button label="Save changes" onPress={updatePost} />
      )}
    </View>
  );
}
