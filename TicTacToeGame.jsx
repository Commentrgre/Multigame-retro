import { useSelector } from 'react-redux';
import { sendGameAction, leaveRoom } from '../../api/socket';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { LogOut } from 'lucide-react';

export default function TicTacToeGame() {
  const { userId } = useSelector(state => state.lobby);
  const gameState = useSelector(state => state.game.state);
  const events = useSelector(state => state.game.events);

  if (!gameState) {
    return <div className="text-white text-center">Chargement du jeu...</div>;
  }

  const isMyTurn = gameState.currentPlayer === userId;
  const mySymbol = gameState.players.find(p => p.id === userId)?.symbol;

  const handleCellClick = (position) => {
    if (!isMyTurn || gameState.board[position]) return;
    sendGameAction('play', { position });
  };

  const handleLeave = () => {
    if (confirm('Êtes-vous sûr de vouloir quitter la partie ?')) {
      leaveRoom();
    }
  };

  return (
    <div className="space-y-6">
      {/* Infos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Tour actuel</div>
          <div className="text-2xl font-bold text-white">
            {gameState.players.find(p => p.id === gameState.currentPlayer)?.symbol}
          </div>
          <div className="text-xs text-white/50 mt-1">
            {isMyTurn ? '✅ Votre tour' : '⏳ En attente'}
          </div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Vous jouez</div>
          <div className="text-3xl font-bold text-white">{mySymbol}</div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Statut</div>
          <div className="text-lg font-bold text-white">
            {gameState.isDraw ? '🤝 Match nul' : gameState.isFinished ? '🏆 Terminé' : '🎮 En cours'}
          </div>
        </Card>
      </div>

      {/* Grille de jeu */}
      <Card className="p-6 bg-white/10 border-white/20">
        <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
          {gameState.board.map((cell, idx) => (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              disabled={!isMyTurn || gameState.isFinished || cell !== null}
              className="aspect-square bg-gradient-to-br from-purple-500/30 to-blue-500/30 border-2 border-white/30 rounded-lg text-4xl font-bold text-white hover:border-white/60 hover:bg-purple-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cell}
            </button>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <Button
        onClick={handleLeave}
        variant="outline"
        className="w-full border-white/30 text-white hover:bg-white/10"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Quitter
      </Button>

      {/* Événements */}
      <Card className="p-4 bg-black/30 border-white/20 max-h-48 overflow-y-auto">
        <h4 className="text-sm font-bold text-white/80 mb-2">Événements</h4>
        <div className="space-y-1">
          {events.slice(0, 20).map((event, idx) => (
            <div key={idx} className="text-xs text-white/60">
              <span className="text-white/80">{event.type}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Résultat */}
      {gameState.isFinished && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400 rounded-lg p-6 text-center">
          <h2 className="text-3xl font-bold text-yellow-300 mb-2">
            {gameState.isDraw ? '🤝 Match nul !' : '🏆 Partie terminée !'}
          </h2>
          {!gameState.isDraw && (
            <p className="text-white text-lg">
              Gagnant: <span className="font-bold text-yellow-300">
                {gameState.players.find(p => p.id === gameState.winner)?.symbol}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

