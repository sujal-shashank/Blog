import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSelector, useDispatch } from 'react-redux';
import { createBlog, updateBlog } from '../../redux/slices/blogSlice';
import { selectUser } from '../../redux/slices/authSlice';
import LoadingSpinner from '../../components/LoadingSpinner';

const CreateBlogScreen = ({ navigation, route }) => {
  const editBlog = route.params?.blog;
  const [formData, setFormData] = useState({
    title: editBlog?.title || '',
    content: editBlog?.content || '',
    category: editBlog?.category || '',
    coverImage: editBlog?.coverImage || null,
    isPremium: editBlog?.isPremium || false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const categories = [
    'Technology',
    'Travel',
    'Food',
    'Health',
    'Business',
    'Lifestyle',
    'Education',
    'Entertainment',
    'Sports',
    'Science',
    'Politics',
    'Other',
  ];

  useEffect(() => {
    if (editBlog) {
      navigation.setOptions({
        title: 'Edit Post',
      });
    }
  }, [editBlog, navigation]);

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant permission to access your photo library.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateFormData('coverImage', result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant permission to access your camera.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateFormData('coverImage', result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const showImagePicker = () => {
    Alert.alert(
      'Add Cover Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Photo Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Please enter a title for your blog post');
      return false;
    }

    if (!formData.content.trim()) {
      Alert.alert('Error', 'Please enter content for your blog post');
      return false;
    }

    if (formData.content.length < 50) {
      Alert.alert('Error', 'Blog content must be at least 50 characters long');
      return false;
    }

    return true;
  };

  const handleSaveDraft = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const blogData = {
        ...formData,
        status: 'draft',
        authorId: user.uid,
        author: {
          uid: user.uid,
          displayName: user.displayName,
          avatar: user.photoURL,
        },
      };

      if (editBlog) {
        await dispatch(updateBlog({ id: editBlog.id, ...blogData })).unwrap();
        Alert.alert('Success', 'Draft saved successfully');
      } else {
        await dispatch(createBlog(blogData)).unwrap();
        Alert.alert('Success', 'Draft saved successfully');
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save draft');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!validateForm()) return;

    setIsPublishing(true);
    try {
      const blogData = {
        ...formData,
        status: 'published',
        publishedAt: new Date().toISOString(),
        authorId: user.uid,
        author: {
          uid: user.uid,
          displayName: user.displayName,
          avatar: user.photoURL,
        },
      };

      if (editBlog) {
        await dispatch(updateBlog({ id: editBlog.id, ...blogData })).unwrap();
        Alert.alert('Success', 'Blog post updated successfully');
      } else {
        await dispatch(createBlog(blogData)).unwrap();
        Alert.alert('Success', 'Blog post published successfully');
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to publish blog post');
    } finally {
      setIsPublishing(false);
    }
  };

  const wordCount = formData.content.split(' ').filter(word => word.length > 0).length;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">
            {editBlog ? 'Edit Post' : 'Create Post'}
          </Text>
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={handleSaveDraft}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg bg-gray-100"
            >
              <Text className="text-gray-700 font-medium">Draft</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePublish}
              disabled={isPublishing}
              className="px-4 py-2 rounded-lg bg-blue-500"
            >
              {isPublishing ? (
                <LoadingSpinner size="small" color="white" />
              ) : (
                <Text className="text-white font-medium">Publish</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="flex-1 px-4 py-4">
          {/* Cover Image */}
          <View className="mb-6">
            <Text className="text-gray-700 font-medium mb-2">Cover Image</Text>
            {formData.coverImage ? (
              <View className="relative">
                <Image
                  source={{ uri: formData.coverImage }}
                  className="w-full h-48 rounded-lg"
                  resizeMode="cover"
                />
                <TouchableOpacity
                  onPress={() => updateFormData('coverImage', null)}
                  className="absolute top-2 right-2 bg-red-500 w-6 h-6 rounded-full items-center justify-center"
                >
                  <Ionicons name="close" size={14} color="white" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={showImagePicker}
                className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg items-center justify-center"
              >
                <Ionicons name="camera-outline" size={32} color="#9ca3af" />
                <Text className="text-gray-500 mt-2">Add Cover Image</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Title Input */}
          <View className="mb-6">
            <Text className="text-gray-700 font-medium mb-2">Title</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900 text-lg font-medium"
              placeholder="Enter your blog title..."
              placeholderTextColor="#9ca3af"
              value={formData.title}
              onChangeText={(value) => updateFormData('title', value)}
              multiline
            />
          </View>

          {/* Category Selection */}
          <View className="mb-6">
            <Text className="text-gray-700 font-medium mb-2">Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row"
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  onPress={() => updateFormData('category', category)}
                  className={`px-4 py-2 rounded-full mr-3 ${
                    formData.category === category
                      ? 'bg-blue-500'
                      : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`font-medium ${
                      formData.category === category
                        ? 'text-white'
                        : 'text-gray-700'
                    }`}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Content Input */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-gray-700 font-medium">Content</Text>
              <Text className="text-gray-500 text-sm">{wordCount} words</Text>
            </View>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900 leading-6"
              placeholder="Write your blog content here..."
              placeholderTextColor="#9ca3af"
              value={formData.content}
              onChangeText={(value) => updateFormData('content', value)}
              multiline
              textAlignVertical="top"
              style={{ height: 200 }}
            />
          </View>

          {/* Premium Toggle */}
          <View className="mb-6">
            <TouchableOpacity
              onPress={() => updateFormData('isPremium', !formData.isPremium)}
              className="flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <Ionicons name="star" size={20} color="#f59e0b" />
                <Text className="text-gray-700 font-medium ml-2">Premium Post</Text>
              </View>
              <View className={`w-12 h-6 rounded-full ${
                formData.isPremium ? 'bg-blue-500' : 'bg-gray-300'
              }`}>
                <View className={`w-5 h-5 bg-white rounded-full mt-0.5 ml-0.5 ${
                  formData.isPremium ? 'ml-6' : 'ml-0.5'
                }`} />
              </View>
            </TouchableOpacity>
            <Text className="text-gray-500 text-sm mt-1">
              Premium posts get featured placement and reach more readers
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateBlogScreen; 