import { useState, useEffect } from 'react';
import { Trophy, X, Medal, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LeaderboardEntry {
  id: string;
  player_name: string;
  score: number;
  created_at: string;
  bird_types: {
    name: string;
    color: string;
  };
}

interface LeaderboardProps {
  onClose: () => void;
}

export const Leaderboard = ({ onClose }: LeaderboardProps) => {
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScores();
  }, []);

  const loadScores = async () => {
    const { data, error } = await supabase
      .from('scores')
      .select('id, player_name, score, created_at, bird_types(name, color)')
      .order('score', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error loading scores:', error);
    } else if (data) {
      setScores(data as LeaderboardEntry[]);
    }
    setLoading(false);
  };

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-orange-600" />;
      default:
        return <span className="text-gray-500 font-bold">{position}</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h2 className="text-3xl font-bold text-gray-800">Tabla de Líderes</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-8 h-8" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          </div>
        ) : scores.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">¡Sé el primero en la tabla de líderes!</p>
          </div>
        ) : (
          <div className="overflow-y-auto flex-1">
            <div className="space-y-3">
              {scores.map((entry, index) => (
                <div
                  key={entry.id}
                  className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                    index < 3
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300'
                      : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  <div className="w-12 h-12 flex items-center justify-center">
                    {getMedalIcon(index + 1)}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg text-gray-800">{entry.player_name}</p>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: entry.bird_types.color }}
                      ></div>
                      <p className="text-sm text-gray-600">{entry.bird_types.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">{entry.score}</p>
                    <p className="text-xs text-gray-500">puntos</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};
