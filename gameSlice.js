/**
 * Game Slice
 * 
 * Gère l'état du jeu en cours
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  state: null,
  events: [],
  privateState: null,
  isFinished: false,
  winner: null
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setGameState: (state, action) => {
      state.state = action.payload;
      state.isFinished = action.payload?.isFinished || false;
      state.winner = action.payload?.winner || null;
    },
    updateGameState: (state, action) => {
      state.state = { ...state.state, ...action.payload };
    },
    addEvent: (state, action) => {
      state.events.unshift(action.payload);
      // Garder seulement les 50 derniers événements
      if (state.events.length > 50) {
        state.events = state.events.slice(0, 50);
      }
    },
    addEvents: (state, action) => {
      state.events.unshift(...action.payload);
      if (state.events.length > 50) {
        state.events = state.events.slice(0, 50);
      }
    },
    setPrivateState: (state, action) => {
      state.privateState = action.payload;
    },
    setGameFinished: (state, action) => {
      state.isFinished = true;
      state.winner = action.payload.winner;
    },
    clearGame: (state) => {
      state.state = null;
      state.events = [];
      state.privateState = null;
      state.isFinished = false;
      state.winner = null;
    }
  }
});

export const {
  setGameState,
  updateGameState,
  addEvent,
  addEvents,
  setPrivateState,
  setGameFinished,
  clearGame
} = gameSlice.actions;

export default gameSlice.reducer;

