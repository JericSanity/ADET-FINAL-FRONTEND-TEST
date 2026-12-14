import React, { useCallback, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, ApiPost, getApiErrorMessage, getPostImageUri } from '@/src/lib/api';

const images = {
  myAvatar: require('../../../Image/post2_files/729737878_18054650219766285_7319868791941121770_n.jpg'),
  jeb: require('../../../Image/jeb.jpg'),
  jayr: require('../../../Image/Jayr.jpg'),
  jonathan: require('../../../Image/jonathan.jpg'),
  gabule: require('../../../Image/Gabule.jpg'),
  ireneo: require('../../../Image/ireneo.jpg'),
};

export default function HomeScreen() {
  // Store backend posts and loading status.
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    // Refresh the feed whenever this screen comes into view.
    setLoading(true);
    try {
      const { data } = await api.get<{ posts: ApiPost[] }>('/post');
      setPosts(data.posts);
    } catch (error) {
      Alert.alert('Unable to load posts', getApiErrorMessage(error, 'Please try again.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadPosts();
    }, [loadPosts])
  );

  const openPost = (post: ApiPost) => {
    // Open the details screen while passing the chosen post ID.
    router.push({
      pathname: '/(authenticated)/posts/[id]',
      params: { id: String(post.id) },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.logo}>Instagenggeng</Text>

        <View style={styles.headerIcons}>
          <Pressable onPress={() => router.push('/(authenticated)/posts/create')}>
            <Text style={styles.headerIcon}>＋</Text>
          </Pressable>
          <Text style={styles.headerIcon}>♡</Text>
          <Text style={styles.headerIcon}>➤</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* STORIES */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.stories}
        >
          <View style={styles.story}>
            <View style={styles.addStory}>
              <Image
                source={images.myAvatar}
                style={styles.storyImage}
              />
              <Text style={styles.plus}>+</Text>
            </View>
            <Text style={styles.storyName}>Your story</Text>
          </View>

          <View style={styles.story}>
            <View style={styles.storyBorder}>
              <Image source={images.jeb} style={styles.storyImage} />
            </View>
            <Text style={styles.storyName}>Jeboy</Text>
          </View>

          <View style={styles.story}>
            <View style={styles.storyBorder}>
              <Image source={images.jayr} style={styles.storyImage} />
            </View>
            <Text style={styles.storyName}>roameowww</Text>
          </View>

          <View style={styles.story}>
            <View style={styles.storyBorder}>
              <Image source={images.jonathan} style={styles.storyImage} />
            </View>
            <Text style={styles.storyName}>Jonathan</Text>
          </View>

          <View style={styles.story}>
            <View style={styles.storyBorder}>
              <Image source={images.gabule} style={styles.storyImage} />
            </View>
            <Text style={styles.storyName}>Gabule</Text>
          </View>

          <View style={styles.story}>
            <View style={styles.storyBorder}>
              <Image source={images.ireneo} style={styles.storyImage} />
            </View>
            <Text style={styles.storyName}>ireneo</Text>
          </View>
        </ScrollView>

        <View style={styles.divider} />

        {/* POSTS */}
        {loading ? (
          <ActivityIndicator style={styles.loading} size="large" />
        ) : posts.length === 0 ? (
          <Text style={styles.emptyState}>No posts yet. Create the first one.</Text>
        ) : posts.map((post) => (
          <View key={post.id}>
            <View style={styles.post}>
              <View style={styles.postHeader}>
                <Image source={images.myAvatar} style={styles.avatar} />
                <View style={styles.userInfo}>
                  <Text style={styles.username}>{post.user?.name || 'Student'}</Text>
                  <Text style={styles.location}>Student post</Text>
                </View>
                <Pressable onPress={() => openPost(post)}>
                  <Text style={styles.more}>•••</Text>
                </Pressable>
              </View>

              <Pressable onPress={() => openPost(post)}>
                {post.image ? (
                  <Image source={{ uri: getPostImageUri(post.image) }} style={styles.postImage} />
                ) : (
                  <View style={[styles.postImage, styles.imagePlaceholder]} />
                )}
              </Pressable>

              <View style={styles.postActions}>
                <View style={styles.leftActions}>
                  <Text style={styles.actionIcon}>♡</Text>
                  <Text style={styles.actionIcon}>♧</Text>
                  <Text style={styles.actionIcon}>➤</Text>
                </View>
                <Text style={styles.actionIcon}>♧</Text>
              </View>

              <View style={styles.captionContainer}>
                <Text style={styles.caption}>
                  <Text style={styles.username}>{post.title} </Text>
                  {post.description}
                </Text>
                {post.created_at ? (
                  <Text style={styles.time}>{new Date(post.created_at).toLocaleDateString()}</Text>
                ) : null}
              </View>
            </View>
            <View style={styles.divider} />
          </View>
        ))}

      </ScrollView>

      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  header: {
    height: 55,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
  },

  logo: {
    fontSize: 29,
    fontWeight: 'bold',
    letterSpacing: -1.5,
    color: '#111',
    fontStyle: 'italic',
  },

  headerIcons: {
    flexDirection: 'row',
    gap: 22,
  },

  headerIcon: {
    fontSize: 30,
    color: '#111',
  },

  stories: {
    paddingVertical: 14,
    paddingLeft: 10,
  },

  story: {
    alignItems: 'center',
    marginRight: 15,
    width: 68,
  },

  storyBorder: {
    width: 64,
    height: 64,
    borderRadius: 35,
    padding: 3,
    borderWidth: 2,
    borderColor: '#e1306c',
  },

  addStory: {
    width: 64,
    height: 64,
    borderRadius: 35,
    position: 'relative',
  },

  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },

  plus: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0095f6',
    color: '#fff',
    width: 21,
    height: 21,
    textAlign: 'center',
    textAlignVertical: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },

  storyName: {
    marginTop: 5,
    fontSize: 11,
    color: '#222',
  },

  divider: {
    height: 0.5,
    backgroundColor: '#ddd',
  },

  loading: {
    marginTop: 40,
  },

  emptyState: {
    color: '#777',
    padding: 24,
    textAlign: 'center',
  },

  post: {
    marginBottom: 8,
  },

  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 20,
  },

  userInfo: {
    marginLeft: 10,
    flex: 1,
  },

  username: {
    fontWeight: 'bold',
    fontSize: 13,
    color: '#111',
  },

  location: {
    fontSize: 11,
    color: '#555',
    marginTop: 2,
  },

  more: {
    fontSize: 19,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#111',
  },

  postImage: {
    width: '100%',
    height: undefined,
    aspectRatio: 1,
    backgroundColor: '#eee',
  },

  imagePlaceholder: {
    backgroundColor: '#eee',
  },

  postActions: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  leftActions: {
    flexDirection: 'row',
    gap: 17,
  },

  actionIcon: {
    fontSize: 27,
    color: '#111',
  },

  captionContainer: {
    paddingHorizontal: 13,
    paddingBottom: 13,
  },

  likes: {
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 5,
    color: '#111',
  },

  caption: {
    fontSize: 13,
    lineHeight: 19,
    color: '#111',
  },

  comments: {
    color: '#888',
    fontSize: 13,
    marginTop: 5,
  },

  time: {
    color: '#999',
    fontSize: 9,
    marginTop: 8,
  },

  postAdmin: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 10,
  },

  adminButton: {
    color: '#0095f6',
    fontWeight: 'bold',
    fontSize: 13,
  },

  deleteButton: {
    color: '#ed4956',
    fontWeight: 'bold',
    fontSize: 13,
  },

  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'flex-end',
    paddingTop: 110,
    paddingRight: 16,
  },

  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: '#ddd',
    paddingVertical: 4,
    minWidth: 90,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },

  editBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },

  editCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },

  editTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 12,
  },

  editLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 8,
  },

  imagePicker: {
    marginBottom: 12,
    maxHeight: 90,
  },

  pickerImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  pickerImageSelected: {
    borderColor: '#0095f6',
  },

  editInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111',
    marginBottom: 10,
  },

  deleteConfirmText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 16,
  },

  editButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 24,
    marginTop: 4,
  },

  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111',
  },

  menuDelete: {
    color: '#ed4956',
  },

  bottomNav: {
    height: 53,
    borderTopWidth: 0.5,
    borderTopColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    paddingBottom: Platform.OS === 'android' ? 3 : 0,
  },

  navIcon: {
    fontSize: 29,
    color: '#111',
  },

  navAvatar: {
    width: 26,
    height: 26,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#111',
  },
});
