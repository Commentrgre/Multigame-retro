import { useState } from 'react';
import { useSelector } from 'react-redux';
import { sendGameAction, leaveRoom } from '../../api/socket';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { LogOut } from 'lucide-react';

const CHOICES = [
  { id: 'rock', name: 'Pierre', emoji: '🪨' },
  { id: 'paper', name: 'Feuille', emoji: '📄' },
  { id: 'scissors', name: 'Ciseaux', emoji: '✂️' }
];

export default function RPSGame() {
  const { userId } = useSelector(state => state.lobby);
  const gameState = useSelector(state => state.game.state);
  const events = useSelector(state => state.game.events);
  const [myChoice, setMyChoice] = useState(null);

  if (!gameState) {
    return <div className="text-white text-center">Chargement du jeu...</div>;
  }

  const handleChoice = (choiceId) => {
    if (!myChoice) {
      setMyChoice(choiceId);
      sendGameAction('play', { choice: choiceId });
    }
  };

  const handleLeave = () => {
    if (confirm('Êtes-vous sûr de vouloir quitter la partie ?')) {
      leaveRoom();
    }
  };

  const resetRound = () => {
    setMyChoice(null);
  };

  const playerIds = Object.keys(gameState.scores);
  const opponent = playerIds.find(id => id !== userId);

  return (
    <div className="space-y-6">
      {/* Scores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Vous</div>
          <div className="text-3xl font-bold text-white">{gameState.scores[userId]}</div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Manche</div>
          <div className="text-2xl font-bold text-white">{gameState.currentRound}</div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Adversaire</div>
          <div className="text-3xl font-bold text-white">{gameState.scores[opponent]}</div>
        </Card>
      </div>

      {/* Choix */}
      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-bold text-white mb-4">
          {gameState.waitingFor && gameState.waitingFor.length > 0
            ? `En attente de ${gameState.waitingFor.length} joueur(s)...`
            : 'Choisissez votre coup'}
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {CHOICES.map(choice => (
            <button
              key={choice.id}
              onClick={() => handleChoice(choice.id)}
              disabled={myChoice !== null}
              className={`p-6 rounded-lg transition-all border-2 ${
                myChoice === choice.id
                  ? 'border-green-400 bg-green-500/20'
                  : 'border-white/30 bg-white/10 hover:border-white/60'
              } disabled:opacity-50`}
            >
              <div className="text-4xl mb-2">{choice.emoji}</div>
              <div className="text-white font-bold text-sm">{choice.name}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Résultat */}
      {gameState.lastChoices && (
        <Card className="p-6 bg-white/10 border-white/20">
          <h3 className="text-lg font-bold text-white mb-4">Résultat</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl mb-2">
                {CHOICES.find(c => c.id === gameState.lastChoices[userId])?.emoji}
              </div>
              <div className="text-white/70">Votre choix</div>
            </div>
            <div className="flex items-center justify-center">
              <div className="text-2xl text-white/60">VS</div>
            </div>
            <div>
              <div className="text-3xl mb-2">
                {CHOICES.find(c => c.id === gameState.lastChoices[opponent])?.emoji}
              </div>
              <div className="text-white/70">Adversaire</div>
            </div>
          </div>
          {gameState.waitingFor && gameState.waitingFor.length === 0 && (
            <Button
              onClick={resetRound}
              className="w-full mt-4 bg-gradient-to-r from-purple-500 to-blue-500"
            >
              Manche suivante
            </Button>
          )}
        </Card>
      )}

      {/* Actions */}
      <Button
        onClick={handleLeave}
        variant="outline"
        className="w-full border-white/30 text-white hover:bg-white/10"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Quitter
      </Button>

      {/* Résultat final */}
      {gameState.isFinished && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400 rounded-lg p-6 text-center">
          <h2 className="text-3xl font-bold text-yellow-300 mb-2">🏆 Partie terminée !</h2>
          <p className="text-white text-lg">
            Gagnant: <span className="font-bold text-yellow-300">
              {gameState.winner === userId ? 'Vous' : 'Adversaire'}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

