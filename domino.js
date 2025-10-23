/**
 * Jeu Domino (version simplifiée)
 * 
 * Règles :
 * - 2 à 4 joueurs
 * - Jeu de dominos (0-6)
 * - Poser des dominos correspondant aux extrémités
 * - Premier à vider sa main gagne
 */

class Domino {
  constructor(playerIds) {
    this.playerIds = playerIds;
    this.currentPlayerIndex = 0;
    this.table = []; // Dominos posés sur la table
    this.hands = {}; // Mains privées des joueurs
    this.isFinished = false;
    this.winner = null;

    // Créer le jeu de dominos (0-6)
    const tiles = [];
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        tiles.push([i, j]);
      }
    }

    // Mélanger
    this.shuffle(tiles);

    // Distribuer (7 dominos par joueur)
    const tilesPerPlayer = 7;
    playerIds.forEach((playerId, index) => {
      this.hands[playerId] = tiles.slice(
        index * tilesPerPlayer,
        (index + 1) * tilesPerPlayer
      );
    });
  }

  /**
   * Mélange un tableau
   */
  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  /**
   * Retourne le joueur actuel
   */
  getCurrentPlayer() {
    return this.playerIds[this.currentPlayerIndex];
  }

  /**
   * Joue un domino
   */
  play(userId, payload) {
    if (userId !== this.getCurrentPlayer()) {
      return { error: 'Ce n\'est pas votre tour' };
    }

    const { tileIndex } = payload;
    const hand = this.hands[userId];

    if (tileIndex < 0 || tileIndex >= hand.length) {
      return { error: 'Domino invalide' };
    }

    const tile = hand[tileIndex];

    // Premier domino
    if (this.table.length === 0) {
      this.table.push(tile);
    } else {
      // Vérifier si le domino peut être posé
      const left = this.table[0][0];
      const right = this.table[this.table.length - 1][1];

      let placed = false;

      if (tile[0] === left || tile[1] === left) {
        // Poser à gauche
        this.table.unshift(tile[1] === left ? tile : [tile[1], tile[0]]);
        placed = true;
      } else if (tile[0] === right || tile[1] === right) {
        // Poser à droite
        this.table.push(tile[0] === right ? tile : [tile[1], tile[0]]);
        placed = true;
      }

      if (!placed) {
        return { error: 'Le domino ne correspond pas aux extrémités' };
      }
    }

    // Retirer le domino de la main
    hand.splice(tileIndex, 1);

    const events = [{
      type: 'tile_played',
      payload: { userId, tile }
    }];

    // Vérifier victoire
    if (hand.length === 0) {
      this.isFinished = true;
      this.winner = userId;
      events.push({ type: 'game_won', payload: { winner: userId } });
      
      return {
        ok: true,
        events,
        state: this.getPublicState(),
        result: { winner: userId }
      };
    }

    // Tour suivant
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playerIds.length;

    return {
      ok: true,
      events,
      state: this.getPublicState()
    };
  }

  /**
   * Retourne l'état public du jeu
   */
  getPublicState() {
    return {
      currentPlayer: this.getCurrentPlayer(),
      table: this.table,
      handsCounts: Object.fromEntries(
        Object.entries(this.hands).map(([id, hand]) => [id, hand.length])
      ),
      isFinished: this.isFinished,
      winner: this.winner
    };
  }

  /**
   * Retourne l'état privé pour un joueur (sa main)
   */
  getPrivateStateForPlayer(userId) {
    return {
      hand: this.hands[userId] || []
    };
  }
}

module.exports = { Domino };

