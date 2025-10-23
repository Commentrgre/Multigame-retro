/**
 * Jeu Tic-Tac-Toe (Morpion)
 * 
 * Règles :
 * - 2 joueurs
 * - Grille 3x3
 * - Aligner 3 symboles pour gagner
 */

class TicTacToe {
  constructor(playerIds) {
    if (playerIds.length !== 2) {
      throw new Error('Tic-Tac-Toe nécessite exactement 2 joueurs');
    }

    this.playerIds = playerIds;
    this.currentPlayerIndex = 0;
    this.board = Array(9).fill(null); // Grille 3x3 linéarisée
    this.isFinished = false;
    this.winner = null;
    this.isDraw = false;

    // Symboles des joueurs
    this.symbols = {
      [playerIds[0]]: 'X',
      [playerIds[1]]: 'O'
    };
  }

  /**
   * Retourne le joueur actuel
   */
  getCurrentPlayer() {
    return this.playerIds[this.currentPlayerIndex];
  }

  /**
   * Joue un coup
   */
  play(userId, payload) {
    if (userId !== this.getCurrentPlayer()) {
      return { error: 'Ce n\'est pas votre tour' };
    }

    if (this.isFinished) {
      return { error: 'La partie est terminée' };
    }

    const { position } = payload;

    if (position < 0 || position > 8) {
      return { error: 'Position invalide' };
    }

    if (this.board[position] !== null) {
      return { error: 'Case déjà occupée' };
    }

    // Placer le symbole
    this.board[position] = this.symbols[userId];

    const events = [{
      type: 'move_played',
      payload: { userId, position, symbol: this.symbols[userId] }
    }];

    // Vérifier victoire
    if (this.checkWin()) {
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

    // Vérifier match nul
    if (this.board.every(cell => cell !== null)) {
      this.isFinished = true;
      this.isDraw = true;
      events.push({ type: 'game_draw', payload: {} });
      
      return {
        ok: true,
        events,
        state: this.getPublicState(),
        result: { draw: true }
      };
    }

    // Tour suivant
    this.currentPlayerIndex = 1 - this.currentPlayerIndex;

    return {
      ok: true,
      events,
      state: this.getPublicState()
    };
  }

  /**
   * Vérifie s'il y a un gagnant
   */
  checkWin() {
    const winPatterns = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Lignes
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colonnes
      [0, 4, 8], [2, 4, 6]             // Diagonales
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (this.board[a] && 
          this.board[a] === this.board[b] && 
          this.board[a] === this.board[c]) {
        return true;
      }
    }

    return false;
  }

  /**
   * Retourne l'état public du jeu
   */
  getPublicState() {
    return {
      currentPlayer: this.getCurrentPlayer(),
      board: this.board,
      isFinished: this.isFinished,
      winner: this.winner,
      isDraw: this.isDraw,
      players: this.playerIds.map(id => ({
        id,
        symbol: this.symbols[id]
      }))
    };
  }
}

module.exports = { TicTacToe };

