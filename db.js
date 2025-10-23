/**
 * Module de gestion de la base de données SQLite
 * 
 * Gère la persistance légère des données :
 * - Sessions utilisateurs
 * - Historique des parties
 * - Statistiques
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'multigame.db');
let db = null;

/**
 * Initialise la base de données et crée les tables si nécessaire
 */
function initDb() {
  db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('❌ Erreur lors de l\'ouverture de la base de données:', err);
      return;
    }
    console.log('✅ Base de données SQLite connectée');
  });

  // Créer les tables
  db.serialize(() => {
    // Table des utilisateurs
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT,
        created_at INTEGER
      )
    `);

    // Table des parties
    db.run(`
      CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        game_type TEXT,
        players TEXT,
        winner TEXT,
        started_at INTEGER,
        finished_at INTEGER,
        state TEXT
      )
    `);

    // Table des statistiques
    db.run(`
      CREATE TABLE IF NOT EXISTS stats (
        user_id TEXT,
        game_type TEXT,
        wins INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0,
        draws INTEGER DEFAULT 0,
        PRIMARY KEY (user_id, game_type)
      )
    `);
  });

  return db;
}

/**
 * Sauvegarde une partie terminée
 */
function saveGame(gameData) {
  return new Promise((resolve, reject) => {
    const { id, gameType, players, winner, startedAt, finishedAt, state } = gameData;
    
    db.run(
      `INSERT INTO games (id, game_type, players, winner, started_at, finished_at, state)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, gameType, JSON.stringify(players), winner, startedAt, finishedAt, JSON.stringify(state)],
      (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      }
    );
  });
}

/**
 * Récupère l'historique des parties d'un utilisateur
 */
function getUserGames(userId, limit = 10) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM games 
       WHERE players LIKE ? 
       ORDER BY finished_at DESC 
       LIMIT ?`,
      [`%${userId}%`, limit],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

/**
 * Met à jour les statistiques d'un joueur
 */
function updateStats(userId, gameType, result) {
  return new Promise((resolve, reject) => {
    const field = result === 'win' ? 'wins' : result === 'loss' ? 'losses' : 'draws';
    
    db.run(
      `INSERT INTO stats (user_id, game_type, ${field})
       VALUES (?, ?, 1)
       ON CONFLICT(user_id, game_type) 
       DO UPDATE SET ${field} = ${field} + 1`,
      [userId, gameType],
      (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      }
    );
  });
}

/**
 * Récupère les statistiques d'un joueur
 */
function getUserStats(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM stats WHERE user_id = ?`,
      [userId],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

/**
 * Ferme la connexion à la base de données
 */
function closeDb() {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('❌ Erreur lors de la fermeture de la base de données:', err);
      } else {
        console.log('✅ Base de données fermée');
      }
    });
  }
}

module.exports = {
  initDb,
  saveGame,
  getUserGames,
  updateStats,
  getUserStats,
  closeDb,
  getDb: () => db
};

