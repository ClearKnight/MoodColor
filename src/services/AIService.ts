import { createLocalPalette, isValidPalette, PaletteResponse } from '../lib/palette';

export type { PaletteResponse } from '../lib/palette';

export interface AIService {
    generatePalette(mood: string, colorCount?: number): Promise<PaletteResponse>;
}

type Fetcher = typeof fetch;

export class LocalPaletteService implements AIService {
    async generatePalette(mood: string, colorCount: number = 5): Promise<PaletteResponse> {
        return createLocalPalette(mood, colorCount);
    }
}

export class TongYiService implements AIService {
    private readonly apiEndpoint = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';
    private readonly cache = new Map<string, { data: PaletteResponse; timestamp: number }>();
    private readonly cacheTtl = 60_000;

    constructor(
        private readonly apiKey: string,
        private readonly fetcher: Fetcher = fetch,
    ) {}

    async generatePalette(mood: string, colorCount: number = 5): Promise<PaletteResponse> {
        const safeCount = Math.max(3, Math.min(8, Math.round(colorCount)));
        const cacheKey = `${mood.trim().toLowerCase()}_${safeCount}`;
        const cached = this.cache.get(cacheKey);

        if (cached && Date.now() - cached.timestamp < this.cacheTtl) {
            return cached.data;
        }

        const result = await this.fetchPalette(mood, safeCount);
        this.cache.set(cacheKey, { data: result, timestamp: Date.now() });
        return result;
    }

    private async fetchPalette(mood: string, colorCount: number): Promise<PaletteResponse> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
                const response = await this.fetcher(this.apiEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${this.apiKey}`,
                    },
                    body: JSON.stringify({
                        model: 'qwen-turbo',
                        input: {
                            messages: [
                                {
                                    role: 'system',
                                    content: `You are a senior color designer. Return strict JSON with exactly ${colorCount} valid six-digit HEX colors and a concise 2-3 sentence explanation. Use this schema only: {"colors":["#000000"],"explanation":"..."}. Build a cohesive, accessible palette with a clear progression.`,
                                },
                                {
                                    role: 'user',
                                    content: `Create a ${colorCount}-color palette for: ${mood}`,
                                },
                            ],
                        },
                        parameters: { result_format: 'text' },
                    }),
                    signal: AbortSignal.timeout(20_000),
                });

                if (!response.ok) {
                    throw new Error(`Provider returned HTTP ${response.status}`);
                }

                const payload = await response.json();
                const content = payload?.output?.text;
                if (typeof content !== 'string') {
                    throw new Error('Provider response did not contain text');
                }

                const start = content.indexOf('{');
                const end = content.lastIndexOf('}');
                if (start < 0 || end <= start) {
                    throw new Error('Provider response did not contain JSON');
                }

                const parsed = JSON.parse(content.slice(start, end + 1));
                if (!isValidPalette(parsed, colorCount)) {
                    throw new Error('Provider response failed palette validation');
                }

                return {
                    colors: parsed.colors.map((color: string) => color.toUpperCase()),
                    explanation: parsed.explanation.trim(),
                    mode: 'ai',
                };
            } catch (error) {
                lastError = error instanceof Error ? error : new Error('Unknown provider error');
                if (attempt === 0) {
                    await new Promise(resolve => setTimeout(resolve, 350));
                }
            }
        }

        throw lastError ?? new Error('Palette provider failed');
    }
}

export class AIServiceFactory {
    static createService(): AIService {
        const apiKey = process.env.TONGYI_API_KEY?.trim();
        return apiKey ? new TongYiService(apiKey) : new LocalPaletteService();
    }
}
