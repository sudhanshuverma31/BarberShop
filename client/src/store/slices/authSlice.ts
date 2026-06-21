import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../utils/axios';

interface AuthState {
  user: any | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const getInitialState = (): AuthState => {
  try {
    const saved = localStorage.getItem('authState');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${parsed.token}`;
      }
      return { ...parsed, isLoading: false };
    }
  } catch (error) {
    console.error('Failed to load auth state from localStorage:', error);
  }
  return {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
  };
};

const initialState: AuthState = getInitialState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: any; token: string }>
    ) => {
      state.user = action.payload.user;
      console.log('Setting credentials for user:', state.user);
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.isLoading = false;
      api.defaults.headers.common['Authorization'] = `Bearer ${action.payload.token}`;
      localStorage.setItem('authState', JSON.stringify({
        user: state.user,
        token: state.token,
        isAuthenticated: true,
      }));
    },

    logoutUser: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      delete api.defaults.headers.common['Authorization'];
      localStorage.removeItem('authState');
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setCredentials, logoutUser, setLoading } = authSlice.actions;
export default authSlice.reducer;
