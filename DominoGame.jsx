import { useSelector } from 'react-redux';
import { sendGameAction, leaveRoom } from '../../api/socket';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { LogOut } from 'lucide-react';

export default function DominoGame() {
  const { userId } = useSelector(state => state.lobby);
  const gameState = useSelector(state => state.game.state);
  const privateState = useSelector(state => state.game.privateState);
  const events = useSelector(state => state.game.events);

  if (!gameState) {
    return <div className="text-white text-center">Chargement du jeu...</div>;
  }

  const isMyTurn = gameState.currentPlayer === userId;
  const myHand = privateState?.hand || [];

  const handlePlayTile = (tileIndex) => {
    if (!isMyTurn) return;
    sendGameAction('play', { tileIndex });
  };

  const handleLeave = () => {
    if (confirm('Êtes-vous sûr de vouloir quitter la partie ?')) {
      leaveRoom();
    }
  };

  return (
    <div className="space-y-6">
      {/* Infos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Tour actuel</div>
          <div className="text-white font-bold">{gameState.currentPlayer === userId ? 'Vous' : 'Adversaire'}</div>
          <div className="text-xs text-white/50 mt-1">
            {isMyTurn ? '✅ Votre tour' : '⏳ En attente'}
          </div>
        </Card>

        <Card className="p-4 bg-white/10 border-white/20">
          <div className="text-sm text-white/60">Statut</div>
          <div className="text-lg font-bold text-white">
            {gameState.isFinished ? '🏆 Terminé' : '🎮 En cours'}
          </div>
        </Card>
      </div>

      {/* Table */}
      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-bold text-white mb-4">Table</h3>
        <div className="bg-green-900/30 rounded-lg p-4 min-h-20 flex items-center justify-center">
          <div className="flex gap-2 flex-wrap justify-center">
            {gameState.table && gameState.table.length > 0 ? (
              gameState.table.map((tile, idx) => (
                <div
                  key={idx}
                  className="bg-yellow-600 border-2 border-yellow-800 rounded px-3 py-2 text-white font-bold"
                >
                  [{tile[0]}|{tile[1]}]
                </div>
              ))
            ) : (
              <span className="text-white/60">Aucun domino posé</span>
            )}
          </div>
        </div>
      </Card>

      {/* Mains des joueurs */}
      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-bold text-white mb-4">Mains</h3>
        <div className="space-y-2">
          {gameState.handsCounts && Object.entries(gameState.handsCounts).map(([playerId, count]) => (
            <div key={playerId} className="flex items-center justify-between p-3 bg-white/5 rounded">
              <span className="text-white">
                {playerId === userId ? 'Vous' : 'Adversaire'}
              </span>
              <span className="text-white/70">{count} domino(s)</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Votre main */}
      {myHand && myHand.length > 0 && (
        <Card className="p-6 bg-white/10 border-white/20">
          <h3 className="text-lg font-bold text-white mb-4">Votre main</h3>
          <div className="flex gap-2 flex-wrap">
            {myHand.map((tile, idx) => (
              <button
                key={idx}
                onClick={() => handlePlayTile(idx)}
                disabled={!isMyTurn}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-blue-800 rounded px-4 py-2 text-white font-bold transition-all"
              >
                [{tile[0]}|{tile[1]}]
              </button>
            ))}
          </div>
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

      {/* Résultat */}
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

