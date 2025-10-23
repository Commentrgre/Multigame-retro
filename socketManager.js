/**
 * Gestionnaire Socket.IO
 * 
 * Gère tous les événements WebSocket :
 * - Connexion/déconnexion
 * - Création/join de rooms
 * - Actions de jeu
 * - Synchronisation d'état
 */

const { Server } = require('socket.io');
const { RoomManager, setIoRef, broadcastToRoom } = require('./rooms');
const { v4: uuidv4 } = require('uuid');

/**
 * Configure Socket.IO sur le serveur HTTP
 */
function setupSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  // Définir la référence IO pour les rooms
  setIoRef(io);

  // Gestion des connexions
  io.on('connection', (socket) => {
    console.log(`✅ Client connecté: ${socket.id}`);

    // Stocker les infos du client
    socket.userId = null;
    socket.currentRoom = null;

    /**
     * Événement: set_user
     * Le client s'identifie avec un userId (depuis localStorage ou nouveau)
     */
    socket.on('set_user', (data) => {
      const { userId, username } = data;
      
      if (!userId) {
        const newUserId = uuidv4();
        socket.userId = newUserId;
        socket.emit('user_set', { userId: newUserId, username: username || 'Joueur' });
      } else {
        socket.userId = userId;
        socket.emit('user_set', { userId, username });

        // Vérifier si le joueur était dans une room (reconnexion)
        const room = RoomManager.findRoomByPlayer(userId);
        if (room) {
          room.updatePlayerSocket(userId, socket.id);
          socket.join(room.id);
          socket.currentRoom = room.id;
          
          // Renvoyer l'état actuel
          socket.emit('room_joined', {
            room: room.getPublicInfo(),
            state: room.game ? room.game.getPublicState() : null
          });

          // Notifier les autres joueurs
          socket.to(room.id).emit('player_reconnected', { userId, username });
        }
      }
    });

    /**
     * Événement: create_room
     * Créer une nouvelle room
     */
    socket.on('create_room', (data) => {
      const { gameType, username, maxPlayers, isPrivate } = data;

      if (!socket.userId) {
        socket.emit('error', { message: 'Utilisateur non identifié' });
        return;
      }

      const room = RoomManager.createRoom(gameType, socket.userId, { maxPlayers, isPrivate });
      room.addPlayer(socket.userId, username, socket.id);
      
      socket.join(room.id);
      socket.currentRoom = room.id;

      socket.emit('room_created', { room: room.getPublicInfo() });
      
      console.log(`🎮 Room créée: ${room.id} (${gameType})`);
    });

    /**
     * Événement: join_room
     * Rejoindre une room existante
     */
    socket.on('join_room', (data) => {
      const { roomId, username } = data;

      if (!socket.userId) {
        socket.emit('error', { message: 'Utilisateur non identifié' });
        return;
      }

      const room = RoomManager.getRoom(roomId);
      if (!room) {
        socket.emit('error', { message: 'Room introuvable' });
        return;
      }

      const result = room.addPlayer(socket.userId, username, socket.id);
      if (result.error) {
        socket.emit('error', { message: result.error });
        return;
      }

      socket.join(roomId);
      socket.currentRoom = roomId;

      socket.emit('room_joined', { room: room.getPublicInfo() });
      socket.to(roomId).emit('player_joined', { userId: socket.userId, username });

      console.log(`👤 ${username} a rejoint la room ${roomId}`);
    });

    /**
     * Événement: leave_room
     * Quitter une room
     */
    socket.on('leave_room', () => {
      if (!socket.currentRoom) return;

      const room = RoomManager.getRoom(socket.currentRoom);
      if (room) {
        room.removePlayer(socket.userId);
        socket.to(socket.currentRoom).emit('player_left', { userId: socket.userId });

        // Supprimer la room si vide
        if (room.players.length === 0) {
          RoomManager.deleteRoom(room.id);
          console.log(`🗑️  Room supprimée: ${room.id}`);
        }
      }

      socket.leave(socket.currentRoom);
      socket.currentRoom = null;
      socket.emit('room_left');
    });

    /**
     * Événement: start_game
     * Démarrer la partie
     */
    socket.on('start_game', () => {
      if (!socket.currentRoom) {
        socket.emit('error', { message: 'Vous n\'êtes pas dans une room' });
        return;
      }

      const room = RoomManager.getRoom(socket.currentRoom);
      if (!room) {
        socket.emit('error', { message: 'Room introuvable' });
        return;
      }

      if (room.creatorId !== socket.userId) {
        socket.emit('error', { message: 'Seul le créateur peut démarrer la partie' });
        return;
      }

      const result = room.startGame();
      if (result.error) {
        socket.emit('error', { message: result.error });
        return;
      }

      broadcastToRoom(room.id, 'game_started', { state: result.state });
      console.log(`🎲 Partie démarrée dans la room ${room.id}`);
    });

    /**
     * Événement: game_action
     * Action de jeu (roll, move, play, etc.)
     */
    socket.on('game_action', (data) => {
      const { action, payload } = data;

      if (!socket.currentRoom) {
        socket.emit('error', { message: 'Vous n\'êtes pas dans une room' });
        return;
      }

      const room = RoomManager.getRoom(socket.currentRoom);
      if (!room || !room.isStarted) {
        socket.emit('error', { message: 'Partie non démarrée' });
        return;
      }

      const result = room.handleGameAction(socket.userId, action, payload || {});
      
      if (result.error) {
        socket.emit('error', { message: result.error });
        return;
      }

      // Broadcast le nouvel état à tous les joueurs
      if (result.state) {
        broadcastToRoom(room.id, 'game_update', { 
          state: result.state,
          events: result.events || []
        });
      }

      // Si la partie est terminée
      if (result.result) {
        broadcastToRoom(room.id, 'game_finished', { result: result.result });
        console.log(`🏆 Partie terminée dans la room ${room.id}`);
      }
    });

    /**
     * Événement: chat_message
     * Message de chat (optionnel)
     */
    socket.on('chat_message', (data) => {
      if (!socket.currentRoom) return;

      const { message } = data;
      const room = RoomManager.getRoom(socket.currentRoom);
      if (!room) return;

      const player = room.players.find(p => p.userId === socket.userId);
      if (!player) return;

      broadcastToRoom(room.id, 'chat_message', {
        userId: socket.userId,
        username: player.username,
        message,
        timestamp: Date.now()
      });
    });

    /**
     * Événement: disconnect
     * Déconnexion du client
     */
    socket.on('disconnect', () => {
      console.log(`❌ Client déconnecté: ${socket.id}`);

      if (socket.currentRoom) {
        const room = RoomManager.getRoom(socket.currentRoom);
        if (room) {
          // Ne pas retirer le joueur immédiatement (permet la reconnexion)
          socket.to(socket.currentRoom).emit('player_disconnected', { 
            userId: socket.userId 
          });

          // Retirer après un délai si pas de reconnexion
          setTimeout(() => {
            const stillInRoom = room.players.find(p => p.userId === socket.userId);
            if (stillInRoom && !stillInRoom.socketId) {
              room.removePlayer(socket.userId);
              socket.to(socket.currentRoom).emit('player_left', { userId: socket.userId });

              if (room.players.length === 0) {
                RoomManager.deleteRoom(room.id);
              }
            }
          }, 30000); // 30 secondes pour se reconnecter
        }
      }
    });
  });

  return io;
}

module.exports = { setupSocket };

