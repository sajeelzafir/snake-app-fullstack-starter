import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { SnakeGame } from '@/components/game/SnakeGame';

export default async function GamePage() {
  const session = await auth.api.getSession({
    headers: await new Headers(),
  });

  if (!session?.user) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Snake Game</h1>
          <p className="text-gray-300">Use arrow keys to control the snake. Eat the red food to grow!</p>
        </div>
        <div className="flex justify-center">
          <SnakeGame />
        </div>
      </div>
    </div>
  );
}