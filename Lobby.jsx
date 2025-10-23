import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setUser } from '../store/slices/lobbySlice';
import { setRoom } from '../store/slices/roomSlice';
import { createRoom, joinRoom, fetchRooms } from '../api/socket';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Plus, Play } from 'lucide-react';

const GAMES = [
  { id: 'ludo', name: 'Ludo', description: 'Jeu de course classique pour 2-4 joueurs', icon: '🎲' },
  { id: 'tictactoe', name: 'Tic-Tac-Toe', description: 'Morpion pour 2 joueurs', icon: '⭕' },
  { id: 'domino', name: 'Domino', description: 'Jeu de dominos pour 2-4 joueurs', icon: '🀄' },
  { id: 'rps', name: 'Pierre-Feuille-Ciseaux', description: 'Best-of pour 2 joueurs', icon: '✋' }
];

export default function Lobby() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userId, username, rooms } = useSelector(state => state.lobby);
  const [localUsername, setLocalUsername] = useState(username || '');
  const [selectedGame, setSelectedGame] = useState('ludo');
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms().then(() => setLoading(false));
  }, []);

  const handleCreateRoom = () => {
    if (!localUsername.trim()) {
      alert('Veuillez entrer un pseudo');
      return;
    }

    dispatch(setUser({ userId: userId || '', username: localUsername }));
    setIsCreating(true);
    createRoom(selectedGame, localUsername);

    // Attendre la création de la room
    setTimeout(() => {
      navigate('/room/' + selectedGame);
    }, 500);
  };

  const handleJoinRoom = (room) => {
    if (!localUsername.trim()) {
      alert('Veuillez entrer un pseudo');
      return;
    }

    dispatch(setUser({ userId: userId || '', username: localUsername }));
    dispatch(setRoom(room));
    joinRoom(room.id, localUsername);

    setTimeout(() => {
      navigate('/room/' + room.id);
    }, 500);
  };

  const gameInfo = GAMES.find(g => g.id === selectedGame);

  return (
    <div className="space-y-8">
      {/* Pseudo */}
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
        <h2 className="text-xl font-bold text-white mb-4">Bienvenue</h2>
        <div className="flex gap-4">
          <Input
            type="text"
            placeholder="Entrez votre pseudo"
            value={localUsername}
            onChange={(e) => setLocalUsername(e.target.value)}
            className="bg-white/20 border-white/30 text-white placeholder:text-white/50"
            onKeyPress={(e) => e.key === 'Enter' && handleCreateRoom()}
          />
          <Button onClick={handleCreateRoom} disabled={isCreating}>
            <Plus className="w-4 h-4 mr-2" />
            Créer une partie
          </Button>
        </div>
      </div>

      {/* Sélection du jeu */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {GAMES.map(game => (
          <Card
            key={game.id}
            className={`p-4 cursor-pointer transition-all border-2 ${
              selectedGame === game.id
                ? 'border-purple-400 bg-purple-500/20'
                : 'border-white/20 bg-white/10 hover:border-white/40'
            }`}
            onClick={() => setSelectedGame(game.id)}
          >
            <div className="text-3xl mb-2">{game.icon}</div>
            <h3 className="font-bold text-white">{game.name}</h3>
            <p className="text-sm text-white/70">{game.description}</p>
          </Card>
        ))}
      </div>

      {/* Infos du jeu sélectionné */}
      {gameInfo && (
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg p-6 border border-white/20">
          <h3 className="text-2xl font-bold text-white mb-2">{gameInfo.icon} {gameInfo.name}</h3>
          <p className="text-white/80">{gameInfo.description}</p>
          <Button
            onClick={handleCreateRoom}
            disabled={isCreating}
            className="mt-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
          >
            <Play className="w-4 h-4 mr-2" />
            Créer une partie {gameInfo.name}
          </Button>
        </div>
      )}

      {/* Parties disponibles */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">Parties disponibles</h2>
        {loading ? (
          <div className="text-center text-white/60">Chargement...</div>
        ) : rooms.length === 0 ? (
          <div className="text-center text-white/60">Aucune partie disponible. Créez-en une !</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map(room => (
              <Card
                key={room.id}
                className="p-4 bg-white/10 border-white/20 hover:bg-white/20 transition-all cursor-pointer"
                onClick={() => handleJoinRoom(room)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-white">{room.gameType.toUpperCase()}</h3>
                    <p className="text-sm text-white/70">
                      {room.players.length}/{room.maxPlayers} joueurs
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    room.isStarted
                      ? 'bg-red-500/20 text-red-300'
                      : 'bg-green-500/20 text-green-300'
                  }`}>
                    {room.isStarted ? 'En cours' : 'En attente'}
                  </span>
                </div>
                <div className="text-sm text-white/60 mb-3">
                  {room.players.map(p => p.username).join(', ')}
                </div>
                <Button
                  className="w-full"
                  disabled={room.isStarted || room.players.length >= room.maxPlayers}
                >
                  Rejoindre
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

