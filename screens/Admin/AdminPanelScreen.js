import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllUsers, updateUserStatus } from '../../redux/slices/userSlice';
import { fetchAllBlogs, updateBlogStatus } from '../../redux/slices/blogSlice';
import { selectUser } from '../../redux/slices/authSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const AdminPanelScreen = ({ navigation, route }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    totalBlogs: 0,
    totalViews: 0,
    totalLikes: 0,
    pendingApprovals: 0,
  });
  
  const dispatch = useDispatch();
  const currentUser = useSelector(selectUser);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
    { id: 'users', label: 'Users', icon: 'people-outline' },
    { id: 'blogs', label: 'Blogs', icon: 'document-text-outline' },
    { id: 'analytics', label: 'Analytics', icon: 'analytics-outline' },
  ];

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'blogs') {
      loadBlogs();
    }
  }, [activeTab]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Load analytics data
      const analyticsData = {
        totalUsers: 1250,
        totalBlogs: 3420,
        totalViews: 156000,
        totalLikes: 8900,
        pendingApprovals: 15,
      };
      setAnalytics(analyticsData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const usersData = await dispatch(fetchAllUsers()).unwrap();
      setUsers(usersData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const loadBlogs = async () => {
    setIsLoading(true);
    try {
      const blogsData = await dispatch(fetchAllBlogs()).unwrap();
      setBlogs(blogsData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load blogs');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleUserAction = async (userId, action) => {
    try {
      await dispatch(updateUserStatus({ userId, status: action })).unwrap();
      Alert.alert('Success', `User ${action} successfully`);
      loadUsers();
    } catch (error) {
      Alert.alert('Error', `Failed to ${action} user`);
    }
  };

  const handleBlogAction = async (blogId, action) => {
    try {
      await dispatch(updateBlogStatus({ blogId, status: action })).unwrap();
      Alert.alert('Success', `Blog ${action} successfully`);
      loadBlogs();
    } catch (error) {
      Alert.alert('Error', `Failed to ${action} blog`);
    }
  };

  const renderDashboardTab = () => (
    <ScrollView
      className="flex-1 px-4 py-6"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Section */}
      <View className="bg-blue-500 rounded-lg p-6 mb-6">
        <Text className="text-white text-2xl font-bold mb-2">
          Welcome back, {currentUser?.displayName}!
        </Text>
        <Text className="text-blue-100">
          Here's what's happening with your platform today.
        </Text>
      </View>

      {/* Stats Grid */}
      <View className="grid grid-cols-2 gap-4 mb-6">
        <View className="bg-white rounded-lg p-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-gray-600 text-sm">Total Users</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {analytics.totalUsers.toLocaleString()}
              </Text>
            </View>
            <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
              <Ionicons name="people" size={24} color="#3b82f6" />
            </View>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-gray-600 text-sm">Total Blogs</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {analytics.totalBlogs.toLocaleString()}
              </Text>
            </View>
            <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center">
              <Ionicons name="document-text" size={24} color="#10b981" />
            </View>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-gray-600 text-sm">Total Views</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {analytics.totalViews.toLocaleString()}
              </Text>
            </View>
            <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center">
              <Ionicons name="eye" size={24} color="#8b5cf6" />
            </View>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-gray-600 text-sm">Total Likes</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {analytics.totalLikes.toLocaleString()}
              </Text>
            </View>
            <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
              <Ionicons name="heart" size={24} color="#ef4444" />
            </View>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View className="bg-white rounded-lg p-4 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-4">Quick Actions</Text>
        <View className="space-y-3">
          <TouchableOpacity
            onPress={() => setActiveTab('blogs')}
            className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <View className="flex-row items-center">
              <Ionicons name="checkmark-circle-outline" size={20} color="#10b981" />
              <Text className="text-gray-700 ml-3">Review Pending Blogs</Text>
            </View>
            <View className="bg-red-500 px-2 py-1 rounded-full">
              <Text className="text-white text-xs font-medium">
                {analytics.pendingApprovals}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('users')}
            className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <View className="flex-row items-center">
              <Ionicons name="shield-outline" size={20} color="#6b7280" />
              <Text className="text-gray-700 ml-3">Manage Users</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#6b7280" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('analytics')}
            className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <View className="flex-row items-center">
              <Ionicons name="analytics-outline" size={20} color="#6b7280" />
              <Text className="text-gray-700 ml-3">View Analytics</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Activity */}
      <View className="bg-white rounded-lg p-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">Recent Activity</Text>
        <View className="space-y-3">
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-green-500 rounded-full mr-3" />
            <Text className="text-gray-600 flex-1">New user "John Doe" registered</Text>
            <Text className="text-gray-400 text-xs">2h ago</Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
            <Text className="text-gray-600 flex-1">Blog "React Native Tips" published</Text>
            <Text className="text-gray-400 text-xs">4h ago</Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-yellow-500 rounded-full mr-3" />
            <Text className="text-gray-600 flex-1">User "Jane Smith" reported for spam</Text>
            <Text className="text-gray-400 text-xs">6h ago</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderUsersTab = () => (
    <View className="flex-1">
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <LoadingSpinner size="large" />
          <Text className="text-gray-600 mt-4">Loading users...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={({ item }) => (
            <View className="bg-white border-b border-gray-200 p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center mr-3">
                    <Text className="text-white font-semibold">
                      {item.displayName?.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-900 font-medium">{item.displayName}</Text>
                    <Text className="text-gray-600 text-sm">{item.email}</Text>
                    <Text className="text-gray-500 text-xs capitalize">
                      {item.role} • {item.subscription?.plan} plan
                    </Text>
                  </View>
                </View>
                <View className="flex-row space-x-2">
                  {item.status === 'active' ? (
                    <TouchableOpacity
                      onPress={() => handleUserAction(item.uid, 'suspended')}
                      className="px-3 py-1 bg-red-100 rounded-lg"
                    >
                      <Text className="text-red-700 text-xs font-medium">Suspend</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleUserAction(item.uid, 'active')}
                      className="px-3 py-1 bg-green-100 rounded-lg"
                    >
                      <Text className="text-green-700 text-xs font-medium">Activate</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          )}
          keyExtractor={(item) => item.uid}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No Users Found"
              message="There are no users to display at the moment."
            />
          }
        />
      )}
    </View>
  );

  const renderBlogsTab = () => (
    <View className="flex-1">
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <LoadingSpinner size="large" />
          <Text className="text-gray-600 mt-4">Loading blogs...</Text>
        </View>
      ) : (
        <FlatList
          data={blogs}
          renderItem={({ item }) => (
            <View className="bg-white border-b border-gray-200 p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium mb-1">{item.title}</Text>
                  <Text className="text-gray-600 text-sm mb-2">
                    by {item.author?.displayName}
                  </Text>
                  <Text className="text-gray-500 text-xs">
                    {item.status} • {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <View className="flex-row space-x-2">
                  {item.status === 'pending' && (
                    <>
                      <TouchableOpacity
                        onPress={() => handleBlogAction(item.id, 'approved')}
                        className="px-3 py-1 bg-green-100 rounded-lg"
                      >
                        <Text className="text-green-700 text-xs font-medium">Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBlogAction(item.id, 'rejected')}
                        className="px-3 py-1 bg-red-100 rounded-lg"
                      >
                        <Text className="text-red-700 text-xs font-medium">Reject</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {item.status === 'published' && (
                    <TouchableOpacity
                      onPress={() => handleBlogAction(item.id, 'suspended')}
                      className="px-3 py-1 bg-yellow-100 rounded-lg"
                    >
                      <Text className="text-yellow-700 text-xs font-medium">Suspend</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          )}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title="No Blogs Found"
              message="There are no blogs to display at the moment."
            />
          }
        />
      )}
    </View>
  );

  const renderAnalyticsTab = () => (
    <ScrollView className="flex-1 px-4 py-6">
      <View className="bg-white rounded-lg p-4 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-4">Platform Analytics</Text>
        <View className="space-y-4">
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Monthly Active Users</Text>
            <Text className="text-gray-900 font-semibold">1,250</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">New Users This Month</Text>
            <Text className="text-gray-900 font-semibold">+156</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Blogs Published</Text>
            <Text className="text-gray-900 font-semibold">342</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Average Engagement Rate</Text>
            <Text className="text-gray-900 font-semibold">68%</Text>
          </View>
        </View>
      </View>

      <View className="bg-white rounded-lg p-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">Top Categories</Text>
        <View className="space-y-3">
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Technology</Text>
            <Text className="text-gray-900 font-semibold">45%</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Lifestyle</Text>
            <Text className="text-gray-900 font-semibold">23%</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Business</Text>
            <Text className="text-gray-900 font-semibold">18%</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600">Health</Text>
            <Text className="text-gray-900 font-semibold">14%</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboardTab();
      case 'users':
        return renderUsersTab();
      case 'blogs':
        return renderBlogsTab();
      case 'analytics':
        return renderAnalyticsTab();
      default:
        return renderDashboardTab();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900">Admin Panel</Text>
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
      {renderTabContent()}
    </SafeAreaView>
  );
};

export default AdminPanelScreen; 