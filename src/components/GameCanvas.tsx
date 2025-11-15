import { useEffect, useRef } from 'react';
import { BirdType } from '../lib/supabase';
import { GameState } from '../hooks/useGame';

interface GameCanvasProps {
  gameState: GameState;
  selectedBird: BirdType | null;
  canvasWidth: number;
  canvasHeight: number;
  birdSize: number;
  pipeWidth: number;
  pipeGap: number;
}

export const GameCanvas = ({
  gameState,
  selectedBird,
  canvasWidth,
  canvasHeight,
  birdSize,
  pipeWidth,
  pipeGap,
}: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, canvasHeight - 100, canvasWidth, 100);

    ctx.fillStyle = '#228B22';
    for (let i = 0; i < canvasWidth; i += 40) {
      ctx.fillRect(i, canvasHeight - 100, 35, 5);
    }

    gameState.pipes.forEach((pipe) => {
      ctx.fillStyle = '#2ECC40';
      ctx.fillRect(pipe.x, 0, pipeWidth, pipe.gapY);
      ctx.fillRect(pipe.x, pipe.gapY + pipeGap, pipeWidth, canvasHeight - pipe.gapY - pipeGap);

      ctx.fillStyle = '#27AE60';
      ctx.fillRect(pipe.x - 5, pipe.gapY - 30, pipeWidth + 10, 30);
      ctx.fillRect(pipe.x - 5, pipe.gapY + pipeGap, pipeWidth + 10, 30);
    });

    const birdX = canvasWidth / 2 - birdSize / 2;
    const birdY = gameState.birdY;

    ctx.save();
    ctx.translate(birdX + birdSize / 2, birdY + birdSize / 2);
    const rotation = Math.min(Math.max(gameState.birdVelocity * 0.05, -0.5), 0.5);
    ctx.rotate(rotation);
    ctx.translate(-(birdX + birdSize / 2), -(birdY + birdSize / 2));

    ctx.fillStyle = selectedBird?.color || '#F39C12';
    ctx.beginPath();
    ctx.ellipse(birdX + birdSize / 2, birdY + birdSize / 2, birdSize / 2, birdSize / 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = selectedBird?.color || '#F39C12';
    ctx.beginPath();
    ctx.moveTo(birdX - 5, birdY + birdSize / 2);
    ctx.lineTo(birdX - 15, birdY + birdSize / 2 - 10);
    ctx.lineTo(birdX - 15, birdY + birdSize / 2 + 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(birdX + birdSize * 0.65, birdY + birdSize * 0.35, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(birdX + birdSize * 0.7, birdY + birdSize * 0.35, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FF6347';
    ctx.beginPath();
    ctx.moveTo(birdX + birdSize * 0.8, birdY + birdSize / 2);
    ctx.lineTo(birdX + birdSize + 8, birdY + birdSize / 2 - 4);
    ctx.lineTo(birdX + birdSize + 8, birdY + birdSize / 2 + 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = '#FFF';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.strokeText(gameState.score.toString(), canvasWidth / 2, 80);
    ctx.fillText(gameState.score.toString(), canvasWidth / 2, 80);
  }, [gameState, selectedBird, canvasWidth, canvasHeight, birdSize, pipeWidth, pipeGap]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      className="border-4 border-gray-700 rounded-lg shadow-2xl"
    />
  );
};
