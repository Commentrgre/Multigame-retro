/**
 * Serveur principal - Express + Socket.IO
 * 
 * Ce serveur gère :
 * - API REST pour lister les rooms
 * - WebSocket via Socket.IO pour le temps réel
 * - Servir le client React en production
 */

const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const { initDb } = require('./db');
const { setupSocket } = require('./socketManager');
const { RoomManager } = require('./rooms');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;

// Initialiser la base de données
initDb();

// Middleware
app.use(cors());
app.use(express.json());

// API REST
app.get('/api/rooms', (req, res) => {
  const rooms = RoomManager.getPublicRooms();
  res.json(rooms);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Servir le client React en production
const clientBuildPath = path.join(__dirname, '..', 'client', 'build');
app.use(express.static(clientBuildPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// Configurer Socket.IO
setupSocket(server);

// Démarrer le serveur
server.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📡 WebSocket prêt pour les connexions`);
  console.log(`🎮 Jeux disponibles : Ludo, Tic-Tac-Toe, Domino, Pierre-Feuille-Ciseaux`);
});

// Gestion des erreurs
process.on('uncaughtException', (err) => {
  console.error('❌ Erreur non capturée:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesse rejetée non gérée:', reason);
});

