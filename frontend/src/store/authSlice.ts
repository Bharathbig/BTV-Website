import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthResponse, AuthState, User } from '@/types';

// Load initial state from localStorage safely
const storedToken = localStorage.getItem('btv_token');
const storedUserJson = localStorage.getItem('btv_user');

let initialUser: User | null = null;
if (storedUserJson) {
  try {
    initialUser = JSON.parse(storedUserJson);
  } catch (_e) {
    localStorage.removeItem('btv_user');
  }
}

const initialState: AuthState = {
  token: storedToken || null,
  user: initialUser,
  isAuthenticated: Boolean(storedToken),
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<AuthResponse>
    ) => {
      const { token, email, fullName, role, assignedLocalityId } = action.payload;
      state.token = token;
      state.user = { email, fullName, role, assignedLocalityId };
      state.isAuthenticated = true;

      localStorage.setItem('btv_token', token);
      localStorage.setItem('btv_user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;

      localStorage.removeItem('btv_token');
      localStorage.removeItem('btv_user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
