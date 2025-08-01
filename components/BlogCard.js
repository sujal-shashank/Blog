import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const BlogCard = ({ blog, onPress, showAuthor = true }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays < 7) return `${diffDays - 1} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const formatReadTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(' ').length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);
    return `${readTime} min read`;
  };

  const truncateText = (text, maxLength = 120) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
      activeOpacity={0.8}
    >
      {/* Cover Image */}
      {blog.coverImage && (
        <Image
          source={{ uri: blog.coverImage }}
          className="w-full h-48"
          resizeMode="cover"
        />
      )}

      {/* Content */}
      <View className="p-4">
        {/* Title */}
        <Text className="text-xl font-bold text-gray-900 mb-2 leading-6">
          {blog.title}
        </Text>

        {/* Excerpt */}
        <Text className="text-gray-600 text-sm leading-5 mb-3">
          {truncateText(blog.content)}
        </Text>

        {/* Author Info */}
        {showAuthor && blog.author && (
          <View className="flex-row items-center mb-3">
            {blog.author.avatar ? (
              <Image
                source={{ uri: blog.author.avatar }}
                className="w-8 h-8 rounded-full mr-3"
              />
            ) : (
              <View className="w-8 h-8 bg-blue-500 rounded-full items-center justify-center mr-3">
                <Text className="text-white font-semibold text-sm">
                  {blog.author.displayName?.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View className="flex-1">
              <Text className="text-gray-900 font-medium text-sm">
                {blog.author.displayName}
              </Text>
              <Text className="text-gray-500 text-xs">
                {formatDate(blog.createdAt)} • {formatReadTime(blog.content)}
              </Text>
            </View>
          </View>
        )}

        {/* Engagement Metrics */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center space-x-4">
            {/* Likes */}
            <View className="flex-row items-center">
              <Ionicons
                name={blog.isLiked ? 'heart' : 'heart-outline'}
                size={16}
                color={blog.isLiked ? '#ef4444' : '#6b7280'}
              />
              <Text className="text-gray-600 text-sm ml-1">
                {blog.likesCount || 0}
              </Text>
            </View>

            {/* Comments */}
            <View className="flex-row items-center">
              <Ionicons name="chatbubble-outline" size={16} color="#6b7280" />
              <Text className="text-gray-600 text-sm ml-1">
                {blog.commentsCount || 0}
              </Text>
            </View>

            {/* Views */}
            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={16} color="#6b7280" />
              <Text className="text-gray-600 text-sm ml-1">
                {blog.viewsCount || 0}
              </Text>
            </View>
          </View>

          {/* Category/Tags */}
          {blog.category && (
            <View className="bg-blue-100 px-2 py-1 rounded-full">
              <Text className="text-blue-700 text-xs font-medium">
                {blog.category}
              </Text>
            </View>
          )}
        </View>

        {/* Premium Badge */}
        {blog.isPremium && (
          <View className="absolute top-2 right-2 bg-yellow-500 px-2 py-1 rounded-full">
            <View className="flex-row items-center">
              <Ionicons name="star" size={12} color="white" />
              <Text className="text-white text-xs font-medium ml-1">
                Premium
              </Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default BlogCard; 