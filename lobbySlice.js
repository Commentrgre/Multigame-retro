/**
 * Lobby Slice
 * 
 * Gère l'état du lobby (utilisateur, liste des rooms)
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userId: localStorage.getItem('userId') || null,
  username: localStorage.getItem('username') || '',
  isConnected: false,
  rooms: [],
  error: null
};

const lobbySlice = createSlice({
  name: 'lobby',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.userId = action.payload.userId;
      state.username = action.payload.username;
      localStorage.setItem('userId', action.payload.userId);
      localStorage.setItem('username', action.payload.username);
    },
    setConnected: (state, action) => {
      state.isConnected = action.payload;
    },
    setRooms: (state, action) => {
      state.rooms = action.payload;
    },
    addRoom: (state, action) => {
      state.rooms.push(action.payload);
    },
    updateRoom: (state, action) => {
      const index = state.rooms.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.rooms[index] = action.payload;
      }
    },
    removeRoom: (state, action) => {
      state.rooms = state.rooms.filter(r => r.id !== action.payload);
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const {
  setUser,
  setConnected,
  setRooms,
  addRoom,
  updateRoom,
  removeRoom,
  setError,
  clearError
} = lobbySlice.actions;

export default lobbySlice.reducer;

