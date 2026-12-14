import { api, ApiPost, getApiErrorMessage, getPostImageUri } from '@/src/lib/api';
import { showSuccessMessage } from '@/src/lib/feedback';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

const HOME_ROUTE = '/(authenticated)/(tabs)/home';

export default function PostDetails() {
  // Read the selected post ID and store detail/loading state.
  const { id } = useLocalSearchParams<{ id: string }>();
  const [post, setPost] = useState<ApiPost | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
    // Request one post and whether the current user may edit or delete it.
    setLoading(true);
    try {
      const { data } = await api.get<{ post: ApiPost; can_manage: boolean }>(`/post/${id}`);
      setPost(data.post);
      setCanManage(data.can_manage);
    } catch (error) {
      Alert.alert('Unable to load post', getApiErrorMessage(error, 'Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void loadPost();
    }, [loadPost])
  );

  const deletePost = async () => {
    // Send a delete request and prevent duplicate actions while it runs.
    setDeleteError(null);
    setDeleting(true);
    try {
      await api.delete(`/post/${id}`);
      showSuccessMessage('Post deleted successfully.', () => router.replace(HOME_ROUTE));
    } catch (error) {
      setDeleteError(getApiErrorMessage(error, 'Unable to delete post. Please try again.'));
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = () => {
    // Expo web does not reliably use React Native Alert.confirmation dialogs.
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Delete this post? This action cannot be undone.')) {
        void deletePost();
      }
      return;
    }

    // Native devices use the standard confirmation alert.
    Alert.alert('Delete post?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void deletePost(),
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!post) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <Text className="text-center text-gray-700">This post could not be found.</Text>
        <Pressable onPress={() => router.back()}>
          <Text className="font-semibold text-blue-600">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white">
      {post.image ? (
        <Image
          source={{ uri: getPostImageUri(post.image) }}
          className="h-80 w-full bg-gray-100"
          resizeMode="cover"
        />
      ) : null}
      <View className="gap-3 p-6">
        <Text className="text-2xl font-bold text-gray-900">{post.title}</Text>
        <Text className="text-base leading-6 text-gray-700">{post.description}</Text>
        {post.user?.name ? (
          <Text className="text-sm text-gray-500">Posted by {post.user.name}</Text>
        ) : null}
        {deleteError ? <Text className="text-sm text-red-600">{deleteError}</Text> : null}

        {canManage ? (
          <View className="mt-4 flex-row gap-3">
            <Pressable
              className="flex-1 items-center rounded-lg bg-blue-600 px-4 py-3"
              onPress={() =>
                router.push({
                  pathname: '/(authenticated)/posts/edit',
                  params: { id: String(post.id) },
                })
              }
            >
              <Text className="font-semibold text-white">Edit post</Text>
            </Pressable>
            <Pressable
              className="flex-1 items-center rounded-lg bg-red-600 px-4 py-3"
              disabled={deleting}
              onPress={confirmDelete}
            >
              {deleting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="font-semibold text-white">Delete post</Text>
              )}
            </Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
