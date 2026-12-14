import Button from '@/src/components/button';
import Input from '@/src/components/input';
import {
  api,
  appendPostImage,
  getApiErrorMessage,
  SelectedPostImage,
} from '@/src/lib/api';
import { showSuccessMessage } from '@/src/lib/feedback';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from 'react-native';

const HOME_ROUTE = '/(authenticated)/(tabs)/home';

export default function CreatePost() {
  // Track all fields and saving status for this form.
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<SelectedPostImage | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const chooseImage = async () => {
    try {
      // Open the phone's image library and let the user select one image.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) {
        // Keep the selected image details for upload.
        setImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Unable to choose image', getApiErrorMessage(error, 'Please try again.'));
    }
  };

  const createPost = async () => {
    // Title and description are required.
    if (!title.trim() || !description.trim()) {
      setFormError('Title and description are required.');
      return;
    }

    setFormError(null);
    setSaving(true);
    const form = new FormData();
    // Add text fields and optional image to a multipart request.
    form.append('title', title.trim());
    form.append('description', description.trim());

    try {
      if (image) {
        await appendPostImage(form, image);
      }
      // Upload the post to Laravel and return to the previous screen.
      await api.post('/post', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showSuccessMessage('Post created successfully.', () => router.replace(HOME_ROUTE));
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to create post. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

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
      {image ? (
        <Image source={{ uri: image.uri }} className="h-48 w-full rounded-lg bg-gray-100" resizeMode="cover" />
      ) : null}
      <Pressable onPress={() => void chooseImage()}>
        <Text className="font-semibold text-blue-600">
          {image ? 'Change image' : 'Choose image (optional)'}
        </Text>
      </Pressable>
      {formError ? <Text className="text-sm text-red-600">{formError}</Text> : null}
      {saving ? <ActivityIndicator /> : <Button label="Create post" onPress={createPost} />}
    </View>
  );
}
