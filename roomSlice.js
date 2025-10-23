/**
 * Room Slice
 * 
 * Gère l'état de la room actuelle
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentRoom: null,
  players: [],
  isStarted: false,
  messages: []
};

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    setRoom: (state, action) => {
      state.currentRoom = action.payload;
      state.players = action.payload?.players || [];
      state.isStarted = action.payload?.isStarted || false;
    },
    updatePlayers: (state, action) => {
      state.players = action.payload;
    },
    addPlayer: (state, action) => {
      if (!state.players.find(p => p.userId === action.payload.userId)) {
        state.players.push(action.payload);
      }
    },
    removePlayer: (state, action) => {
      state.players = state.players.filter(p => p.userId !== action.payload);
    },
    setGameStarted: (state, action) => {
      state.isStarted = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    clearRoom: (state) => {
      state.currentRoom = null;
      state.players = [];
      state.isStarted = false;
      state.messages = [];
    }
  }
});

export const {
  setRoom,
  updatePlayers,
  addPlayer,
  removePlayer,
  setGameStarted,
  addMessage,
  clearRoom
} = roomSlice.actions;

export default roomSlice.reducer;

