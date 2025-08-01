import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchBlogs, fetchUserBlogs } from '../../redux/slices/blogSlice';
import { selectUser } from '../../redux/slices/authSlice';
import BlogCard from '../../components/BlogCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const DashboardScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { blogs, loading, error } = useSelector((state) => state.blog);

  const filters = [
    { id: 'all', label: 'All Posts', icon: 'grid-outline' },
    { id: 'trending', label: 'Trending', icon: 'trending-up-outline' },
    { id: 'recent', label: 'Recent', icon: 'time-outline' },
    { id: 'my-posts', label: 'My Posts', icon: 'person-outline' },
  ];

  useEffect(() => {
    loadBlogs();
  }, [selectedFilter]);

  const loadBlogs = async () => {
    setIsLoading(true);
    try {
      if (selectedFilter === 'my-posts') {
        await dispatch(fetchUserBlogs(user.uid)).unwrap();
      } else {
        await dispatch(fetchBlogs({ filter: selectedFilter })).unwrap();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load blogs');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBlogs();
    setRefreshing(false);
  };

  const handleBlogPress = (blog) => {
    navigation.navigate('BlogDetail', { blogId: blog.id });
  };

  const handleCreateBlog = () => {
    navigation.navigate('Create');
  };

  const filteredBlogs = blogs.filter(blog => {
    if (searchQuery) {
      return blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
             blog.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
             blog.author.displayName.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const renderFilterButton = (filter) => (
    <TouchableOpacity
      key={filter.id}
      onPress={() => setSelectedFilter(filter.id)}
      className={`flex-row items-center px-4 py-2 rounded-full mr-3 ${
        selectedFilter === filter.id
          ? 'bg-blue-500'
          : 'bg-gray-100'
      }`}
    >
      <Ionicons
        name={filter.icon}
        size={16}
        color={selectedFilter === filter.id ? 'white' : '#6b7280'}
      />
      <Text
        className={`ml-2 font-medium ${
          selectedFilter === filter.id
            ? 'text-white'
            : 'text-gray-700'
        }`}
      >
        {filter.label}
      </Text>
    </TouchableOpacity>
  );

  const renderBlogItem = ({ item }) => (
    <BlogCard
      blog={item}
      onPress={() => handleBlogPress(item)}
      showAuthor={selectedFilter !== 'my-posts'}
    />
  );

  const renderEmptyState = () => (
    <EmptyState
      icon="document-text-outline"
      title={selectedFilter === 'my-posts' ? 'No Posts Yet' : 'No Blogs Found'}
      message={
        selectedFilter === 'my-posts'
          ? 'Start writing your first blog post to share your thoughts with the world!'
          : 'Try adjusting your search or filters to find what you\'re looking for.'
      }
      actionText={selectedFilter === 'my-posts' ? 'Create Post' : 'Browse All'}
      onAction={selectedFilter === 'my-posts' ? handleCreateBlog : () => setSelectedFilter('all')}
    />
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-2xl font-bold text-gray-900">
              {selectedFilter === 'my-posts' ? 'My Posts' : 'BlogifyX'}
            </Text>
            <Text className="text-gray-600">
              {selectedFilter === 'my-posts' 
                ? 'Manage your blog posts' 
                : 'Discover amazing stories'
              }
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleCreateBlog}
            className="bg-blue-500 w-10 h-10 rounded-full items-center justify-center"
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 rounded-lg px-4 py-3 mb-4">
          <Ionicons name="search-outline" size={20} color="#6b7280" />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Search blogs, authors, or topics..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#6b7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Buttons */}
        <FlatList
          data={filters}
          renderItem={({ item }) => renderFilterButton(item)}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 16 }}
        />
      </View>

      {/* Blog List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <LoadingSpinner size="large" />
          <Text className="text-gray-600 mt-4">Loading blogs...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredBlogs}
          renderItem={renderBlogItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#3b82f6']}
              tintColor="#3b82f6"
            />
          }
          ListEmptyComponent={renderEmptyState}
          ItemSeparatorComponent={() => <View className="h-4" />}
        />
      )}
    </SafeAreaView>
  );
};

export default DashboardScreen; 