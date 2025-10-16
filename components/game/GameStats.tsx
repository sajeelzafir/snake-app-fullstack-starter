'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Gamepad2, TrendingUp, Target } from 'lucide-react';

interface GameStats {
  highScore: number;
  totalGames: number;
  averageScore: number;
  recentScores: Array<{ id: string; score: number; createdAt: string }>;
}

export function GameStats() {
  const [stats, setStats] = useState<GameStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/scores/user');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        } else if (response.status === 401) {
          setError('Please sign in to view your game statistics');
        } else {
          setError('Failed to load game statistics');
        }
      } catch (err) {
        setError('Error loading statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5" />
            Game Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            <div className="h-8 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5" />
            Game Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-4">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5" />
          Game Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        {stats.totalGames === 0 ? (
          <div className="text-center py-8">
            <Gamepad2 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 mb-4">No games played yet!</p>
            <Badge variant="outline" className="cursor-pointer hover:bg-gray-100">
              <Target className="w-3 h-3 mr-1" />
              Play Your First Game
            </Badge>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border">
                <Trophy className="w-8 h-8 mx-auto text-yellow-600 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{stats.highScore.toLocaleString()}</div>
                <div className="text-sm text-gray-600">High Score</div>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border">
                <Gamepad2 className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{stats.totalGames}</div>
                <div className="text-sm text-gray-600">Games Played</div>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border">
                <TrendingUp className="w-8 h-8 mx-auto text-green-600 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{stats.averageScore.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Average Score</div>
              </div>
            </div>

            {stats.recentScores.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Games</h3>
                <div className="space-y-2">
                  {stats.recentScores.slice(0, 5).map((score) => (
                    <div key={score.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <Badge variant="secondary" className="font-mono">
                        {score.score.toLocaleString()}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {new Date(score.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}