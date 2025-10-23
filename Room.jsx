import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { leaveRoom, startGame } from '../api/socket';
import { clearRoom } from '../store/slices/roomSlice';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Users, Play, LogOut } from 'lucide-react';

export default function Room() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentRoom, players } = useSelector(state => state.room);
  const { userId, username } = useSelector(state => state.lobby);
  const { isStarted } = useSelector(state => state.game);

  const isCreator = currentRoom?.creatorId === userId;
  const canStart = players.length >= 2 && !isStarted;

  const handleLeaveRoom = () => {
    leaveRoom();
    dispatch(clearRoom());
    navigate('/');
  };

  const handleStartGame = () => {
    startGame();
    setTimeout(() => {
      navigate('/game');
    }, 500);
  };

  if (!currentRoom) {
    return (
      <div className="text-center text-white">
        <p>Chargement de la room...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Infos de la room */}
      <Card className="p-6 bg-white/10 border-white/20">
        <h2 className="text-2xl font-bold text-white mb-4">
          {currentRoom.gameType.toUpperCase()}
        </h2>
        <div className="space-y-2 text-white/80">
          <p>Room ID: <code className="bg-black/30 px-2 py-1 rounded">{currentRoom.id}</code></p>
          <p>Statut: <span className={isStarted ? 'text-red-400' : 'text-green-400'}>
            {isStarted ? 'En cours' : 'En attente'}
          </span></p>
        </div>
      </Card>

      {/* Joueurs */}
      <Card className="p-6 bg-white/10 border-white/20">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-purple-400" />
          <h3 className="text-xl font-bold text-white">
            Joueurs ({players.length}/{currentRoom.maxPlayers})
          </h3>
        </div>
        <div className="space-y-2">
          {players.map(player => (
            <div
              key={player.userId}
              className="flex items-center gap-3 p-3 bg-white/5 rounded-lg"
            >
              <div className="w-3 h-3 rounded-full bg-green-400 pulse-animation" />
              <span className="text-white font-medium">{player.username}</span>
              {player.userId === userId && (
                <span className="ml-auto text-xs bg-purple-500/30 text-purple-200 px-2 py-1 rounded">
                  Vous
                </span>
              )}
              {player.userId === currentRoom.creatorId && (
                <span className="ml-auto text-xs bg-yellow-500/30 text-yellow-200 px-2 py-1 rounded">
                  Créateur
                </span>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        {isCreator && (
          <Button
            onClick={handleStartGame}
            disabled={!canStart}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
          >
            <Play className="w-4 h-4 mr-2" />
            Démarrer la partie
          </Button>
        )}
        {!isCreator && (
          <div className="flex-1 flex items-center justify-center text-white/60">
            En attente du créateur...
          </div>
        )}
        <Button
          onClick={handleLeaveRoom}
          variant="outline"
          className="border-white/30 text-white hover:bg-white/10"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Quitter
        </Button>
      </div>

      {/* Message d'attente */}
      {!isStarted && players.length < 2 && (
        <div className="bg-blue-500/20 border border-blue-400/50 rounded-lg p-4 text-blue-200">
          En attente d'au moins {2 - players.length} joueur(s) supplémentaire(s)...
        </div>
      )}
    </div>
  );
}

