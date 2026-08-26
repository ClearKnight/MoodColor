import {
    AIService,
    generatePaletteWithFallback,
    LocalPaletteService,
    TongYiService,
} from '../services/AIService';
import { createLocalPalette, isValidPalette } from '../lib/palette';
import { POST } from '../../app/api/palette/route';

describe('local palette generation', () => {
    test('returns deterministic defaults with the requested size', async () => {
        const service = new LocalPaletteService();
        const first = await service.generatePalette('A quiet morning by the sea', 6);
        const second = await service.generatePalette('A quiet morning by the sea', 6);

        expect(first).toEqual(second);
        expect(first).toMatchObject({ mode: 'local', useCase: 'ui', style: 'calm' });
        expect(first.colors).toHaveLength(6);
        expect(first.colors.every(color => /^#[0-9A-F]{6}$/.test(color))).toBe(true);
    });

    test('supports Chinese mood keywords', () => {
        const result = createLocalPalette('春天雨后的清新花园', 5);
        expect(isValidPalette(result, 5)).toBe(true);
        expect(result.explanation).toContain('春天雨后的清新花园');
    });

    test('creates distinct, deterministic style directions', () => {
        const calm = createLocalPalette('City launch', 5, { useCase: 'brand', style: 'calm' });
        const bold = createLocalPalette('City launch', 5, { useCase: 'brand', style: 'bold' });

        expect(calm.colors).not.toEqual(bold.colors);
        expect(bold).toEqual(createLocalPalette('City launch', 5, { useCase: 'brand', style: 'bold' }));
    });

    test('creates distinct, deterministic local variants', () => {
        const balanced = createLocalPalette('Quiet confidence', 5, {
            useCase: 'ui',
            style: 'minimal',
            variant: 'balanced',
        });
        const deeper = createLocalPalette('Quiet confidence', 5, {
            useCase: 'ui',
            style: 'minimal',
            variant: 'deeper',
        });
        const brighter = createLocalPalette('Quiet confidence', 5, {
            useCase: 'ui',
            style: 'minimal',
            variant: 'brighter',
        });

        expect(deeper.colors).not.toEqual(balanced.colors);
        expect(brighter.colors).not.toEqual(deeper.colors);
        expect(brighter).toEqual(createLocalPalette('Quiet confidence', 5, {
            useCase: 'ui',
            style: 'minimal',
            variant: 'brighter',
        }));
    });

    test('clamps color count to the supported range', () => {
        expect(createLocalPalette('calm', 1).colors).toHaveLength(3);
        expect(createLocalPalette('calm', 12).colors).toHaveLength(8);
    });

    test('spans the complete tonal range for short palettes', () => {
        const colors = createLocalPalette('calm', 3, { useCase: 'ui', style: 'calm' }).colors;
        expect(colors).toHaveLength(3);
        expect(colors[0]).not.toEqual(colors[2]);
        const lightChannelTotal = (hex: string) => {
            const value = hex.replace('#', '');
            return parseInt(value.slice(0, 2), 16)
                + parseInt(value.slice(2, 4), 16)
                + parseInt(value.slice(4, 6), 16);
        };
        expect(lightChannelTotal(colors[2])).toBeGreaterThan(lightChannelTotal(colors[0]));
    });
});

describe('palette API validation', () => {
    const requestFor = (body: unknown) => new Request('http://localhost/api/palette', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    test('rejects an invalid use case', async () => {
        const response = await POST(requestFor({ mood: 'Calm morning', colorCount: 5, useCase: 'poster' }));
        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({ error: 'Use case must be ui, brand, or social.' });
    });

    test('rejects an invalid style', async () => {
        const response = await POST(requestFor({ mood: 'Calm morning', colorCount: 5, style: 'retro' }));
        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({ error: 'Style must be calm, bold, warm, or minimal.' });
    });

    test('returns context in the generated result', async () => {
        const response = await POST(requestFor({
            mood: 'Energetic product launch',
            colorCount: 4,
            useCase: 'social',
            style: 'bold',
        }));
        const result = await response.json();
        expect(response.status).toBe(200);
        expect(result).toMatchObject({ useCase: 'social', style: 'bold' });
        expect(result.colors).toHaveLength(4);
    });
});

describe('TongYi palette generation', () => {
    test('passes creative context to the provider and validates its response', async () => {
        const providerPayload = {
            output: {
                text: '```json\n{"colors":["#102030","#405060","#708090"],"explanation":"A measured progression."}\n```',
            },
        };
        const mockFetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => providerPayload,
        });
        const service = new TongYiService('test-key', mockFetch as unknown as typeof fetch);

        const result = await service.generatePalette('measured calm', 3, 'brand', 'bold');

        expect(result).toEqual({
            colors: ['#102030', '#405060', '#708090'],
            explanation: 'A measured progression.',
            mode: 'ai',
            useCase: 'brand',
            style: 'bold',
        });
        const requestInit = mockFetch.mock.calls[0][1] as RequestInit;
        expect(String(requestInit.body)).toContain('bold');
        expect(String(requestInit.body)).toContain('brand');
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    test('rejects malformed provider colors', async () => {
        const mockFetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ output: { text: '{"colors":["red"],"explanation":"No."}' } }),
        });
        const service = new TongYiService('test-key', mockFetch as unknown as typeof fetch);

        await expect(service.generatePalette('invalid response', 3)).rejects.toThrow('validation');
        expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    test('falls back locally while preserving creative context', async () => {
        const failingService: AIService = {
            generatePalette: async () => {
                throw new Error('Provider unavailable');
            },
        };

        const result = await generatePaletteWithFallback(
            failingService,
            'Confident product launch',
            5,
            'social',
            'bold',
        );

        expect(result).toMatchObject({
            mode: 'local',
            degraded: true,
            useCase: 'social',
            style: 'bold',
        });
        expect(result.colors).toHaveLength(5);
    });
});
