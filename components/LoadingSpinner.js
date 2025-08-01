import React from 'react';
import { View, ActivityIndicator } from 'react-native';

const LoadingSpinner = ({ 
  size = 'large', 
  color = '#3b82f6', 
  style = {} 
}) => {
  return (
    <View style={style}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
};

export default LoadingSpinner; 