import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { signOutUser } from '../services/authService';
import { logout } from '../redux/slices/authSlice';
import { selectUser } from '../redux/slices/authSlice';

const CustomDrawerContent = (props) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const handleLogout = async () => {
    try {
      await signOutUser();
      dispatch(logout());
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuItems = [
    {
      name: 'AdminPanel',
      label: 'Dashboard',
      icon: 'grid-outline',
      onPress: () => props.navigation.navigate('AdminPanel'),
    },
    {
      name: 'UserManagement',
      label: 'User Management',
      icon: 'people-outline',
      onPress: () => props.navigation.navigate('UserManagement'),
    },
    {
      name: 'BlogModeration',
      label: 'Blog Moderation',
      icon: 'document-text-outline',
      onPress: () => props.navigation.navigate('BlogModeration'),
    },
    {
      name: 'Analytics',
      label: 'Analytics',
      icon: 'analytics-outline',
      onPress: () => props.navigation.navigate('Analytics'),
    },
    {
      name: 'Settings',
      label: 'Settings',
      icon: 'settings-outline',
      onPress: () => props.navigation.navigate('Settings'),
    },
  ];

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-blue-500 p-6">
        <View className="flex-row items-center">
          {user?.photoURL ? (
            <Image
              source={{ uri: user.photoURL }}
              className="w-16 h-16 rounded-full mr-4"
            />
          ) : (
            <View className="w-16 h-16 bg-white rounded-full items-center justify-center mr-4">
              <Text className="text-blue-500 text-2xl font-bold">
                {user?.displayName?.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View className="flex-1">
            <Text className="text-white text-lg font-bold">
              {user?.displayName}
            </Text>
            <Text className="text-blue-100 text-sm">
              {user?.email}
            </Text>
            <View className="bg-blue-400 px-2 py-1 rounded-full self-start mt-1">
              <Text className="text-white text-xs font-medium">Admin</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <ScrollView className="flex-1">
        <View className="py-4">
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.name}
              onPress={item.onPress}
              className={`flex-row items-center px-6 py-4 ${
                props.state.index === props.state.routes.findIndex(
                  (route) => route.name === item.name
                )
                  ? 'bg-blue-50 border-r-2 border-blue-500'
                  : ''
              }`}
            >
              <Ionicons
                name={item.icon}
                size={24}
                color={
                  props.state.index === props.state.routes.findIndex(
                    (route) => route.name === item.name
                  )
                    ? '#3b82f6'
                    : '#6b7280'
                }
              />
              <Text
                className={`ml-4 text-base font-medium ${
                  props.state.index === props.state.routes.findIndex(
                    (route) => route.name === item.name
                  )
                    ? 'text-blue-600'
                    : 'text-gray-700'
                }`}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View className="p-6 border-t border-gray-200">
        <TouchableOpacity
          onPress={handleLogout}
          className="flex-row items-center"
        >
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          <Text className="ml-4 text-red-500 font-medium">Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CustomDrawerContent; 