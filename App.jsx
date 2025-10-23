import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Lobby from './components/Lobby';
import Room from './components/Room';
import GameLoader from './components/GameLoader';
import { clearError } from './store/slices/lobbySlice';
import { Button } from '@/components/ui/button.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert.jsx';
import { Gamepad2, X } from 'lucide-react';

function App() {
  const dispatch = useDispatch();
  const { isConnected, error } = useSelector(state => state.lobby);
  const { currentRoom } = useSelector(state => state.room);

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        {/* Header */}
        <header className="bg-black/30 backdrop-blur-sm border-b border-white/10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Gamepad2 className="w-8 h-8 text-purple-400" />
                <h1 className="text-2xl font-bold text-white">Multigame Retro</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
                  isConnected 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-400' : 'bg-red-400'
                  } ${isConnected ? 'pulse-animation' : ''}`} />
                  <span className="text-sm font-medium">
                    {isConnected ? 'Connecté' : 'Déconnecté'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Error Alert */}
        {error && (
          <div className="container mx-auto px-4 py-4">
            <Alert variant="destructive" className="slide-in">
              <AlertDescription className="flex items-center justify-between">
                <span>{error}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dispatch(clearError())}
                >
                  <X className="w-4 h-4" />
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Lobby />} />
            <Route path="/room/:roomId" element={
              currentRoom ? <Room /> : <Navigate to="/" replace />
            } />
            <Route path="/game" element={
              currentRoom ? <GameLoader /> : <Navigate to="/" replace />
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-black/30 backdrop-blur-sm border-t border-white/10 mt-12">
          <div className="container mx-auto px-4 py-6">
            <p className="text-center text-white/60 text-sm">
              Multigame Retro - Plateforme de jeux multijoueurs classiques
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
