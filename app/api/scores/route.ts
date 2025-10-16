import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { scores, user } from '@/db/schema';
import { auth } from '@/lib/auth';
import { desc, eq } from 'drizzle-orm';

const scoreSchema = z.object({
  score: z.number().int().min(0).max(999999),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = scoreSchema.parse(body);

    const newScore = await db.insert(scores).values({
      id: crypto.randomUUID(),
      userId: session.user.id,
      score: validatedData.score,
      createdAt: new Date(),
    }).returning();

    return NextResponse.json(newScore[0], { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid score data' }, { status: 400 });
    }
    console.error('Error saving score:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    const topScores = await db
      .select({
        id: scores.id,
        score: scores.score,
        createdAt: scores.createdAt,
        userName: user.name,
      })
      .from(scores)
      .leftJoin(user, eq(scores.userId, user.id))
      .orderBy(desc(scores.score))
      .limit(limit);

    return NextResponse.json(topScores);
  } catch (error) {
    console.error('Error fetching scores:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}