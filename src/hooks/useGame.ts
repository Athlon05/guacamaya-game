import { useState, useEffect, useCallback, useRef } from 'react';
import { BirdType } from '../lib/supabase';

export interface Pipe {
  x: number;
  gapY: number;
  passed: boolean;
}

export interface GameState {
  birdY: number;
  birdVelocity: number;
  pipes: Pipe[];
  score: number;
  isPlaying: boolean;
  isGameOver: boolean;
  countdown: number;
}

const GRAVITY = 0.35;
const JUMP_STRENGTH = -10;
const PIPE_WIDTH = 60;
const PIPE_GAP = 180;
const PIPE_SPEED = 3;
const BIRD_SIZE = 40;
const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 600;

export const useGame = (selectedBird: BirdType | null) => {
  const [gameState, setGameState] = useState<GameState>({
    birdY: CANVAS_HEIGHT / 2,
    birdVelocity: 0,
    pipes: [],
    score: 0,
    isPlaying: false,
    isGameOver: false,
    countdown: 0,
  });

  const animationFrameRef = useRef<number>();
  const pipeTimerRef = useRef<number>();

  const jump = useCallback(() => {
    if (!gameState.isGameOver && gameState.isPlaying) {
      setGameState((prev) => ({
        ...prev,
        birdVelocity: JUMP_STRENGTH * (selectedBird?.speed_multiplier || 1),
      }));
    }
  }, [gameState.isGameOver, gameState.isPlaying, selectedBird]);

  const startGame = useCallback(() => {
    setGameState({
      birdY: CANVAS_HEIGHT / 2,
      birdVelocity: 0,
      pipes: [],
      score: 0,
      isPlaying: false,
      isGameOver: false,
      countdown: 3,
    });
  }, []);

  const resetGame = useCallback(() => {
    setGameState({
      birdY: CANVAS_HEIGHT / 2,
      birdVelocity: 0,
      pipes: [],
      score: 0,
      isPlaying: false,
      isGameOver: false,
      countdown: 0,
    });
  }, []);

  useEffect(() => {
    if (gameState.countdown > 0) {
      const timer = setTimeout(() => {
        setGameState((prev) => {
          const newCountdown = prev.countdown - 1;
          if (newCountdown === 0) {
            return {
              ...prev,
              countdown: 0,
              isPlaying: true,
              pipes: [{ x: CANVAS_WIDTH, gapY: 250, passed: false }],
            };
          }
          return { ...prev, countdown: newCountdown };
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState.countdown]);

  useEffect(() => {
    if (!gameState.isPlaying || gameState.isGameOver) return;

    const gameLoop = () => {
      setGameState((prev) => {
        let newBirdY = prev.birdY + prev.birdVelocity;
        let newBirdVelocity = prev.birdVelocity + GRAVITY;
        let newScore = prev.score;
        let newIsGameOver = prev.isGameOver;

        if (newBirdY < 0) {
          newBirdY = 0;
          newBirdVelocity = 0;
        }

        if (newBirdY > CANVAS_HEIGHT - BIRD_SIZE) {
          newIsGameOver = true;
        }

        const newPipes = prev.pipes
          .map((pipe) => {
            const newPipe = { ...pipe, x: pipe.x - PIPE_SPEED };

            if (!pipe.passed && newPipe.x + PIPE_WIDTH < CANVAS_WIDTH / 2 - BIRD_SIZE / 2) {
              newScore++;
              return { ...newPipe, passed: true };
            }

            return newPipe;
          })
          .filter((pipe) => pipe.x > -PIPE_WIDTH);

        const birdLeft = CANVAS_WIDTH / 2 - BIRD_SIZE / 2;
        const birdRight = birdLeft + BIRD_SIZE;
        const birdTop = newBirdY;
        const birdBottom = newBirdY + BIRD_SIZE;

        for (const pipe of newPipes) {
          const pipeLeft = pipe.x;
          const pipeRight = pipe.x + PIPE_WIDTH;

          if (birdRight > pipeLeft && birdLeft < pipeRight) {
            if (birdTop < pipe.gapY || birdBottom > pipe.gapY + PIPE_GAP) {
              newIsGameOver = true;
            }
          }
        }

        return {
          ...prev,
          birdY: newBirdY,
          birdVelocity: newBirdVelocity,
          pipes: newPipes,
          score: newScore,
          isGameOver: newIsGameOver,
        };
      });

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState.isPlaying, gameState.isGameOver]);

  useEffect(() => {
    if (!gameState.isPlaying || gameState.isGameOver) {
      if (pipeTimerRef.current) {
        clearInterval(pipeTimerRef.current);
      }
      return;
    }

    pipeTimerRef.current = window.setInterval(() => {
      setGameState((prev) => ({
        ...prev,
        pipes: [
          ...prev.pipes,
          {
            x: CANVAS_WIDTH,
            gapY: Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 200) + 100,
            passed: false,
          },
        ],
      }));
    }, 2000);

    return () => {
      if (pipeTimerRef.current) {
        clearInterval(pipeTimerRef.current);
      }
    };
  }, [gameState.isPlaying, gameState.isGameOver]);

  return {
    gameState,
    jump,
    startGame,
    resetGame,
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    BIRD_SIZE,
    PIPE_WIDTH,
    PIPE_GAP,
  };
};
