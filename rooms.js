/**
 * Module de gestion des rooms (salles de jeu)
 * 
 * Gère :
 * - Création/suppression de rooms
 * - Ajout/retrait de joueurs
 * - Démarrage des parties
 * - État des jeux
 */

const { v4: uuidv4 } = require('uuid');

// Import des jeux
const { Ludo } = require('./games/ludo');
const { TicTacToe } = require('./games/tictactoe');
const { Domino } = require('./games/domino');
const { RPS } = require('./games/rps');

// Mapping des types de jeux vers leurs constructeurs
const GameConstructors = {
  ludo: Ludo,
  tictactoe: TicTacToe,
  domino: Domino,
  rps: RPS
};

// Référence à l'instance Socket.IO (sera définie par socketManager)
let ioRef = null;

/**
 * Classe représentant une room (salle de jeu)
 */
class Room {
  constructor(id, gameType, creatorId, options = {}) {
    this.id = id;
    this.gameType = gameType;
    this.creatorId = creatorId;
    this.players = [];
    this.maxPlayers = options.maxPlayers || 4;
    this.isPrivate = options.isPrivate || false;
    this.isStarted = false;
    this.game = null;
    this.createdAt = Date.now();
  }

  /**
   * Ajoute un joueur à la room
   */
  addPlayer(userId, username, socketId) {
    if (this.players.length >= this.maxPlayers) {
      return { error: 'Room pleine' };
    }

    if (this.players.find(p => p.userId === userId)) {
      return { error: 'Joueur déjà dans la room' };
    }

    this.players.push({ userId, username, socketId, joinedAt: Date.now() });
    return { ok: true };
  }

  /**
   * Retire un joueur de la room
   */
  removePlayer(userId) {
    const index = this.players.findIndex(p => p.userId === userId);
    if (index !== -1) {
      this.players.splice(index, 1);
      return { ok: true };
    }
    return { error: 'Joueur non trouvé' };
  }

  /**
   * Met à jour le socketId d'un joueur (reconnexion)
   */
  updatePlayerSocket(userId, socketId) {
    const player = this.players.find(p => p.userId === userId);
    if (player) {
      player.socketId = socketId;
      return { ok: true };
    }
    return { error: 'Joueur non trouvé' };
  }

  /**
   * Démarre la partie
   */
  startGame() {
    if (this.isStarted) {
      return { error: 'Partie déjà démarrée' };
    }

    if (this.players.length < 2) {
      return { error: 'Pas assez de joueurs' };
    }

    const GameClass = GameConstructors[this.gameType];
    if (!GameClass) {
      return { error: 'Type de jeu inconnu: ' + this.gameType };
    }

    const playerIds = this.players.map(p => p.userId);
    this.game = new GameClass(playerIds);
    this.isStarted = true;

    // Si le jeu supporte les états privés (comme Domino), envoyer à chaque joueur
    if (this.game.getPrivateStateForPlayer) {
      for (const p of this.players) {
        const privateState = this.game.getPrivateStateForPlayer(p.userId);
        if (p.socketId && ioRef) {
          ioRef.to(p.socketId).emit('private_state', { state: privateState });
        }
      }
    }

    return { ok: true, state: this.game.getPublicState() };
  }

  /**
   * Traite une action de jeu
   */
  handleGameAction(userId, action, payload) {
    if (!this.isStarted || !this.game) {
      return { error: 'Partie non démarrée' };
    }

    // Vérifier que c'est le tour du joueur
    const currentPlayer = this.game.getCurrentPlayer ? this.game.getCurrentPlayer() : null;
    if (currentPlayer && currentPlayer !== userId) {
      return { error: 'Ce n\'est pas votre tour' };
    }

    // Déléguer au jeu
    let result;
    switch (action) {
      case 'roll':
        result = this.game.rollDice ? this.game.rollDice(userId) : { error: 'Action non supportée' };
        break;
      case 'move':
        result = this.game.movePawn ? this.game.movePawn(userId, payload.pawnIndex, payload.steps) : { error: 'Action non supportée' };
        break;
      case 'play':
        result = this.game.play ? this.game.play(userId, payload) : { error: 'Action non supportée' };
        break;
      default:
        result = { error: 'Action inconnue' };
    }

    return result;
  }

  /**
   * Retourne l'état public de la room
   */
  getPublicInfo() {
    return {
      id: this.id,
      gameType: this.gameType,
      players: this.players.map(p => ({ userId: p.userId, username: p.username })),
      maxPlayers: this.maxPlayers,
      isPrivate: this.isPrivate,
      isStarted: this.isStarted,
      createdAt: this.createdAt
    };
  }
}

/**
 * Gestionnaire global des rooms
 */
class RoomManagerClass {
  constructor() {
    this.rooms = new Map();
  }

  /**
   * Crée une nouvelle room
   */
  createRoom(gameType, creatorId, options = {}) {
    const roomId = uuidv4();
    const room = new Room(roomId, gameType, creatorId, options);
    this.rooms.set(roomId, room);
    return room;
  }

  /**
   * Récupère une room par son ID
   */
  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  /**
   * Supprime une room
   */
  deleteRoom(roomId) {
    return this.rooms.delete(roomId);
  }

  /**
   * Retourne toutes les rooms publiques
   */
  getPublicRooms() {
    const publicRooms = [];
    for (const room of this.rooms.values()) {
      if (!room.isPrivate) {
        publicRooms.push(room.getPublicInfo());
      }
    }
    return publicRooms;
  }

  /**
   * Trouve la room d'un joueur
   */
  findRoomByPlayer(userId) {
    for (const room of this.rooms.values()) {
      if (room.players.find(p => p.userId === userId)) {
        return room;
      }
    }
    return null;
  }

  /**
   * Nettoie les rooms vides
   */
  cleanupEmptyRooms() {
    for (const [roomId, room] of this.rooms.entries()) {
      if (room.players.length === 0 && Date.now() - room.createdAt > 3600000) {
        // Supprimer les rooms vides de plus d'1 heure
        this.rooms.delete(roomId);
      }
    }
  }
}

// Instance singleton
const RoomManager = new RoomManagerClass();

/**
 * Définit la référence à Socket.IO
 */
function setIoRef(io) {
  ioRef = io;
}

/**
 * Broadcast un événement à tous les joueurs d'une room
 */
function broadcastToRoom(roomId, event, data) {
  if (ioRef) {
    ioRef.to(roomId).emit(event, data);
  }
}

// Nettoyage périodique des rooms vides
setInterval(() => {
  RoomManager.cleanupEmptyRooms();
}, 600000); // Toutes les 10 minutes

module.exports = {
  Room,
  RoomManager,
  setIoRef,
  broadcastToRoom
};

