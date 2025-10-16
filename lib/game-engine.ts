export type Position = { x: number; y: number };
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface GameState {
  snake: Position[];
  food: Position;
  score: number;
  status: GameStatus;
  direction: Direction;
  highScore: number;
}

export const GRID_SIZE = 20;
export const CELL_SIZE = 20;
export const INITIAL_SPEED = 100;

export class GameEngine {
  private state: GameState;

  constructor() {
    this.state = this.getInitialState();
  }

  private getInitialState(): GameState {
    return {
      snake: [{ x: 10, y: 10 }],
      food: this.generateFood(),
      score: 0,
      status: 'IDLE',
      direction: 'RIGHT',
      highScore: 0,
    };
  }

  private generateFood(): Position {
    let food: Position;
    do {
      food = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (this.isPositionInSnake(food));
    return food;
  }

  private isPositionInSnake(position: Position, snake?: Position[]): boolean {
    const snakeToCheck = snake || this.state.snake;
    return snakeToCheck.some(segment => segment.x === position.x && segment.y === position.y);
  }

  private moveSnake(): Position[] {
    const { snake, direction } = this.state;
    const head = { ...snake[0] };

    switch (direction) {
      case 'UP':
        head.y -= 1;
        break;
      case 'DOWN':
        head.y += 1;
        break;
      case 'LEFT':
        head.x -= 1;
        break;
      case 'RIGHT':
        head.x += 1;
        break;
    }

    const newSnake = [head, ...snake];

    if (head.x === this.state.food.x && head.y === this.state.food.y) {
      this.state.score += 10;
      this.state.food = this.generateFood();
    } else {
      newSnake.pop();
    }

    return newSnake;
  }

  private checkCollisions(): boolean {
    const head = this.state.snake[0];

    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }

    for (let i = 1; i < this.state.snake.length; i++) {
      if (head.x === this.state.snake[i].x && head.y === this.state.snake[i].y) {
        return true;
      }
    }

    return false;
  }

  public startGame(): void {
    this.state = {
      ...this.getInitialState(),
      highScore: this.state.highScore,
    };
    this.state.status = 'PLAYING';
  }

  public pauseGame(): void {
    if (this.state.status === 'PLAYING') {
      this.state.status = 'PAUSED';
    } else if (this.state.status === 'PAUSED') {
      this.state.status = 'PLAYING';
    }
  }

  public resetGame(): void {
    this.state = this.getInitialState();
  }

  public setDirection(newDirection: Direction): void {
    if (this.state.status !== 'PLAYING') return;

    const opposites: Record<Direction, Direction> = {
      'UP': 'DOWN',
      'DOWN': 'UP',
      'LEFT': 'RIGHT',
      'RIGHT': 'LEFT',
    };

    if (opposites[this.state.direction] !== newDirection) {
      this.state.direction = newDirection;
    }
  }

  public update(): GameState {
    if (this.state.status === 'PLAYING') {
      this.state.snake = this.moveSnake();

      if (this.checkCollisions()) {
        this.state.status = 'GAME_OVER';
        if (this.state.score > this.state.highScore) {
          this.state.highScore = this.state.score;
        }
      }
    }

    return { ...this.state };
  }

  public getState(): GameState {
    return { ...this.state };
  }
}