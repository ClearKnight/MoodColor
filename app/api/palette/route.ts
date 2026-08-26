import { NextResponse } from 'next/server';
import { AIServiceFactory, LocalPaletteService } from '../../../src/services/AIService';

export const runtime = 'nodejs';

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    const { mood, colorCount = 5 } = (body ?? {}) as { mood?: unknown; colorCount?: unknown };
    if (typeof mood !== 'string' || mood.trim().length < 2 || mood.trim().length > 500) {
        return NextResponse.json({ error: 'Mood must be between 2 and 500 characters.' }, { status: 400 });
    }

    if (!Number.isInteger(colorCount) || Number(colorCount) < 3 || Number(colorCount) > 8) {
        return NextResponse.json({ error: 'Color count must be an integer from 3 to 8.' }, { status: 400 });
    }

    try {
        const result = await AIServiceFactory.createService().generatePalette(mood.trim(), Number(colorCount));
        return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
        const fallback = await new LocalPaletteService().generatePalette(mood.trim(), Number(colorCount));
        return NextResponse.json(
            { ...fallback, degraded: true },
            { headers: { 'Cache-Control': 'no-store', 'X-MoodColor-Fallback': 'true' } },
        );
    }
}
