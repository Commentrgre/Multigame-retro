/**
 * Module Socket.IO Client
 * 
 * Gère la connexion WebSocket et les événements
 */

import { io } from 'socket.io-client';
import store from '../store/store';
import {
  setUser,
  setConnected,
  setError,
  setRooms
} from '../store/slices/lobbySlice';
import {
  setRoom,
  addPlayer,
  removePlayer,
  setGameStarted,
  addMessage,
  clearRoom
} from '../store/slices/roomSlice';
import {
  setGameState,
  addEvent,
  addEvents,
  setPrivateState,
  setGameFinished,
  clearGame
} from '../store/slices/gameSlice';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000';

let socket = null;

/**
 * Initialise la connexion Socket.IO
 */
export function initSocket() {
  if (socket) return socket;

  socket = io(SERVER_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5
  });

  // Événements de connexion
  socket.on('connect', () => {
    console.log('✅ Connecté au serveur');
    store.dispatch(setConnected(true));

    // S'identifier avec userId stocké ou demander un nouveau
    const state = store.getState();
    const userId = state.lobby.userId;
    const username = state.lobby.username;

    socket.emit('set_user', { userId, username });
  });

  socket.on('disconnect', () => {
    console.log('❌ Déconnecté du serveur');
    store.dispatch(setConnected(false));
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Erreur de connexion:', error);
    store.dispatch(setError('Impossible de se connecter au serveur'));
  });

  // Événements utilisateur
  socket.on('user_set', (data) => {
    console.log('👤 Utilisateur défini:', data);
    store.dispatch(setUser(data));
  });

  // Événements room
  socket.on('room_created', (data) => {
    console.log('🎮 Room créée:', data);
    store.dispatch(setRoom(data.room));
  });

  socket.on('room_joined', (data) => {
    console.log('👤 Room rejointe:', data);
    store.dispatch(setRoom(data.room));
    if (data.state) {
      store.dispatch(setGameState(data.state));
    }
  });

  socket.on('room_left', () => {
    console.log('👋 Room quittée');
    store.dispatch(clearRoom());
    store.dispatch(clearGame());
  });

  socket.on('player_joined', (data) => {
    console.log('👤 Joueur rejoint:', data);
    store.dispatch(addPlayer(data));
    store.dispatch(addEvent({
      type: 'player_joined',
      payload: data,
      timestamp: Date.now()
    }));
  });

  socket.on('player_left', (data) => {
    console.log('👋 Joueur parti:', data);
    store.dispatch(removePlayer(data.userId));
    store.dispatch(addEvent({
      type: 'player_left',
      payload: data,
      timestamp: Date.now()
    }));
  });

  socket.on('player_disconnected', (data) => {
    console.log('⚠️ Joueur déconnecté:', data);
    store.dispatch(addEvent({
      type: 'player_disconnected',
      payload: data,
      timestamp: Date.now()
    }));
  });

  socket.on('player_reconnected', (data) => {
    console.log('✅ Joueur reconnecté:', data);
    store.dispatch(addEvent({
      type: 'player_reconnected',
      payload: data,
      timestamp: Date.now()
    }));
  });

  // Événements de jeu
  socket.on('game_started', (data) => {
    console.log('🎲 Partie démarrée:', data);
    store.dispatch(setGameStarted(true));
    store.dispatch(setGameState(data.state));
    store.dispatch(addEvent({
      type: 'game_started',
      payload: {},
      timestamp: Date.now()
    }));
  });

  socket.on('game_update', (data) => {
    console.log('🔄 Mise à jour du jeu:', data);
    store.dispatch(setGameState(data.state));
    if (data.events) {
      store.dispatch(addEvents(data.events.map(e => ({
        ...e,
        timestamp: Date.now()
      }))));
    }
  });

  socket.on('game_finished', (data) => {
    console.log('🏆 Partie terminée:', data);
    store.dispatch(setGameFinished(data.result));
    store.dispatch(addEvent({
      type: 'game_finished',
      payload: data.result,
      timestamp: Date.now()
    }));
  });

  socket.on('private_state', (data) => {
    console.log('🔒 État privé reçu:', data);
    store.dispatch(setPrivateState(data.state));
  });

  // Chat
  socket.on('chat_message', (data) => {
    console.log('💬 Message:', data);
    store.dispatch(addMessage(data));
  });

  // Erreurs
  socket.on('error', (data) => {
    console.error('❌ Erreur:', data);
    store.dispatch(setError(data.message));
  });

  return socket;
}

/**
 * Retourne l'instance Socket.IO
 */
export function getSocket() {
  if (!socket) {
    return initSocket();
  }
  return socket;
}

/**
 * Crée une room
 */
export function createRoom(gameType, username, options = {}) {
  const socket = getSocket();
  socket.emit('create_room', {
    gameType,
    username,
    ...options
  });
}

/**
 * Rejoint une room
 */
export function joinRoom(roomId, username) {
  const socket = getSocket();
  socket.emit('join_room', { roomId, username });
}

/**
 * Quitte une room
 */
export function leaveRoom() {
  const socket = getSocket();
  socket.emit('leave_room');
}

/**
 * Démarre la partie
 */
export function startGame() {
  const socket = getSocket();
  socket.emit('start_game');
}

/**
 * Envoie une action de jeu
 */
export function sendGameAction(action, payload = {}) {
  const socket = getSocket();
  socket.emit('game_action', { action, payload });
}

/**
 * Envoie un message de chat
 */
export function sendChatMessage(message) {
  const socket = getSocket();
  socket.emit('chat_message', { message });
}

/**
 * Récupère la liste des rooms
 */
export async function fetchRooms() {
  try {
    const response = await fetch(`${SERVER_URL}/api/rooms`);
    const rooms = await response.json();
    store.dispatch(setRooms(rooms));
    return rooms;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des rooms:', error);
    store.dispatch(setError('Impossible de récupérer la liste des rooms'));
    return [];
  }
}

export default {
  initSocket,
  getSocket,
  createRoom,
  joinRoom,
  leaveRoom,
  startGame,
  sendGameAction,
  sendChatMessage,
  fetchRooms
};

