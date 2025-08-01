import { createSlice } from '@reduxjs/toolkit';

// Initial state
const initialState = {
  theme: 'light',
  isLoading: false,
  loadingMessage: '',
  modal: {
    isVisible: false,
    type: null,
    data: null,
  },
  toast: {
    isVisible: false,
    type: 'info', // 'success', 'error', 'warning', 'info'
    message: '',
    duration: 3000,
  },
  sidebar: {
    isOpen: false,
  },
  search: {
    isVisible: false,
    query: '',
    results: [],
  },
  filters: {
    isVisible: false,
    activeFilters: {},
  },
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme actions
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    
    // Loading actions
    setLoading: (state, action) => {
      state.isLoading = action.payload.isLoading;
      state.loadingMessage = action.payload.message || '';
    },
    clearLoading: (state) => {
      state.isLoading = false;
      state.loadingMessage = '';
    },
    
    // Modal actions
    showModal: (state, action) => {
      state.modal = {
        isVisible: true,
        type: action.payload.type,
        data: action.payload.data || null,
      };
    },
    hideModal: (state) => {
      state.modal = {
        isVisible: false,
        type: null,
        data: null,
      };
    },
    
    // Toast actions
    showToast: (state, action) => {
      state.toast = {
        isVisible: true,
        type: action.payload.type || 'info',
        message: action.payload.message,
        duration: action.payload.duration || 3000,
      };
    },
    hideToast: (state) => {
      state.toast = {
        isVisible: false,
        type: 'info',
        message: '',
        duration: 3000,
      };
    },
    
    // Sidebar actions
    openSidebar: (state) => {
      state.sidebar.isOpen = true;
    },
    closeSidebar: (state) => {
      state.sidebar.isOpen = false;
    },
    toggleSidebar: (state) => {
      state.sidebar.isOpen = !state.sidebar.isOpen;
    },
    
    // Search actions
    showSearch: (state) => {
      state.search.isVisible = true;
    },
    hideSearch: (state) => {
      state.search.isVisible = false;
      state.search.query = '';
      state.search.results = [];
    },
    setSearchQuery: (state, action) => {
      state.search.query = action.payload;
    },
    setSearchResults: (state, action) => {
      state.search.results = action.payload;
    },
    
    // Filter actions
    showFilters: (state) => {
      state.filters.isVisible = true;
    },
    hideFilters: (state) => {
      state.filters.isVisible = false;
    },
    setActiveFilters: (state, action) => {
      state.filters.activeFilters = { ...state.filters.activeFilters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters.activeFilters = {};
    },
    
    // Reset UI state
    resetUI: (state) => {
      state.isLoading = false;
      state.loadingMessage = '';
      state.modal = {
        isVisible: false,
        type: null,
        data: null,
      };
      state.toast = {
        isVisible: false,
        type: 'info',
        message: '',
        duration: 3000,
      };
      state.sidebar.isOpen = false;
      state.search.isVisible = false;
      state.filters.isVisible = false;
    },
  },
});

// Export actions
export const {
  setTheme,
  toggleTheme,
  setLoading,
  clearLoading,
  showModal,
  hideModal,
  showToast,
  hideToast,
  openSidebar,
  closeSidebar,
  toggleSidebar,
  showSearch,
  hideSearch,
  setSearchQuery,
  setSearchResults,
  showFilters,
  hideFilters,
  setActiveFilters,
  clearFilters,
  resetUI,
} = uiSlice.actions;

// Export selectors
export const selectTheme = (state) => state.ui.theme;
export const selectIsDarkMode = (state) => state.ui.theme === 'dark';
export const selectIsLoading = (state) => state.ui.isLoading;
export const selectLoadingMessage = (state) => state.ui.loadingMessage;
export const selectModal = (state) => state.ui.modal;
export const selectToast = (state) => state.ui.toast;
export const selectSidebar = (state) => state.ui.sidebar;
export const selectSearch = (state) => state.ui.search;
export const selectFilters = (state) => state.ui.filters;

// Helper selectors
export const selectIsModalVisible = (state) => state.ui.modal.isVisible;
export const selectModalType = (state) => state.ui.modal.type;
export const selectModalData = (state) => state.ui.modal.data;
export const selectIsToastVisible = (state) => state.ui.toast.isVisible;
export const selectIsSidebarOpen = (state) => state.ui.sidebar.isOpen;
export const selectIsSearchVisible = (state) => state.ui.search.isVisible;
export const selectIsFiltersVisible = (state) => state.ui.filters.isVisible;

// Export reducer
export default uiSlice.reducer; 