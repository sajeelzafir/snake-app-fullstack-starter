import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { scores } from '@/db/schema';
import { auth } from '@/lib/auth';
import { desc, eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userScores = await db
      .select({
        id: scores.id,
        score: scores.score,
        createdAt: scores.createdAt,
      })
      .from(scores)
      .where(eq(scores.userId, session.user.id))
      .orderBy(desc(scores.score));

    const stats = {
      highScore: userScores[0]?.score || 0,
      totalGames: userScores.length,
      averageScore: userScores.length > 0 
        ? Math.round(userScores.reduce((sum, score) => sum + score.score, 0) / userScores.length)
        : 0,
      recentScores: userScores.slice(0, 10),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching user scores:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}