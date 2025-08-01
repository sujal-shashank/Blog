import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Share,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchBlogById, likeBlog, unlikeBlog } from '../../redux/slices/blogSlice';
import { addComment, fetchComments } from '../../redux/slices/commentSlice';
import { selectUser } from '../../redux/slices/authSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import CommentBox from '../../components/CommentBox';

const BlogDetailScreen = ({ navigation, route }) => {
  const { blogId } = route.params;
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiking, setIsLiking] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  useEffect(() => {
    loadBlogDetails();
  }, [blogId]);

  const loadBlogDetails = async () => {
    setIsLoading(true);
    try {
      const blogData = await dispatch(fetchBlogById(blogId)).unwrap();
      setBlog(blogData);
      
      // Load comments
      const commentsData = await dispatch(fetchComments(blogId)).unwrap();
      setComments(commentsData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load blog details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to like posts');
      return;
    }

    setIsLiking(true);
    try {
      if (blog.isLiked) {
        await dispatch(unlikeBlog({ blogId, userId: user.uid })).unwrap();
        setBlog(prev => ({
          ...prev,
          isLiked: false,
          likesCount: prev.likesCount - 1,
        }));
      } else {
        await dispatch(likeBlog({ blogId, userId: user.uid })).unwrap();
        setBlog(prev => ({
          ...prev,
          isLiked: true,
          likesCount: prev.likesCount + 1,
        }));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update like');
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this blog post: ${blog.title}\n\nRead more on BlogifyX!`,
        title: blog.title,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share post');
    }
  };

  const handleComment = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to comment');
      return;
    }

    if (!newComment.trim()) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    setIsSubmittingComment(true);
    try {
      const commentData = {
        blogId,
        content: newComment.trim(),
        authorId: user.uid,
        author: {
          uid: user.uid,
          displayName: user.displayName,
          avatar: user.photoURL,
        },
      };

      const newCommentData = await dispatch(addComment(commentData)).unwrap();
      setComments(prev => [newCommentData, ...prev]);
      setNewComment('');
      
      // Update blog comment count
      setBlog(prev => ({
        ...prev,
        commentsCount: prev.commentsCount + 1,
      }));
    } catch (error) {
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatReadTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(' ').length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);
    return `${readTime} min read`;
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center">
          <LoadingSpinner size="large" />
          <Text className="text-gray-600 mt-4">Loading blog post...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!blog) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center">
          <Ionicons name="document-text-outline" size={64} color="#9ca3af" />
          <Text className="text-xl font-bold text-gray-900 mt-4">Blog Not Found</Text>
          <Text className="text-gray-600 text-center mt-2">
            The blog post you're looking for doesn't exist or has been removed.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="mt-4 px-6 py-3 bg-blue-500 rounded-lg"
          >
            <Text className="text-white font-medium">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1">
          {/* Cover Image */}
          {blog.coverImage && (
            <Image
              source={{ uri: blog.coverImage }}
              className="w-full h-64"
              resizeMode="cover"
            />
          )}

          {/* Content */}
          <View className="px-4 py-6">
            {/* Title */}
            <Text className="text-3xl font-bold text-gray-900 mb-4 leading-9">
              {blog.title}
            </Text>

            {/* Author Info */}
            <View className="flex-row items-center mb-6">
              {blog.author?.avatar ? (
                <Image
                  source={{ uri: blog.author.avatar }}
                  className="w-12 h-12 rounded-full mr-3"
                />
              ) : (
                <View className="w-12 h-12 bg-blue-500 rounded-full items-center justify-center mr-3">
                  <Text className="text-white font-semibold text-lg">
                    {blog.author?.displayName?.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold">
                  {blog.author?.displayName}
                </Text>
                <Text className="text-gray-600 text-sm">
                  {formatDate(blog.createdAt)} • {formatReadTime(blog.content)}
                </Text>
              </View>
            </View>

            {/* Category */}
            {blog.category && (
              <View className="bg-blue-100 px-3 py-1 rounded-full self-start mb-6">
                <Text className="text-blue-700 font-medium">{blog.category}</Text>
              </View>
            )}

            {/* Blog Content */}
            <Text className="text-gray-800 text-lg leading-7 mb-8">
              {blog.content}
            </Text>

            {/* Engagement Section */}
            <View className="flex-row items-center justify-between py-4 border-t border-gray-200">
              <View className="flex-row items-center space-x-6">
                {/* Like Button */}
                <TouchableOpacity
                  onPress={handleLike}
                  disabled={isLiking}
                  className="flex-row items-center"
                >
                  <Ionicons
                    name={blog.isLiked ? 'heart' : 'heart-outline'}
                    size={24}
                    color={blog.isLiked ? '#ef4444' : '#6b7280'}
                  />
                  <Text className="text-gray-700 ml-2 font-medium">
                    {blog.likesCount || 0}
                  </Text>
                </TouchableOpacity>

                {/* Comment Count */}
                <View className="flex-row items-center">
                  <Ionicons name="chatbubble-outline" size={24} color="#6b7280" />
                  <Text className="text-gray-700 ml-2 font-medium">
                    {blog.commentsCount || 0}
                  </Text>
                </View>

                {/* View Count */}
                <View className="flex-row items-center">
                  <Ionicons name="eye-outline" size={24} color="#6b7280" />
                  <Text className="text-gray-700 ml-2 font-medium">
                    {blog.viewsCount || 0}
                  </Text>
                </View>
              </View>

              {/* Share Button */}
              <TouchableOpacity onPress={handleShare}>
                <Ionicons name="share-outline" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Comments Section */}
            <View className="mt-6">
              <Text className="text-xl font-bold text-gray-900 mb-4">
                Comments ({comments.length})
              </Text>

              {/* Add Comment */}
              <View className="flex-row items-center mb-4">
                <TextInput
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-3 mr-3"
                  placeholder="Add a comment..."
                  placeholderTextColor="#9ca3af"
                  value={newComment}
                  onChangeText={setNewComment}
                  multiline
                />
                <TouchableOpacity
                  onPress={handleComment}
                  disabled={isSubmittingComment || !newComment.trim()}
                  className={`px-4 py-3 rounded-lg ${
                    isSubmittingComment || !newComment.trim()
                      ? 'bg-gray-300'
                      : 'bg-blue-500'
                  }`}
                >
                  {isSubmittingComment ? (
                    <LoadingSpinner size="small" color="white" />
                  ) : (
                    <Ionicons name="send" size={20} color="white" />
                  )}
                </TouchableOpacity>
              </View>

              {/* Comments List */}
              {comments.length > 0 ? (
                <FlatList
                  data={comments}
                  renderItem={({ item }) => (
                    <CommentBox comment={item} />
                  )}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  ItemSeparatorComponent={() => <View className="h-4" />}
                />
              ) : (
                <View className="items-center py-8">
                  <Ionicons name="chatbubble-outline" size={48} color="#9ca3af" />
                  <Text className="text-gray-600 mt-2">No comments yet</Text>
                  <Text className="text-gray-500 text-sm">Be the first to comment!</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default BlogDetailScreen; 