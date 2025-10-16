'use client';

import { useEffect, useRef, useState } from 'react';
import { useSnakeGame } from '@/hooks/useSnakeGame';
import { CELL_SIZE, GRID_SIZE } from '@/lib/game-engine';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Gamepad2, Pause, Play, RotateCcw, Trophy } from 'lucide-react';

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { gameState, startGame, pauseGame, resetGame, setDirection } = useSnakeGame();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = GRID_SIZE * CELL_SIZE;
    canvas.height = GRID_SIZE * CELL_SIZE;

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#16213e';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    gameState.snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#10b981' : '#34d399';
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(
      gameState.food.x * CELL_SIZE + CELL_SIZE / 2,
      gameState.food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (gameState.status === 'GAME_OVER') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
      
      ctx.font = '18px sans-serif';
      ctx.fillText(`Final Score: ${gameState.score}`, canvas.width / 2, canvas.height / 2 + 10);
    } else if (gameState.status === 'PAUSED') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }
  }, [gameState]);

  const handleControlButton = (direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    setDirection(direction);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-6">
      <div className="flex items-center gap-4">
        <Badge variant="outline" className="text-lg px-4 py-2">
          Score: {gameState.score}
        </Badge>
        <Badge variant="outline" className="text-lg px-4 py-2">
          High Score: {gameState.highScore}
        </Badge>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          className="border-2 border-gray-600 rounded-lg shadow-lg"
        />
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2">
          {gameState.status === 'IDLE' || gameState.status === 'GAME_OVER' ? (
            <Button onClick={startGame} size="lg" className="min-w-[120px]">
              <Play className="w-4 h-4 mr-2" />
              {gameState.status === 'GAME_OVER' ? 'Play Again' : 'Start Game'}
            </Button>
          ) : (
            <Button onClick={pauseGame} size="lg" className="min-w-[120px]">
              {gameState.status === 'PAUSED' ? (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </>
              )}
            </Button>
          )}
          
          <Button onClick={resetGame} size="lg" variant="outline" className="min-w-[120px]">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>

          {gameState.status === 'GAME_OVER' && (
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" variant="default" className="min-w-[120px]">
                  <Trophy className="w-4 h-4 mr-2" />
                  Submit Score
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Submit Your Score</DialogTitle>
                </DialogHeader>
                <SubmitScoreDialog score={gameState.score} onSubmitted={resetGame} />
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div />
          <Button
            onClick={() => handleControlButton('UP')}
            size="sm"
            variant="outline"
            className="h-10 w-10"
          >
            ↑
          </Button>
          <div />
          <Button
            onClick={() => handleControlButton('LEFT')}
            size="sm"
            variant="outline"
            className="h-10 w-10"
          >
            ←
          </Button>
          <Button
            onClick={() => handleControlButton('DOWN')}
            size="sm"
            variant="outline"
            className="h-10 w-10"
          >
            ↓
          </Button>
          <Button
            onClick={() => handleControlButton('RIGHT')}
            size="sm"
            variant="outline"
            className="h-10 w-10"
          >
            →
          </Button>
        </div>

        <div className="text-sm text-gray-500 text-center">
          <p>Use arrow keys or buttons to control</p>
          <p>Press spacebar to pause/resume</p>
        </div>
      </div>
    </div>
  );
}

interface SubmitScoreDialogProps {
  score: number;
  onSubmitted: () => void;
}

function SubmitScoreDialog({ score, onSubmitted }: SubmitScoreDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ score }),
      });

      if (response.ok) {
        setMessage('Score submitted successfully!');
        setTimeout(() => {
          onSubmitted();
        }, 1500);
      } else {
        setMessage('Failed to submit score');
      }
    } catch (error) {
      setMessage('Error submitting score');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center">
        <p className="text-lg font-semibold">Your Score: {score}</p>
      </div>
      
      {message && (
        <p className={`text-sm ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </p>
      )}
      
      <Button 
        onClick={handleSubmit} 
        disabled={isSubmitting || !!message}
        className="w-full"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Score'}
      </Button>
    </div>
  );
}