/**
 * Store Redux
 * 
 * Configuration centrale du store avec Redux Toolkit
 */

import { configureStore } from '@reduxjs/toolkit';
import lobbyReducer from './slices/lobbySlice';
import roomReducer from './slices/roomSlice';
import gameReducer from './slices/gameSlice';

export const store = configureStore({
  reducer: {
    lobby: lobbyReducer,
    room: roomReducer,
    game: gameReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false // Pour Socket.IO
    })
});

export default store;

