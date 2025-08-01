import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchNotifications, markAsRead, deleteNotification } from '../../redux/slices/notificationSlice';
import { selectUser } from '../../redux/slices/authSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const NotificationsScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { notifications, loading, error } = useSelector((state) => state.notifications);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      await dispatch(fetchNotifications(user.uid)).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await dispatch(markAsRead({ userId: user.uid, notificationId })).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to mark notification as read');
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteNotification({ userId: user.uid, notificationId })).unwrap();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete notification');
            }
          },
        },
      ]
    );
  };

  const handleNotificationPress = async (notification) => {
    // Mark as read if not already read
    if (!notification.isRead) {
      await handleMarkAsRead(notification.id);
    }

    // Navigate based on notification type
    switch (notification.type) {
      case 'blog_like':
      case 'blog_comment':
        if (notification.blogId) {
          navigation.navigate('BlogDetail', { blogId: notification.blogId });
        }
        break;
      case 'follow':
        if (notification.senderId) {
          navigation.navigate('UserProfile', { userId: notification.senderId });
        }
        break;
      case 'subscription':
        navigation.navigate('Subscription');
        break;
      default:
        break;
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'blog_like':
        return { name: 'heart', color: '#ef4444' };
      case 'blog_comment':
        return { name: 'chatbubble', color: '#3b82f6' };
      case 'follow':
        return { name: 'person-add', color: '#10b981' };
      case 'subscription':
        return { name: 'star', color: '#f59e0b' };
      case 'system':
        return { name: 'notifications', color: '#6b7280' };
      default:
        return { name: 'notifications-outline', color: '#6b7280' };
    }
  };

  const getNotificationTitle = (type) => {
    switch (type) {
      case 'blog_like':
        return 'New Like';
      case 'blog_comment':
        return 'New Comment';
      case 'follow':
        return 'New Follower';
      case 'subscription':
        return 'Subscription Update';
      case 'system':
        return 'System Notification';
      default:
        return 'Notification';
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffMinutes = Math.ceil(diffTime / (1000 * 60));
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffMinutes < 60) {
      return `${diffMinutes}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderNotificationItem = ({ item }) => {
    const icon = getNotificationIcon(item.type);
    const title = getNotificationTitle(item.type);

    return (
      <TouchableOpacity
        onPress={() => handleNotificationPress(item)}
        className={`p-4 border-b border-gray-100 ${
          item.isRead ? 'bg-white' : 'bg-blue-50'
        }`}
      >
        <View className="flex-row items-start">
          {/* Icon */}
          <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
            item.isRead ? 'bg-gray-100' : 'bg-blue-100'
          }`}>
            <Ionicons name={icon.name} size={20} color={icon.color} />
          </View>

          {/* Content */}
          <View className="flex-1">
            <View className="flex-row items-center justify-between mb-1">
              <Text className={`font-medium ${
                item.isRead ? 'text-gray-700' : 'text-gray-900'
              }`}>
                {title}
              </Text>
              <Text className="text-gray-500 text-xs">
                {formatTimeAgo(item.createdAt)}
              </Text>
            </View>
            
            <Text className={`text-sm leading-5 ${
              item.isRead ? 'text-gray-600' : 'text-gray-800'
            }`}>
              {item.message}
            </Text>

            {/* Actions */}
            <View className="flex-row items-center mt-2 space-x-4">
              {!item.isRead && (
                <TouchableOpacity
                  onPress={() => handleMarkAsRead(item.id)}
                  className="flex-row items-center"
                >
                  <Ionicons name="checkmark-circle-outline" size={16} color="#10b981" />
                  <Text className="text-green-600 text-xs ml-1">Mark as read</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                onPress={() => handleDeleteNotification(item.id)}
                className="flex-row items-center"
              >
                <Ionicons name="trash-outline" size={16} color="#ef4444" />
                <Text className="text-red-600 text-xs ml-1">Delete</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Unread indicator */}
          {!item.isRead && (
            <View className="w-2 h-2 bg-blue-500 rounded-full ml-2" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <EmptyState
      icon="notifications-outline"
      title="No Notifications"
      message="You're all caught up! Check back later for new updates."
    />
  );

  const renderHeader = () => (
    <View className="bg-white px-4 py-3 border-b border-gray-200">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-gray-900">Notifications</Text>
        <TouchableOpacity
          onPress={() => {
            // TODO: Implement mark all as read
            Alert.alert('Coming Soon', 'Mark all as read will be available soon!');
          }}
          className="px-3 py-1 bg-blue-100 rounded-lg"
        >
          <Text className="text-blue-700 text-sm font-medium">Mark all read</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {renderHeader()}

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <LoadingSpinner size="large" />
          <Text className="text-gray-600 mt-4">Loading notifications...</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={(item) => item.id}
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
          ItemSeparatorComponent={() => <View className="h-px bg-gray-100" />}
        />
      )}
    </SafeAreaView>
  );
};

export default NotificationsScreen; 