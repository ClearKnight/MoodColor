import { LocalPaletteService, TongYiService } from '../services/AIService';
import { createLocalPalette, isValidPalette } from '../lib/palette';

describe('local palette generation', () => {
    test('returns a deterministic palette with the requested size', async () => {
        const service = new LocalPaletteService();
        const first = await service.generatePalette('A quiet morning by the sea', 6);
        const second = await service.generatePalette('A quiet morning by the sea', 6);

        expect(first).toEqual(second);
        expect(first.mode).toBe('local');
        expect(first.colors).toHaveLength(6);
        expect(first.colors.every(color => /^#[0-9A-F]{6}$/.test(color))).toBe(true);
    });

    test('supports Chinese mood keywords', () => {
        const result = createLocalPalette('春天雨后的清新花园', 5);
        expect(isValidPalette(result, 5)).toBe(true);
        expect(result.explanation).toContain('春天雨后的清新花园');
    });

    test('clamps color count to the supported range', () => {
        expect(createLocalPalette('calm', 1).colors).toHaveLength(3);
        expect(createLocalPalette('calm', 12).colors).toHaveLength(8);
    });
});

describe('TongYi palette generation', () => {
    test('parses and validates a provider response', async () => {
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

        const result = await service.generatePalette('measured calm', 3);

        expect(result).toEqual({
            colors: ['#102030', '#405060', '#708090'],
            explanation: 'A measured progression.',
            mode: 'ai',
        });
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
});
