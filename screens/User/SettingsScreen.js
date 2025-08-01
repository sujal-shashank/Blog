import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { signOutUser } from '../../services/authService';
import { logout } from '../../redux/slices/authSlice';
import { updateUserData } from '../../redux/slices/userSlice';
import { selectUser } from '../../redux/slices/authSlice';

const SettingsScreen = ({ navigation }) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement account deletion
            Alert.alert('Coming Soon', 'Account deletion will be available soon!');
          },
        },
      ]
    );
  };

  const handleToggleNotifications = (value) => {
    setNotificationsEnabled(value);
    // TODO: Update user settings in backend
  };

  const handleToggleEmailNotifications = (value) => {
    setEmailNotifications(value);
    // TODO: Update user settings in backend
  };

  const handleTogglePushNotifications = (value) => {
    setPushNotifications(value);
    // TODO: Update user settings in backend
  };

  const handleToggleDarkMode = (value) => {
    setDarkMode(value);
    // TODO: Update user settings in backend
  };

  const renderSection = (title, children) => (
    <View className="mb-6">
      <Text className="text-lg font-bold text-gray-900 mb-3 px-4">{title}</Text>
      <View className="bg-white rounded-lg">
        {children}
      </View>
    </View>
  );

  const renderSettingItem = ({ icon, title, subtitle, onPress, showArrow = true, rightComponent }) => (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center justify-between p-4 border-b border-gray-100 last:border-b-0"
    >
      <View className="flex-row items-center flex-1">
        <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-3">
          <Ionicons name={icon} size={20} color="#6b7280" />
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 font-medium">{title}</Text>
          {subtitle && (
            <Text className="text-gray-600 text-sm mt-1">{subtitle}</Text>
          )}
        </View>
      </View>
      {rightComponent || (showArrow && (
        <Ionicons name="chevron-forward" size={20} color="#6b7280" />
      ))}
    </TouchableOpacity>
  );

  const renderSwitchItem = ({ icon, title, subtitle, value, onValueChange }) => (
    <View className="flex-row items-center justify-between p-4 border-b border-gray-100 last:border-b-0">
      <View className="flex-row items-center flex-1">
        <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-3">
          <Ionicons name={icon} size={20} color="#6b7280" />
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 font-medium">{title}</Text>
          {subtitle && (
            <Text className="text-gray-600 text-sm mt-1">{subtitle}</Text>
          )}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
        thumbColor={value ? '#ffffff' : '#ffffff'}
      />
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#6b7280" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 ml-3">Settings</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Account Settings */}
        {renderSection('Account', (
          <>
            {renderSettingItem({
              icon: 'person-outline',
              title: 'Edit Profile',
              subtitle: 'Update your personal information',
              onPress: () => navigation.navigate('EditProfile'),
            })}
            {renderSettingItem({
              icon: 'mail-outline',
              title: 'Change Email',
              subtitle: user.email,
              onPress: () => {
                // TODO: Implement email change
                Alert.alert('Coming Soon', 'Email change will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'lock-closed-outline',
              title: 'Change Password',
              subtitle: 'Update your password',
              onPress: () => {
                // TODO: Implement password change
                Alert.alert('Coming Soon', 'Password change will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'card-outline',
              title: 'Subscription & Billing',
              subtitle: `${user.subscription?.plan || 'free'} plan`,
              onPress: () => navigation.navigate('Subscription'),
            })}
          </>
        ))}

        {/* Notifications */}
        {renderSection('Notifications', (
          <>
            {renderSwitchItem({
              icon: 'notifications-outline',
              title: 'Push Notifications',
              subtitle: 'Receive notifications on your device',
              value: notificationsEnabled,
              onValueChange: handleToggleNotifications,
            })}
            {renderSwitchItem({
              icon: 'mail-outline',
              title: 'Email Notifications',
              subtitle: 'Receive notifications via email',
              value: emailNotifications,
              onValueChange: handleToggleEmailNotifications,
            })}
            {renderSwitchItem({
              icon: 'phone-portrait-outline',
              title: 'Push Notifications',
              subtitle: 'Receive push notifications',
              value: pushNotifications,
              onValueChange: handleTogglePushNotifications,
            })}
          </>
        ))}

        {/* Appearance */}
        {renderSection('Appearance', (
          <>
            {renderSwitchItem({
              icon: 'moon-outline',
              title: 'Dark Mode',
              subtitle: 'Switch between light and dark themes',
              value: darkMode,
              onValueChange: handleToggleDarkMode,
            })}
            {renderSettingItem({
              icon: 'language-outline',
              title: 'Language',
              subtitle: 'English (US)',
              onPress: () => {
                // TODO: Implement language selection
                Alert.alert('Coming Soon', 'Language selection will be available soon!');
              },
            })}
          </>
        ))}

        {/* Privacy & Security */}
        {renderSection('Privacy & Security', (
          <>
            {renderSettingItem({
              icon: 'shield-outline',
              title: 'Privacy Settings',
              subtitle: 'Manage your privacy preferences',
              onPress: () => {
                // TODO: Implement privacy settings
                Alert.alert('Coming Soon', 'Privacy settings will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'lock-closed-outline',
              title: 'Two-Factor Authentication',
              subtitle: 'Add an extra layer of security',
              onPress: () => {
                // TODO: Implement 2FA
                Alert.alert('Coming Soon', 'Two-factor authentication will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'download-outline',
              title: 'Export Data',
              subtitle: 'Download your data',
              onPress: () => {
                // TODO: Implement data export
                Alert.alert('Coming Soon', 'Data export will be available soon!');
              },
            })}
          </>
        ))}

        {/* Support */}
        {renderSection('Support', (
          <>
            {renderSettingItem({
              icon: 'help-circle-outline',
              title: 'Help & Support',
              subtitle: 'Get help and contact support',
              onPress: () => {
                // TODO: Implement help & support
                Alert.alert('Coming Soon', 'Help & support will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'document-text-outline',
              title: 'Terms of Service',
              subtitle: 'Read our terms of service',
              onPress: () => {
                // TODO: Show terms of service
                Alert.alert('Coming Soon', 'Terms of service will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'shield-checkmark-outline',
              title: 'Privacy Policy',
              subtitle: 'Read our privacy policy',
              onPress: () => {
                // TODO: Show privacy policy
                Alert.alert('Coming Soon', 'Privacy policy will be available soon!');
              },
            })}
            {renderSettingItem({
              icon: 'information-circle-outline',
              title: 'About',
              subtitle: 'App version and information',
              onPress: () => {
                Alert.alert('About BlogifyX', 'Version 1.0.0\n\nA cross-platform blogging app with SaaS support.');
              },
            })}
          </>
        ))}

        {/* Account Actions */}
        {renderSection('Account Actions', (
          <>
            {renderSettingItem({
              icon: 'log-out-outline',
              title: 'Logout',
              subtitle: 'Sign out of your account',
              onPress: handleLogout,
              showArrow: false,
            })}
            {renderSettingItem({
              icon: 'trash-outline',
              title: 'Delete Account',
              subtitle: 'Permanently delete your account',
              onPress: handleDeleteAccount,
              showArrow: false,
              rightComponent: (
                <Text className="text-red-500 font-medium">Delete</Text>
              ),
            })}
          </>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen; 