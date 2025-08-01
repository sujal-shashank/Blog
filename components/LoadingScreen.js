import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const LoadingScreen = ({ message = 'Loading...', showSpinner = true }) => {
  return (
    <LinearGradient
      colors={['#3b82f6', '#1e40af']}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      }}
    >
      <View className="items-center space-y-4">
        {/* App Logo/Icon */}
        <View className="w-20 h-20 bg-white rounded-full items-center justify-center shadow-lg">
          <Text className="text-3xl font-bold text-blue-600">BX</Text>
        </View>
        
        {/* App Name */}
        <Text className="text-2xl font-bold text-white text-center">
          BlogifyX
        </Text>
        
        {/* Loading Message */}
        <Text className="text-white text-center text-lg opacity-90">
          {message}
        </Text>
        
        {/* Loading Spinner */}
        {showSpinner && (
          <View className="mt-4">
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        )}
        
        {/* Subtitle */}
        <Text className="text-white text-center text-sm opacity-75 mt-8">
          Cross-Platform Blogging App
        </Text>
      </View>
    </LinearGradient>
  );
};

export default LoadingScreen; 