/**
 * Jeu Ludo - Logique complète
 * 
 * Règles :
 * - 2 à 4 joueurs
 * - 4 pions par joueur
 * - Sortir un pion nécessite un 6
 * - Capturer un pion ennemi le renvoie à la base
 * - Safe zones autour des départs
 * - Victoire : tous les pions au home
 */

class Ludo {
  constructor(playerIds) {
    this.playerIds = playerIds.slice(0, 4); // Max 4 joueurs
    this.colors = ['red', 'blue', 'green', 'yellow'];
    this.currentPlayerIndex = 0;
    this.lastRoll = null;
    this.canMove = false;
    this.isFinished = false;
    this.winner = null;

    // Configuration du plateau
    this.boardSize = 52; // Cases sur le plateau principal
    this.homePathLength = 6; // Cases du chemin vers le home

    // Positions de départ sur le plateau pour chaque couleur
    this.startPositions = {
      red: 0,
      blue: 13,
      green: 26,
      yellow: 39
    };

    // Safe zones (cases sûres où on ne peut pas être capturé)
    this.safeZones = [0, 8, 13, 21, 26, 34, 39, 47];

    // Initialiser les pions de chaque joueur
    this.pawns = {};
    this.playerIds.forEach((playerId, index) => {
      const color = this.colors[index];
      this.pawns[playerId] = {
        color,
        pieces: [
          { id: 0, position: -1, inHome: false, finished: false }, // -1 = dans la base
          { id: 1, position: -1, inHome: false, finished: false },
          { id: 2, position: -1, inHome: false, finished: false },
          { id: 3, position: -1, inHome: false, finished: false }
        ]
      };
    });
  }

  /**
   * Retourne le joueur actuel
   */
  getCurrentPlayer() {
    return this.playerIds[this.currentPlayerIndex];
  }

  /**
   * Lance le dé
   */
  rollDice(userId) {
    if (userId !== this.getCurrentPlayer()) {
      return { error: 'Ce n\'est pas votre tour' };
    }

    if (this.canMove) {
      return { error: 'Vous devez d\'abord déplacer un pion' };
    }

    const roll = Math.floor(Math.random() * 6) + 1;
    this.lastRoll = roll;
    this.canMove = true;

    // Vérifier si le joueur peut bouger
    const canMakeMove = this.hasValidMoves(userId, roll);
    
    const events = [{ 
      type: 'dice_rolled', 
      payload: { userId, roll } 
    }];

    if (!canMakeMove) {
      // Pas de mouvement possible, passer au joueur suivant
      this.nextTurn();
      events.push({ 
        type: 'no_valid_moves', 
        payload: { userId } 
      });
    }

    return { 
      ok: true, 
      events,
      state: this.getPublicState() 
    };
  }

  /**
   * Vérifie si le joueur a des mouvements valides
   */
  hasValidMoves(userId, roll) {
    const playerPawns = this.pawns[userId].pieces;

    // Si on a un 6, on peut toujours sortir un pion de la base
    if (roll === 6) {
      const inBase = playerPawns.some(p => p.position === -1 && !p.finished);
      if (inBase) return true;
    }

    // Vérifier si on peut déplacer un pion sur le plateau
    for (const pawn of playerPawns) {
      if (pawn.position >= 0 && !pawn.finished) {
        const newPos = this.calculateNewPosition(userId, pawn, roll);
        if (newPos !== null) return true;
      }
    }

    return false;
  }

  /**
   * Déplace un pion
   */
  movePawn(userId, pawnIndex, steps) {
    if (userId !== this.getCurrentPlayer()) {
      return { error: 'Ce n\'est pas votre tour' };
    }

    if (!this.canMove) {
      return { error: 'Vous devez d\'abord lancer le dé' };
    }

    if (steps !== this.lastRoll) {
      return { error: 'Le nombre de cases doit correspondre au dé' };
    }

    const playerPawns = this.pawns[userId].pieces;
    const pawn = playerPawns[pawnIndex];

    if (!pawn) {
      return { error: 'Pion invalide' };
    }

    if (pawn.finished) {
      return { error: 'Ce pion a déjà terminé' };
    }

    const events = [];

    // Sortir un pion de la base (nécessite un 6)
    if (pawn.position === -1) {
      if (steps !== 6) {
        return { error: 'Vous devez faire un 6 pour sortir de la base' };
      }

      const startPos = this.startPositions[this.pawns[userId].color];
      
      // Vérifier si la case de départ est occupée par un de nos pions
      const blocking = this.findPawnAtPosition(userId, startPos);
      if (blocking && blocking.userId === userId) {
        return { error: 'Votre propre pion bloque la sortie' };
      }

      pawn.position = startPos;
      events.push({ 
        type: 'pawn_entered', 
        payload: { userId, pawnIndex, position: startPos } 
      });

      // Capturer un pion ennemi si présent
      if (blocking && blocking.userId !== userId) {
        this.capturePawn(blocking.userId, blocking.pawnIndex);
        events.push({ 
          type: 'pawn_captured', 
          payload: { 
            capturedBy: userId, 
            capturedPlayer: blocking.userId, 
            capturedPawn: blocking.pawnIndex 
          } 
        });
      }
    } else {
      // Déplacer un pion sur le plateau
      const newPos = this.calculateNewPosition(userId, pawn, steps);
      
      if (newPos === null) {
        return { error: 'Mouvement invalide' };
      }

      if (newPos === 'finished') {
        pawn.finished = true;
        events.push({ 
          type: 'pawn_finished', 
          payload: { userId, pawnIndex } 
        });
      } else if (typeof newPos === 'string' && newPos.startsWith('home:')) {
        // Dans le chemin vers le home
        pawn.inHome = true;
        pawn.position = parseInt(newPos.split(':')[1]);
        events.push({ 
          type: 'pawn_moved', 
          payload: { userId, pawnIndex, position: pawn.position, inHome: true } 
        });
      } else {
        // Sur le plateau principal
        const oldPos = pawn.position;
        pawn.position = newPos;
        events.push({ 
          type: 'pawn_moved', 
          payload: { userId, pawnIndex, from: oldPos, to: newPos } 
        });

        // Vérifier capture (sauf safe zones)
        if (!this.safeZones.includes(newPos)) {
          const blocking = this.findPawnAtPosition(userId, newPos);
          if (blocking && blocking.userId !== userId) {
            this.capturePawn(blocking.userId, blocking.pawnIndex);
            events.push({ 
              type: 'pawn_captured', 
              payload: { 
                capturedBy: userId, 
                capturedPlayer: blocking.userId, 
                capturedPawn: blocking.pawnIndex 
              } 
            });
          }
        }
      }
    }

    this.canMove = false;

    // Vérifier victoire
    if (this.checkWin(userId)) {
      this.isFinished = true;
      this.winner = userId;
      events.push({ 
        type: 'game_won', 
        payload: { winner: userId } 
      });
      
      return { 
        ok: true, 
        events, 
        state: this.getPublicState(),
        result: { winner: userId }
      };
    }

    // Si on a fait un 6, on peut rejouer
    if (steps === 6) {
      this.lastRoll = null;
      events.push({ 
        type: 'extra_turn', 
        payload: { userId } 
      });
    } else {
      this.nextTurn();
    }

    return { 
      ok: true, 
      events, 
      state: this.getPublicState() 
    };
  }

  /**
   * Calcule la nouvelle position d'un pion
   */
  calculateNewPosition(userId, pawn, steps) {
    const color = this.pawns[userId].color;
    const startPos = this.startPositions[color];

    if (pawn.inHome) {
      // Dans le chemin vers le home
      const newHomePos = pawn.position + steps;
      if (newHomePos > this.homePathLength) {
        return null; // Dépassement
      }
      if (newHomePos === this.homePathLength) {
        return 'finished';
      }
      return `home:${newHomePos}`;
    }

    // Sur le plateau principal
    let distanceFromStart = (pawn.position - startPos + this.boardSize) % this.boardSize;
    distanceFromStart += steps;

    // Vérifier si on entre dans le chemin vers le home
    if (distanceFromStart >= this.boardSize) {
      const homePos = distanceFromStart - this.boardSize;
      if (homePos > this.homePathLength) {
        return null; // Dépassement
      }
      if (homePos === this.homePathLength) {
        return 'finished';
      }
      return `home:${homePos}`;
    }

    return (startPos + distanceFromStart) % this.boardSize;
  }

  /**
   * Trouve un pion à une position donnée
   */
  findPawnAtPosition(excludeUserId, position) {
    for (const [userId, data] of Object.entries(this.pawns)) {
      if (userId === excludeUserId) continue;
      
      for (let i = 0; i < data.pieces.length; i++) {
        const pawn = data.pieces[i];
        if (pawn.position === position && !pawn.inHome && !pawn.finished) {
          return { userId, pawnIndex: i };
        }
      }
    }
    return null;
  }

  /**
   * Capture un pion (le renvoie à la base)
   */
  capturePawn(userId, pawnIndex) {
    this.pawns[userId].pieces[pawnIndex].position = -1;
    this.pawns[userId].pieces[pawnIndex].inHome = false;
  }

  /**
   * Vérifie si un joueur a gagné
   */
  checkWin(userId) {
    return this.pawns[userId].pieces.every(p => p.finished);
  }

  /**
   * Passe au tour suivant
   */
  nextTurn() {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playerIds.length;
    this.lastRoll = null;
    this.canMove = false;
  }

  /**
   * Retourne l'état public du jeu
   */
  getPublicState() {
    return {
      currentPlayer: this.getCurrentPlayer(),
      lastRoll: this.lastRoll,
      canMove: this.canMove,
      pawns: this.pawns,
      isFinished: this.isFinished,
      winner: this.winner,
      players: this.playerIds.map((id, index) => ({
        id,
        color: this.colors[index]
      }))
    };
  }
}

module.exports = { Ludo };

