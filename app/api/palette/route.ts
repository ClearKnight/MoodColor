import { NextResponse } from 'next/server';
import { AIServiceFactory, generatePaletteWithFallback } from '../../../src/services/AIService';
import {
    PALETTE_STYLES,
    PALETTE_USE_CASES,
    PaletteStyle,
    PaletteUseCase,
} from '../../../src/lib/palette';

export const runtime = 'nodejs';

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    const {
        mood,
        colorCount = 5,
        useCase = 'ui',
        style = 'calm',
    } = (body ?? {}) as {
        mood?: unknown;
        colorCount?: unknown;
        useCase?: unknown;
        style?: unknown;
    };

    if (typeof mood !== 'string' || mood.trim().length < 2 || mood.trim().length > 500) {
        return NextResponse.json({ error: 'Mood must be between 2 and 500 characters.' }, { status: 400 });
    }
    if (!Number.isInteger(colorCount) || Number(colorCount) < 3 || Number(colorCount) > 8) {
        return NextResponse.json({ error: 'Color count must be an integer from 3 to 8.' }, { status: 400 });
    }
    if (typeof useCase !== 'string' || !PALETTE_USE_CASES.includes(useCase as PaletteUseCase)) {
        return NextResponse.json({ error: 'Use case must be ui, brand, or social.' }, { status: 400 });
    }
    if (typeof style !== 'string' || !PALETTE_STYLES.includes(style as PaletteStyle)) {
        return NextResponse.json({ error: 'Style must be calm, bold, warm, or minimal.' }, { status: 400 });
    }

    const safeUseCase = useCase as PaletteUseCase;
    const safeStyle = style as PaletteStyle;
    const result = await generatePaletteWithFallback(
        AIServiceFactory.createService(),
        mood.trim(),
        Number(colorCount),
        safeUseCase,
        safeStyle,
    );
    return NextResponse.json(result, {
        headers: {
            'Cache-Control': 'no-store',
            ...(result.degraded ? { 'X-MoodColor-Fallback': 'true' } : {}),
        },
    });
}
