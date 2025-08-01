import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  increment,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirebaseDB, getFirebaseStorage, COLLECTIONS } from '../config/firebaseConfig';

class BlogService {
  constructor() {
    this.db = null;
    this.storage = null;
  }

  initialize() {
    this.db = getFirebaseDB();
    this.storage = getFirebaseStorage();
  }

  // Create a new blog post
  async createBlog(blogData) {
    try {
      this.initialize();
      
      const blog = {
        ...blogData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        status: blogData.status || 'draft',
        isPremium: blogData.isPremium || false,
      };

      const docRef = await addDoc(collection(this.db, COLLECTIONS.BLOGS), blog);
      
      // Update user stats
      if (blogData.authorId) {
        const userRef = doc(this.db, COLLECTIONS.USERS, blogData.authorId);
        await updateDoc(userRef, {
          'stats.totalPosts': increment(1),
          updatedAt: serverTimestamp(),
        });
      }

      return { id: docRef.id, ...blog };
    } catch (error) {
      throw new Error(`Failed to create blog: ${error.message}`);
    }
  }

  // Get a single blog by ID
  async getBlogById(blogId) {
    try {
      this.initialize();
      
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);
      const blogSnap = await getDoc(blogRef);
      
      if (!blogSnap.exists()) {
        throw new Error('Blog not found');
      }

      return { id: blogSnap.id, ...blogSnap.data() };
    } catch (error) {
      throw new Error(`Failed to get blog: ${error.message}`);
    }
  }

  // Get all blogs with filtering and pagination
  async getBlogs(options = {}) {
    try {
      this.initialize();
      
      const {
        filter = 'all',
        category,
        authorId,
        status = 'published',
        limit: limitCount = 20,
        startAfter: startAfterDoc,
        orderBy: orderByField = 'createdAt',
        orderDirection = 'desc',
      } = options;

      let q = collection(this.db, COLLECTIONS.BLOGS);

      // Apply filters
      if (status) {
        q = query(q, where('status', '==', status));
      }

      if (category) {
        q = query(q, where('category', '==', category));
      }

      if (authorId) {
        q = query(q, where('authorId', '==', authorId));
      }

      // Apply ordering
      q = query(q, orderBy(orderByField, orderDirection));

      // Apply pagination
      if (startAfterDoc) {
        q = query(q, startAfter(startAfterDoc));
      }

      q = query(q, limit(limitCount));

      const querySnapshot = await getDocs(q);
      const blogs = [];

      querySnapshot.forEach((doc) => {
        blogs.push({ id: doc.id, ...doc.data() });
      });

      return blogs;
    } catch (error) {
      throw new Error(`Failed to get blogs: ${error.message}`);
    }
  }

  // Get user's blogs
  async getUserBlogs(userId, options = {}) {
    return this.getBlogs({ ...options, authorId: userId });
  }

  // Update a blog post
  async updateBlog(blogId, updates) {
    try {
      this.initialize();
      
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);
      await updateDoc(blogRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to update blog: ${error.message}`);
    }
  }

  // Delete a blog post
  async deleteBlog(blogId, authorId) {
    try {
      this.initialize();
      
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);
      await deleteDoc(blogRef);

      // Update user stats
      if (authorId) {
        const userRef = doc(this.db, COLLECTIONS.USERS, authorId);
        await updateDoc(userRef, {
          'stats.totalPosts': increment(-1),
          updatedAt: serverTimestamp(),
        });
      }

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete blog: ${error.message}`);
    }
  }

  // Like a blog post
  async likeBlog(blogId, userId) {
    try {
      this.initialize();
      
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);
      const likeRef = doc(this.db, COLLECTIONS.LIKES, `${blogId}_${userId}`);

      // Check if already liked
      const likeSnap = await getDoc(likeRef);
      if (likeSnap.exists()) {
        throw new Error('Blog already liked');
      }

      // Add like
      await addDoc(collection(this.db, COLLECTIONS.LIKES), {
        blogId,
        userId,
        createdAt: serverTimestamp(),
      });

      // Update blog likes count
      await updateDoc(blogRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      // Update user stats
      const userRef = doc(this.db, COLLECTIONS.USERS, userId);
      await updateDoc(userRef, {
        'stats.totalLikes': increment(1),
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to like blog: ${error.message}`);
    }
  }

  // Unlike a blog post
  async unlikeBlog(blogId, userId) {
    try {
      this.initialize();
      
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);

      // Remove like
      const likesQuery = query(
        collection(this.db, COLLECTIONS.LIKES),
        where('blogId', '==', blogId),
        where('userId', '==', userId)
      );
      
      const likesSnapshot = await getDocs(likesQuery);
      likesSnapshot.forEach(async (likeDoc) => {
        await deleteDoc(likeDoc.ref);
      });

      // Update blog likes count
      await updateDoc(blogRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });

      // Update user stats
      const userRef = doc(this.db, COLLECTIONS.USERS, userId);
      await updateDoc(userRef, {
        'stats.totalLikes': increment(-1),
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to unlike blog: ${error.message}`);
    }
  }

  // Check if user has liked a blog
  async checkIfLiked(blogId, userId) {
    try {
      this.initialize();
      
      const likesQuery = query(
        collection(this.db, COLLECTIONS.LIKES),
        where('blogId', '==', blogId),
        where('userId', '==', userId)
      );
      
      const likesSnapshot = await getDocs(likesQuery);
      return !likesSnapshot.empty;
    } catch (error) {
      throw new Error(`Failed to check like status: ${error.message}`);
    }
  }

  // Increment view count
  async incrementViewCount(blogId) {
    try {
      this.initialize();
      
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);
      await updateDoc(blogRef, {
        viewsCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to increment view count: ${error.message}`);
    }
  }

  // Upload blog cover image
  async uploadCoverImage(imageUri, blogId) {
    try {
      this.initialize();
      
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      const imageRef = ref(this.storage, `${COLLECTIONS.BLOG_COVERS}/${blogId}_${Date.now()}`);
      await uploadBytes(imageRef, blob);
      
      const downloadURL = await getDownloadURL(imageRef);
      return downloadURL;
    } catch (error) {
      throw new Error(`Failed to upload image: ${error.message}`);
    }
  }

  // Search blogs
  async searchBlogs(searchTerm, options = {}) {
    try {
      this.initialize();
      
      // Note: Firestore doesn't support full-text search natively
      // This is a simple implementation. For production, consider using Algolia or similar
      const blogs = await this.getBlogs({ ...options, status: 'published' });
      
      const searchResults = blogs.filter(blog => 
        blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.author?.displayName?.toLowerCase().includes(searchTerm.toLowerCase())
      );

      return searchResults;
    } catch (error) {
      throw new Error(`Failed to search blogs: ${error.message}`);
    }
  }

  // Get trending blogs
  async getTrendingBlogs(limit = 10) {
    try {
      this.initialize();
      
      const blogs = await this.getBlogs({
        status: 'published',
        orderBy: 'likesCount',
        orderDirection: 'desc',
        limit,
      });

      return blogs;
    } catch (error) {
      throw new Error(`Failed to get trending blogs: ${error.message}`);
    }
  }

  // Get recent blogs
  async getRecentBlogs(limit = 10) {
    try {
      this.initialize();
      
      const blogs = await this.getBlogs({
        status: 'published',
        orderBy: 'createdAt',
        orderDirection: 'desc',
        limit,
      });

      return blogs;
    } catch (error) {
      throw new Error(`Failed to get recent blogs: ${error.message}`);
    }
  }

  // Get blogs by category
  async getBlogsByCategory(category, limit = 20) {
    try {
      this.initialize();
      
      const blogs = await this.getBlogs({
        status: 'published',
        category,
        limit,
      });

      return blogs;
    } catch (error) {
      throw new Error(`Failed to get blogs by category: ${error.message}`);
    }
  }
}

// Create and export singleton instance
const blogService = new BlogService();

// Export functions for backward compatibility
export const createBlog = (blogData) => blogService.createBlog(blogData);
export const getBlogById = (blogId) => blogService.getBlogById(blogId);
export const getBlogs = (options) => blogService.getBlogs(options);
export const getUserBlogs = (userId, options) => blogService.getUserBlogs(userId, options);
export const updateBlog = (blogId, updates) => blogService.updateBlog(blogId, updates);
export const deleteBlog = (blogId, authorId) => blogService.deleteBlog(blogId, authorId);
export const likeBlog = (blogId, userId) => blogService.likeBlog(blogId, userId);
export const unlikeBlog = (blogId, userId) => blogService.unlikeBlog(blogId, userId);
export const checkIfLiked = (blogId, userId) => blogService.checkIfLiked(blogId, userId);
export const incrementViewCount = (blogId) => blogService.incrementViewCount(blogId);
export const uploadCoverImage = (imageUri, blogId) => blogService.uploadCoverImage(imageUri, blogId);
export const searchBlogs = (searchTerm, options) => blogService.searchBlogs(searchTerm, options);
export const getTrendingBlogs = (limit) => blogService.getTrendingBlogs(limit);
export const getRecentBlogs = (limit) => blogService.getRecentBlogs(limit);
export const getBlogsByCategory = (category, limit) => blogService.getBlogsByCategory(category, limit);

// Export the service instance
export default blogService; 