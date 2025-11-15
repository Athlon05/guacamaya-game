import { useState, useEffect } from 'react';
import { Bird, Trophy } from 'lucide-react';
import { supabase, BirdType } from '../lib/supabase';

interface MainMenuProps {
  onSelectBird: (bird: BirdType) => void;
  onShowLeaderboard: () => void;
}

export const MainMenu = ({ onSelectBird, onShowLeaderboard }: MainMenuProps) => {
  const [birds, setBirds] = useState<BirdType[]>([]);
  const [selectedBird, setSelectedBird] = useState<BirdType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBirds();
  }, []);

  const loadBirds = async () => {
    const { data, error } = await supabase
      .from('bird_types')
      .select('*')
      .order('speed_multiplier');

    if (error) {
      console.error('Error loading birds:', error);
    } else if (data) {
      setBirds(data);
      setSelectedBird(data[1]);
    }
    setLoading(false);
  };

  const handleStartGame = () => {
    if (selectedBird) {
      onSelectBird(selectedBird);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-400 to-sky-200 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bird className="w-12 h-12 text-green-600" />
            <h1 className="text-5xl font-bold text-gray-800">Aves de Colombia</h1>
          </div>
          <p className="text-gray-600 text-lg">¡Vuela a través de las montañas colombianas!</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-700 mb-4 text-center">Selecciona tu Ave</h2>
              <div className="grid grid-cols-1 gap-3">
                {birds.map((bird) => (
                  <button
                    key={bird.id}
                    onClick={() => setSelectedBird(bird)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      selectedBird?.id === bird.id
                        ? 'border-green-600 bg-green-50 shadow-lg scale-105'
                        : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-16 h-16 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: bird.color }}
                      >
                        <Bird className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">{bird.name}</h3>
                        <p className="text-sm text-gray-600">{bird.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-semibold text-green-700">
                            Velocidad: {bird.speed_multiplier}x
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleStartGame}
                disabled={!selectedBird}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-xl text-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                ¡Jugar!
              </button>
              <button
                onClick={onShowLeaderboard}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 px-6 rounded-xl transition-colors shadow-lg hover:shadow-xl"
              >
                <Trophy className="w-6 h-6" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
