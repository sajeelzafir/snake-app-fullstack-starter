import { useState, useEffect, useCallback, useRef } from 'react';
import { GameEngine, GameState, Direction } from '@/lib/game-engine';

export function useSnakeGame() {
  const engineRef = useRef<GameEngine>(new GameEngine());
  const [gameState, setGameState] = useState<GameState>(() => engineRef.current.getState());
  const gameLoopRef = useRef<number>();
  const lastUpdateRef = useRef<number>(0);

  const startGame = useCallback(() => {
    engineRef.current.startGame();
    setGameState(engineRef.current.getState());
    lastUpdateRef.current = Date.now();
  }, []);

  const pauseGame = useCallback(() => {
    engineRef.current.pauseGame();
    setGameState(engineRef.current.getState());
  }, []);

  const resetGame = useCallback(() => {
    engineRef.current.resetGame();
    setGameState(engineRef.current.getState());
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
    }
  }, []);

  const setDirection = useCallback((direction: Direction) => {
    engineRef.current.setDirection(direction);
  }, []);

  const gameLoop = useCallback((timestamp: number) => {
    const deltaTime = timestamp - lastUpdateRef.current;
    
    if (deltaTime >= 100) {
      const newState = engineRef.current.update();
      setGameState(newState);
      lastUpdateRef.current = timestamp;

      if (newState.status === 'GAME_OVER') {
        return;
      }
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, []);

  useEffect(() => {
    if (gameState.status === 'PLAYING') {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    } else {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    }

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState.status, gameLoop]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          setDirection('UP');
          break;
        case 'ArrowDown':
          e.preventDefault();
          setDirection('DOWN');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setDirection('LEFT');
          break;
        case 'ArrowRight':
          e.preventDefault();
          setDirection('RIGHT');
          break;
        case ' ':
          e.preventDefault();
          if (gameState.status === 'PLAYING' || gameState.status === 'PAUSED') {
            pauseGame();
          } else if (gameState.status === 'IDLE' || gameState.status === 'GAME_OVER') {
            startGame();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState.status, setDirection, pauseGame, startGame]);

  return {
    gameState,
    startGame,
    pauseGame,
    resetGame,
    setDirection,
  };
}