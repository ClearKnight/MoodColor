export type PaletteMode = 'ai' | 'local';

export interface PaletteResponse {
    colors: string[];
    explanation: string;
    mode: PaletteMode;
}

const HEX_PATTERN = /^#[0-9A-F]{6}$/i;

const profiles = [
    { words: ['calm', 'quiet', 'peace', 'ocean', 'serene', '平静', '安静', '海'], hue: 202, saturation: 42 },
    { words: ['warm', 'cozy', 'sunset', 'home', '温暖', '日落', '家'], hue: 23, saturation: 65 },
    { words: ['energy', 'bold', 'passion', 'fire', '活力', '热情', '火'], hue: 353, saturation: 72 },
    { words: ['fresh', 'spring', 'garden', 'nature', '清新', '春天', '花园', '自然'], hue: 116, saturation: 38 },
    { words: ['night', 'mystery', 'space', '夜晚', '神秘', '宇宙'], hue: 252, saturation: 44 },
    { words: ['joy', 'happy', 'sunny', '快乐', '开心', '阳光'], hue: 48, saturation: 74 },
];

function hashText(value: string): number {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
    const s = saturation / 100;
    const l = lightness / 100;
    const chroma = (1 - Math.abs(2 * l - 1)) * s;
    const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = l - chroma / 2;
    let [red, green, blue] = [0, 0, 0];

    if (hue < 60) [red, green, blue] = [chroma, x, 0];
    else if (hue < 120) [red, green, blue] = [x, chroma, 0];
    else if (hue < 180) [red, green, blue] = [0, chroma, x];
    else if (hue < 240) [red, green, blue] = [0, x, chroma];
    else if (hue < 300) [red, green, blue] = [x, 0, chroma];
    else [red, green, blue] = [chroma, 0, x];

    return `#${[red, green, blue]
        .map(channel => Math.round((channel + m) * 255).toString(16).padStart(2, '0'))
        .join('')}`.toUpperCase();
}

export function createLocalPalette(mood: string, colorCount: number = 5): PaletteResponse {
    const normalized = mood.trim().toLowerCase() || 'open morning light';
    const count = Math.max(3, Math.min(8, Math.round(colorCount)));
    const seed = hashText(normalized);
    const matched = profiles.find(profile => profile.words.some(word => normalized.includes(word)));
    const baseHue = matched?.hue ?? seed % 360;
    const baseSaturation = matched?.saturation ?? 38 + (seed % 24);
    const offsets = [-24, -10, 0, 17, 35, 52, 72, 96];
    const lightnesses = [20, 33, 46, 59, 70, 80, 88, 94];
    const colors = Array.from({ length: count }, (_, index) => {
        const hue = (baseHue + offsets[index] + ((seed >> (index % 16)) % 9) + 360) % 360;
        const saturation = Math.max(24, Math.min(76, baseSaturation + (index % 3) * 4 - 4));
        return hslToHex(hue, saturation, lightnesses[index]);
    });

    const label = mood.trim() || 'your idea';
    return {
        colors,
        explanation: `This palette translates “${label}” into a measured progression from grounded depth to open light. The shifts in hue keep the set expressive while the shared saturation gives it enough cohesion for a single visual system.`,
        mode: 'local',
    };
}

export function isValidPalette(value: unknown, expectedCount: number): value is PaletteResponse {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Partial<PaletteResponse>;
    return Array.isArray(candidate.colors)
        && candidate.colors.length === expectedCount
        && candidate.colors.every(color => typeof color === 'string' && HEX_PATTERN.test(color))
        && typeof candidate.explanation === 'string'
        && candidate.explanation.trim().length > 0;
}
