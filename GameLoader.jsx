import { useSelector } from 'react-redux';
import LudoGame from './games/LudoGame';
import TicTacToeGame from './games/TicTacToeGame';
import DominoGame from './games/DominoGame';
import RPSGame from './games/RPSGame';

export default function GameLoader() {
  const { currentRoom } = useSelector(state => state.room);

  if (!currentRoom) {
    return <div className="text-white text-center">Chargement...</div>;
  }

  switch (currentRoom.gameType) {
    case 'ludo':
      return <LudoGame />;
    case 'tictactoe':
      return <TicTacToeGame />;
    case 'domino':
      return <DominoGame />;
    case 'rps':
      return <RPSGame />;
    default:
      return <div className="text-white text-center">Jeu non trouvé</div>;
  }
}

