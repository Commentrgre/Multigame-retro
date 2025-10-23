/**
 * Jeu Pierre-Feuille-Ciseaux v2
 * 
 * Règles :
 * - 2 joueurs
 * - Best-of (premier à 3 victoires)
 * - Choix simultanés
 */

class RPS {
  constructor(playerIds) {
    if (playerIds.length !== 2) {
      throw new Error('Pierre-Feuille-Ciseaux nécessite exactement 2 joueurs');
    }

    this.playerIds = playerIds;
    this.scores = {
      [playerIds[0]]: 0,
      [playerIds[1]]: 0
    };
    this.currentRound = 1;
    this.choices = {};
    this.isFinished = false;
    this.winner = null;
    this.winningScore = 3;
  }

  /**
   * Retourne le joueur actuel (tous les joueurs jouent simultanément)
   */
  getCurrentPlayer() {
    return null; // Pas de tour spécifique
  }

  /**
   * Enregistre le choix d'un joueur
   */
  play(userId, payload) {
    if (this.isFinished) {
      return { error: 'La partie est terminée' };
    }

    if (!this.playerIds.includes(userId)) {
      return { error: 'Vous n\'êtes pas dans cette partie' };
    }

    const { choice } = payload;

    if (!['rock', 'paper', 'scissors'].includes(choice)) {
      return { error: 'Choix invalide' };
    }

    if (this.choices[userId]) {
      return { error: 'Vous avez déjà fait votre choix' };
    }

    this.choices[userId] = choice;

    const events = [{
      type: 'choice_made',
      payload: { userId }
    }];

    // Si tous les joueurs ont choisi
    if (Object.keys(this.choices).length === this.playerIds.length) {
      const roundResult = this.resolveRound();
      events.push(...roundResult.events);

      // Vérifier victoire
      for (const playerId of this.playerIds) {
        if (this.scores[playerId] >= this.winningScore) {
          this.isFinished = true;
          this.winner = playerId;
          events.push({ type: 'game_won', payload: { winner: playerId } });
          
          return {
            ok: true,
            events,
            state: this.getPublicState(),
            result: { winner: playerId }
          };
        }
      }

      // Nouveau round
      this.currentRound++;
      this.choices = {};
    }

    return {
      ok: true,
      events,
      state: this.getPublicState()
    };
  }

  /**
   * Résout un round
   */
  resolveRound() {
    const [player1, player2] = this.playerIds;
    const choice1 = this.choices[player1];
    const choice2 = this.choices[player2];

    const events = [{
      type: 'round_result',
      payload: {
        round: this.currentRound,
        choices: {
          [player1]: choice1,
          [player2]: choice2
        }
      }
    }];

    // Déterminer le gagnant
    if (choice1 === choice2) {
      events.push({ type: 'round_draw', payload: {} });
    } else if (
      (choice1 === 'rock' && choice2 === 'scissors') ||
      (choice1 === 'paper' && choice2 === 'rock') ||
      (choice1 === 'scissors' && choice2 === 'paper')
    ) {
      this.scores[player1]++;
      events.push({ type: 'round_won', payload: { winner: player1 } });
    } else {
      this.scores[player2]++;
      events.push({ type: 'round_won', payload: { winner: player2 } });
    }

    return { events };
  }

  /**
   * Retourne l'état public du jeu
   */
  getPublicState() {
    return {
      currentRound: this.currentRound,
      scores: this.scores,
      waitingFor: this.playerIds.filter(id => !this.choices[id]),
      isFinished: this.isFinished,
      winner: this.winner,
      lastChoices: Object.keys(this.choices).length === this.playerIds.length ? this.choices : null
    };
  }
}

module.exports = { RPS };

