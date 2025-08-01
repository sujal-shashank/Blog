import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CommentBox = ({ comment, onLike, onReply }) => {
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

  return (
    <View className="bg-gray-50 rounded-lg p-4">
      {/* Author Info */}
      <View className="flex-row items-center mb-3">
        {comment.author?.avatar ? (
          <Image
            source={{ uri: comment.author.avatar }}
            className="w-8 h-8 rounded-full mr-3"
          />
        ) : (
          <View className="w-8 h-8 bg-blue-500 rounded-full items-center justify-center mr-3">
            <Text className="text-white font-semibold text-xs">
              {comment.author?.displayName?.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View className="flex-1">
          <Text className="text-gray-900 font-medium text-sm">
            {comment.author?.displayName}
          </Text>
          <Text className="text-gray-500 text-xs">
            {formatDate(comment.createdAt)}
          </Text>
        </View>
      </View>

      {/* Comment Content */}
      <Text className="text-gray-800 text-sm leading-5 mb-3">
        {comment.content}
      </Text>

      {/* Comment Actions */}
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={() => onLike && onLike(comment.id)}
          className="flex-row items-center mr-4"
        >
          <Ionicons
            name={comment.isLiked ? 'heart' : 'heart-outline'}
            size={16}
            color={comment.isLiked ? '#ef4444' : '#6b7280'}
          />
          <Text className="text-gray-600 text-xs ml-1">
            {comment.likesCount || 0}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onReply && onReply(comment.id)}
          className="flex-row items-center"
        >
          <Ionicons name="chatbubble-outline" size={16} color="#6b7280" />
          <Text className="text-gray-600 text-xs ml-1">Reply</Text>
        </TouchableOpacity>
      </View>

      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <View className="mt-3 pl-4 border-l-2 border-gray-200">
          {comment.replies.map((reply) => (
            <View key={reply.id} className="mb-2">
              <View className="flex-row items-center mb-1">
                {reply.author?.avatar ? (
                  <Image
                    source={{ uri: reply.author.avatar }}
                    className="w-6 h-6 rounded-full mr-2"
                  />
                ) : (
                  <View className="w-6 h-6 bg-blue-500 rounded-full items-center justify-center mr-2">
                    <Text className="text-white font-semibold text-xs">
                      {reply.author?.displayName?.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <Text className="text-gray-900 font-medium text-xs">
                  {reply.author?.displayName}
                </Text>
                <Text className="text-gray-500 text-xs ml-2">
                  {formatDate(reply.createdAt)}
                </Text>
              </View>
              <Text className="text-gray-700 text-xs ml-8">
                {reply.content}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default CommentBox; 