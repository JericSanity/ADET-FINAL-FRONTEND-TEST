import Button from '@/src/components/button';
import Input from '@/src/components/input';
import {
  api,
  appendPostImage,
  getApiErrorMessage,
  SelectedPostImage,
} from '@/src/lib/api';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from 'react-native';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<SelectedPostImage | null>(null);
  const [saving, setSaving] = useState(false);

  const chooseImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) {
        setImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Unable to choose image', getApiErrorMessage(error, 'Please try again.'));
    }
  };

  const createPost = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Check the form', 'Title and description are required.');
      return;
    }

    setSaving(true);
    const form = new FormData();
    form.append('title', title.trim());
    form.append('description', description.trim());
    if (image) {
      appendPostImage(form, image);
    }

    try {
      await api.post('/post', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      router.back();
    } catch (error) {
      Alert.alert('Unable to create post', getApiErrorMessage(error, 'Please try again.'));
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
      {saving ? <ActivityIndicator /> : <Button label="Create post" onPress={createPost} />}
    </View>
  );
}
