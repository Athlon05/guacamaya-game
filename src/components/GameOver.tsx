import { useState, useEffect } from 'react';
import { Trophy, RotateCcw, Home, Award } from 'lucide-react';
import { supabase, BirdType, Achievement } from '../lib/supabase';

interface GameOverProps {
  score: number;
  selectedBird: BirdType;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export const GameOver = ({ score, selectedBird, onRestart, onBackToMenu }: GameOverProps) => {
  const [playerName, setPlayerName] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    checkAchievements();
  }, [score]);

  const checkAchievements = async () => {
    const { data: achievements } = await supabase
      .from('achievements')
      .select('*')
      .lte('requirement', score)
      .order('requirement');

    if (achievements) {
      setUnlockedAchievements(achievements);
    }
  };

  const handleSaveScore = async () => {
    if (!playerName.trim() || saved) return;

    setSaving(true);

    const { error: scoreError } = await supabase
      .from('scores')
      .insert({
        player_name: playerName.trim(),
        bird_type_id: selectedBird.id,
        score: score,
      });

    if (scoreError) {
      console.error('Error saving score:', scoreError);
      setSaving(false);
      return;
    }

    for (const achievement of unlockedAchievements) {
      const { data: existing } = await supabase
        .from('player_achievements')
        .select('id')
        .eq('player_name', playerName.trim())
        .eq('achievement_id', achievement.id)
        .maybeSingle();

      if (!existing) {
        await supabase
          .from('player_achievements')
          .insert({
            player_name: playerName.trim(),
            achievement_id: achievement.id,
          });
      }
    }

    setSaved(true);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-2">¡Juego Terminado!</h2>
          <p className="text-gray-600">Volaste con {selectedBird.name}</p>
        </div>

        <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-2xl p-6 mb-6 text-center">
          <p className="text-white text-lg font-semibold mb-1">Puntuación Final</p>
          <p className="text-white text-6xl font-bold">{score}</p>
        </div>

        {unlockedAchievements.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-600" />
              Logros Desbloqueados
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {unlockedAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="bg-yellow-50 border border-yellow-200 rounded-lg p-3"
                >
                  <p className="font-semibold text-sm text-gray-800">{achievement.name}</p>
                  <p className="text-xs text-gray-600">{achievement.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!saved ? (
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Guarda tu puntuación
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Ingresa tu nombre"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none"
              maxLength={20}
            />
            <button
              onClick={handleSaveScore}
              disabled={!playerName.trim() || saving}
              className="w-full mt-3 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Guardando...' : 'Guardar Puntuación'}
            </button>
          </div>
        ) : (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <p className="text-green-700 font-semibold">¡Puntuación guardada!</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Reintentar
          </button>
          <button
            onClick={onBackToMenu}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            Menú
          </button>
        </div>
      </div>
    </div>
  );
};
