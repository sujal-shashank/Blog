import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSelector, useDispatch } from 'react-redux';
import { signOutUser } from '../../services/authService';
import { logout } from '../../redux/slices/authSlice';
import { fetchUserBlogs } from '../../redux/slices/blogSlice';
import { selectUser } from '../../redux/slices/authSlice';
import BlogCard from '../../components/BlogCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const ProfileScreen = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userBlogs, setUserBlogs] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: 'person-outline' },
    { id: 'posts', label: 'My Posts', icon: 'document-text-outline' },
    { id: 'stats', label: 'Stats', icon: 'analytics-outline' },
    { id: 'settings', label: 'Settings', icon: 'settings-outline' },
  ];

  useEffect(() => {
    if (activeTab === 'posts') {
      loadUserBlogs();
    }
  }, [activeTab]);

  const loadUserBlogs = async () => {
    setIsLoading(true);
    try {
      const result = await dispatch(fetchUserBlogs(user.uid)).unwrap();
      setUserBlogs(result);
    } catch (error) {
      Alert.alert('Error', 'Failed to load your posts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  const handleChangeAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant permission to access your photo library.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        // TODO: Upload avatar to Firebase Storage and update user profile
        Alert.alert('Success', 'Avatar updated successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update avatar');
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOutUser();
              dispatch(logout());
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const renderProfileTab = () => (
    <View className="px-4 py-6">
      {/* Avatar Section */}
      <View className="items-center mb-6">
        <View className="relative">
          {user.photoURL ? (
            <Image
              source={{ uri: user.photoURL }}
              className="w-24 h-24 rounded-full"
            />
          ) : (
            <View className="w-24 h-24 bg-blue-500 rounded-full items-center justify-center">
              <Text className="text-white text-2xl font-bold">
                {user.displayName?.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <TouchableOpacity
            onPress={handleChangeAvatar}
            className="absolute bottom-0 right-0 bg-blue-500 w-8 h-8 rounded-full items-center justify-center"
          >
            <Ionicons name="camera" size={16} color="white" />
          </TouchableOpacity>
        </View>
        <Text className="text-xl font-bold text-gray-900 mt-3">
          {user.displayName}
        </Text>
        <Text className="text-gray-600">{user.email}</Text>
        <TouchableOpacity
          onPress={handleEditProfile}
          className="mt-3 px-4 py-2 bg-blue-500 rounded-lg"
        >
          <Text className="text-white font-medium">Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Bio Section */}
      <View className="bg-white rounded-lg p-4 mb-4">
        <Text className="text-gray-700 font-medium mb-2">Bio</Text>
        <Text className="text-gray-600">
          {user.profile?.bio || 'No bio added yet. Tap "Edit Profile" to add one.'}
        </Text>
      </View>

      {/* Subscription Info */}
      <View className="bg-white rounded-lg p-4 mb-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-gray-700 font-medium">Subscription</Text>
            <Text className="text-gray-600 capitalize">
              {user.subscription?.plan || 'free'} plan
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Subscription')}
            className="px-4 py-2 bg-blue-500 rounded-lg"
          >
            <Text className="text-white font-medium">Upgrade</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Preview */}
      <View className="bg-white rounded-lg p-4">
        <Text className="text-gray-700 font-medium mb-3">Quick Stats</Text>
        <View className="flex-row justify-around">
          <View className="items-center">
            <Text className="text-2xl font-bold text-blue-500">
              {user.stats?.totalPosts || 0}
            </Text>
            <Text className="text-gray-600 text-sm">Posts</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-green-500">
              {user.stats?.totalLikes || 0}
            </Text>
            <Text className="text-gray-600 text-sm">Likes</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-purple-500">
              {user.stats?.totalViews || 0}
            </Text>
            <Text className="text-gray-600 text-sm">Views</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderPostsTab = () => (
    <View className="flex-1">
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <LoadingSpinner size="large" />
          <Text className="text-gray-600 mt-4">Loading your posts...</Text>
        </View>
      ) : (
        <FlatList
          data={userBlogs}
          renderItem={({ item }) => (
            <BlogCard
              blog={item}
              onPress={() => navigation.navigate('BlogDetail', { blogId: item.id })}
              showAuthor={false}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-12">
              <Ionicons name="document-text-outline" size={64} color="#9ca3af" />
              <Text className="text-xl font-bold text-gray-900 mt-4">No Posts Yet</Text>
              <Text className="text-gray-600 text-center mt-2">
                Start writing your first blog post to share your thoughts with the world!
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Create')}
                className="mt-4 px-6 py-3 bg-blue-500 rounded-lg"
              >
                <Text className="text-white font-medium">Create Post</Text>
              </TouchableOpacity>
            </View>
          }
          ItemSeparatorComponent={() => <View className="h-4" />}
        />
      )}
    </View>
  );

  const renderStatsTab = () => (
    <View className="px-4 py-6">
      {/* Detailed Stats */}
      <View className="bg-white rounded-lg p-4 mb-4">
        <Text className="text-gray-700 font-medium mb-4">Your Performance</Text>
        <View className="space-y-4">
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Total Posts</Text>
            <Text className="text-gray-900 font-semibold">
              {user.stats?.totalPosts || 0}
            </Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Total Likes</Text>
            <Text className="text-gray-900 font-semibold">
              {user.stats?.totalLikes || 0}
            </Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Total Views</Text>
            <Text className="text-gray-900 font-semibold">
              {user.stats?.totalViews || 0}
            </Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Total Comments</Text>
            <Text className="text-gray-900 font-semibold">
              {user.stats?.totalComments || 0}
            </Text>
          </View>
        </View>
      </View>

      {/* Recent Activity */}
      <View className="bg-white rounded-lg p-4">
        <Text className="text-gray-700 font-medium mb-4">Recent Activity</Text>
        <View className="space-y-3">
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-green-500 rounded-full mr-3" />
            <Text className="text-gray-600 flex-1">Your post "Getting Started with React Native" received 5 new likes</Text>
            <Text className="text-gray-400 text-xs">2h ago</Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
            <Text className="text-gray-600 flex-1">You published "Mobile App Development Tips"</Text>
            <Text className="text-gray-400 text-xs">1d ago</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSettingsTab = () => (
    <View className="px-4 py-6">
      <View className="bg-white rounded-lg">
        <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name="notifications-outline" size={20} color="#6b7280" />
            <Text className="text-gray-700 ml-3">Notifications</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
        
        <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name="shield-outline" size={20} color="#6b7280" />
            <Text className="text-gray-700 ml-3">Privacy</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
        
        <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name="card-outline" size={20} color="#6b7280" />
            <Text className="text-gray-700 ml-3">Billing</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
        
        <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name="help-circle-outline" size={20} color="#6b7280" />
            <Text className="text-gray-700 ml-3">Help & Support</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={handleLogout}
          className="flex-row items-center justify-between p-4"
        >
          <View className="flex-row items-center">
            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
            <Text className="text-red-500 ml-3">Logout</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileTab();
      case 'posts':
        return renderPostsTab();
      case 'stats':
        return renderStatsTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return renderProfileTab();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900">Profile</Text>
      </View>

      {/* Tab Navigation */}
      <View className="bg-white border-b border-gray-200">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              className={`flex-row items-center px-4 py-3 mr-4 ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-500'
                  : ''
              }`}
            >
              <Ionicons
                name={tab.icon}
                size={20}
                color={activeTab === tab.id ? '#3b82f6' : '#6b7280'}
              />
              <Text
                className={`ml-2 font-medium ${
                  activeTab === tab.id
                    ? 'text-blue-500'
                    : 'text-gray-600'
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab Content */}
      <ScrollView className="flex-1">
        {renderTabContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen; 