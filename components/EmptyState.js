import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const EmptyState = ({ 
  icon = 'document-outline',
  title = 'No Items Found',
  message = 'There are no items to display at the moment.',
  actionText,
  onAction,
  iconSize = 64,
  iconColor = '#9ca3af'
}) => {
  return (
    <View className="flex-1 items-center justify-center px-8 py-12">
      {/* Icon */}
      <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-6">
        <Ionicons name={icon} size={iconSize} color={iconColor} />
      </View>

      {/* Title */}
      <Text className="text-xl font-bold text-gray-900 text-center mb-2">
        {title}
      </Text>

      {/* Message */}
      <Text className="text-gray-600 text-center leading-6 mb-6">
        {message}
      </Text>

      {/* Action Button */}
      {actionText && onAction && (
        <TouchableOpacity
          onPress={onAction}
          className="bg-blue-500 px-6 py-3 rounded-lg"
        >
          <Text className="text-white font-semibold text-center">
            {actionText}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState; 