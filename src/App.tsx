import { useState, useEffect } from 'react';
import { MainMenu } from './components/MainMenu';
import { GameCanvas } from './components/GameCanvas';
import { GameOver } from './components/GameOver';
import { Leaderboard } from './components/Leaderboard';
import { BirdType } from './lib/supabase';
import { useGame } from './hooks/useGame';

type Screen = 'menu' | 'game' | 'leaderboard';

function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [selectedBird, setSelectedBird] = useState<BirdType | null>(null);
  const { gameState, jump, startGame, resetGame, CANVAS_WIDTH, CANVAS_HEIGHT, BIRD_SIZE, PIPE_WIDTH, PIPE_GAP } = useGame(selectedBird);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' && screen === 'game') {
        e.preventDefault();
        jump();
      }
    };

    const handleClick = () => {
      if (screen === 'game') {
        jump();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('click', handleClick);
    };
  }, [jump, screen]);

  const handleSelectBird = (bird: BirdType) => {
    setSelectedBird(bird);
    setScreen('game');
    setTimeout(() => {
      startGame();
    }, 100);
  };

  const handleRestart = () => {
    resetGame();
    setTimeout(() => {
      startGame();
    }, 100);
  };

  const handleBackToMenu = () => {
    resetGame();
    setSelectedBird(null);
    setScreen('menu');
  };

  const handleShowLeaderboard = () => {
    setScreen('leaderboard');
  };

  const handleCloseLeaderboard = () => {
    setScreen('menu');
  };

  return (
    <>
      {screen === 'menu' && (
        <MainMenu
          onSelectBird={handleSelectBird}
          onShowLeaderboard={handleShowLeaderboard}
        />
      )}

      {screen === 'game' && (
        <div className="min-h-screen bg-gradient-to-b from-sky-400 to-sky-200 flex items-center justify-center p-4">
          <div className="text-center">
            <GameCanvas
              gameState={gameState}
              selectedBird={selectedBird}
              canvasWidth={CANVAS_WIDTH}
              canvasHeight={CANVAS_HEIGHT}
              birdSize={BIRD_SIZE}
              pipeWidth={PIPE_WIDTH}
              pipeGap={PIPE_GAP}
            />
            {!gameState.isPlaying && !gameState.isGameOver && (
              <div className="mt-6 bg-white rounded-xl p-4 shadow-lg">
                {gameState.countdown > 0 ? (
                  <p className="text-5xl font-bold text-green-600 animate-pulse">
                    {gameState.countdown}
                  </p>
                ) : (
                  <p className="text-gray-700 font-semibold">
                    Presiona ESPACIO o haz CLICK para volar
                  </p>
                )}
              </div>
            )}
          </div>

          {gameState.isGameOver && selectedBird && (
            <GameOver
              score={gameState.score}
              selectedBird={selectedBird}
              onRestart={handleRestart}
              onBackToMenu={handleBackToMenu}
            />
          )}
        </div>
      )}

      {screen === 'leaderboard' && (
        <div className="min-h-screen bg-gradient-to-b from-sky-400 to-sky-200">
          <Leaderboard onClose={handleCloseLeaderboard} />
        </div>
      )}
    </>
  );
}

export default App;
