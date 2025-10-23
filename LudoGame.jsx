import { useState } from 'react';
import { useSelector } from 'react-redux';
import { sendGameAction, leaveRoom } from '../../api/socket';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Dice6, LogOut } from 'lucide-react';
import '../../App.css';

const BOARD_SIZE = 52;
const COLORS = { red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308' };

export default function LudoGame() {
  const { userId, username } = useSelector(state => state.lobby);
  const gameState = useSelector(state => state.game.state);
  const events = useSelector(state => state.game.events);
  const [selectedPawn, setSelectedPawn] = useState(null);

  if (!gameState) {
    return <div className="text-white text-center">Chargement du jeu...</div>;
  }

  const currentPlayer = gameState.currentPlayer;
  const isMyTurn = currentPlayer === userId;
  const myColor = gameState.players.find(p => p.id === userId)?.color;
  const myPawns = gameState.pawns[userId]?.pieces || [];

  const handleRoll = () => {
    if (isMyTurn && !gameState.lastRoll) {
      sendGameAction('roll', {});
    }
  };

  const handleMovePawn = (pawnIndex) => {
    if (!isMyTurn || !gameState.lastRoll) return;
    
    if (selectedPawn === pawnIndex) {
      setSelectedPawn(null);
    } else {
      setSelectedPawn(pawnIndex);
      sendGameAction('move', { pawnIndex, steps: gameState.lastRoll });
      setSelectedPawn(null);
    }
  };

  const handleLeave = () => {
    if (confirm('Êtes-vous sûr de vouloir quitter la partie ?')) {
      leaveRoom();
    }
  };

  return (
    <div className="space-y-6">
      {/* Infos du jeu */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Tour actuel</div>
          <div className="text-2xl font-bold text-white">
            {gameState.players.find(p => p.id === currentPlayer)?.color.toUpperCase()}
          </div>
          <div className="text-xs text-white/50 mt-1">
            {isMyTurn ? '✅ Votre tour' : '⏳ En attente'}
          </div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Dé</div>
          <div className="text-3xl font-bold text-white">
            {gameState.lastRoll || '?'}
          </div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Statut</div>
          <div className="text-lg font-bold text-white">
            {gameState.isFinished ? '🏆 Terminé' : '🎮 En cours'}
          </div>
        </Card>
      </div>

      {/* Plateau de jeu simplifié */}
      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">Plateau de jeu</h3>
        <div className="bg-gradient-to-br from-yellow-100 to-orange-100 rounded-lg p-4 aspect-square flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-700 font-bold mb-4">Jeu Ludo</p>
            <div className="grid grid-cols-4 gap-2">
              {gameState.players.map((player, idx) => (
                <div key={player.id} className="text-center">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: COLORS[player.color] }}
                  >
                    {player.color[0].toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-700 mt-1">
                    {gameState.pawns[player.id]?.pieces.filter(p => p.finished).length}/4
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Pions du joueur */}
      {myColor && (
        <Card className="p-6 bg-white/10 border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">Vos pions</h3>
          <div className="grid grid-cols-4 gap-4">
            {myPawns.map((pawn, idx) => (
              <button
                key={idx}
                onClick={() => handleMovePawn(idx)}
                className={`p-4 rounded-lg transition-all ${
                  pawn.finished
                    ? 'bg-green-500/20 border-2 border-green-400'
                    : pawn.position === -1
                    ? 'bg-gray-500/20 border-2 border-gray-400'
                    : 'bg-blue-500/20 border-2 border-blue-400 hover:border-blue-300'
                } ${selectedPawn === idx ? 'ring-2 ring-yellow-400' : ''}`}
                disabled={!isMyTurn || !gameState.lastRoll}
              >
                <div className="text-2xl mb-2">
                  {pawn.finished ? '✅' : pawn.position === -1 ? '🏠' : '🎯'}
                </div>
                <div className="text-xs text-white/70">
                  {pawn.finished ? 'Terminé' : pawn.position === -1 ? 'Base' : `Pos: ${pawn.position}`}
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <Button
          onClick={handleRoll}
          disabled={!isMyTurn || gameState.lastRoll !== null}
          className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
        >
          <Dice6 className="w-4 h-4 mr-2" />
          Lancer le dé
        </Button>
        <Button
          onClick={handleLeave}
          variant="outline"
          className="border-white/30 text-white hover:bg-white/10"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Quitter
        </Button>
      </div>

      {/* Événements */}
      <Card className="p-4 bg-black/30 border-white/20 max-h-48 overflow-y-auto">
        <h4 className="text-sm font-bold text-white/80 mb-2">Événements</h4>
        <div className="space-y-1">
          {events.slice(0, 20).map((event, idx) => (
            <div key={idx} className="text-xs text-white/60">
              <span className="text-white/80">{event.type}</span>
              {event.payload && ` - ${JSON.stringify(event.payload).substring(0, 50)}`}
            </div>
          ))}
        </div>
      </Card>

      {/* Gagnant */}
      {gameState.isFinished && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400 rounded-lg p-6 text-center">
          <h2 className="text-3xl font-bold text-yellow-300 mb-2">🏆 Partie terminée !</h2>
          <p className="text-white text-lg">
            Gagnant: <span className="font-bold text-yellow-300">
              {gameState.players.find(p => p.id === gameState.winner)?.color.toUpperCase()}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

