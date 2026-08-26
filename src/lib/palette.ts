export type PaletteMode = 'ai' | 'local';
export type PaletteUseCase = 'ui' | 'brand' | 'social';
export type PaletteStyle = 'calm' | 'bold' | 'warm' | 'minimal';
export type PaletteVariant = 'balanced' | 'deeper' | 'brighter';

export interface PaletteContext {
    useCase?: PaletteUseCase;
    style?: PaletteStyle;
    variant?: PaletteVariant;
}

export interface PaletteResponse {
    colors: string[];
    explanation: string;
    mode: PaletteMode;
    useCase: PaletteUseCase;
    style: PaletteStyle;
}

export const PALETTE_USE_CASES: PaletteUseCase[] = ['ui', 'brand', 'social'];
export const PALETTE_STYLES: PaletteStyle[] = ['calm', 'bold', 'warm', 'minimal'];
export const PALETTE_VARIANTS: PaletteVariant[] = ['balanced', 'deeper', 'brighter'];

const HEX_PATTERN = /^#[0-9A-F]{6}$/i;

const profiles = [
    { words: ['calm', 'quiet', 'peace', 'ocean', 'serene', '平静', '安静', '海'], hue: 202, saturation: 42 },
    { words: ['warm', 'cozy', 'sunset', 'home', '温暖', '日落', '家'], hue: 23, saturation: 65 },
    { words: ['energy', 'bold', 'passion', 'fire', '活力', '热情', '火'], hue: 353, saturation: 72 },
    { words: ['fresh', 'spring', 'garden', 'nature', '清新', '春天', '花园', '自然'], hue: 116, saturation: 38 },
    { words: ['night', 'mystery', 'space', '夜晚', '神秘', '宇宙'], hue: 252, saturation: 44 },
    { words: ['joy', 'happy', 'sunny', '快乐', '开心', '阳光'], hue: 48, saturation: 74 },
];

const styleSettings: Record<PaletteStyle, { hueShift: number; saturation: number; contrast: number }> = {
    calm: { hueShift: 0, saturation: -10, contrast: -3 },
    bold: { hueShift: 7, saturation: 14, contrast: 7 },
    warm: { hueShift: -18, saturation: 6, contrast: 1 },
    minimal: { hueShift: 0, saturation: -20, contrast: -7 },
};

const useCaseSettings: Record<PaletteUseCase, { hueSpread: number; saturation: number; contrast: number }> = {
    ui: { hueSpread: 0.72, saturation: -3, contrast: 0 },
    brand: { hueSpread: 1, saturation: 5, contrast: 3 },
    social: { hueSpread: 1.22, saturation: 10, contrast: 6 },
};

const variantSettings: Record<PaletteVariant, { hueShift: number; saturation: number; lightness: number; contrast: number }> = {
    balanced: { hueShift: 0, saturation: 0, lightness: 0, contrast: 0 },
    deeper: { hueShift: -8, saturation: 5, lightness: -8, contrast: 5 },
    brighter: { hueShift: 10, saturation: 7, lightness: 8, contrast: -2 },
};

function hashText(value: string): number {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function clamp(value: number, minimum: number, maximum: number): number {
    return Math.max(minimum, Math.min(maximum, value));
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

export function createLocalPalette(
    mood: string,
    colorCount: number = 5,
    context: PaletteContext = {},
): PaletteResponse {
    const useCase = context.useCase ?? 'ui';
    const style = context.style ?? 'calm';
    const variant = context.variant ?? 'balanced';
    const normalized = mood.trim().toLowerCase() || 'open morning light';
    const count = clamp(Math.round(colorCount), 3, 8);
    const seed = hashText(`${normalized}:${useCase}:${style}`);
    const matched = profiles.find(profile => profile.words.some(word => normalized.includes(word)));
    const styleConfig = styleSettings[style];
    const useCaseConfig = useCaseSettings[useCase];
    const variantConfig = variantSettings[variant];
    const semanticHue = matched?.hue ?? seed % 360;
    const styledHue = style === 'warm' ? semanticHue * 0.38 + 25 * 0.62 : semanticHue;
    const baseHue = styledHue + styleConfig.hueShift + variantConfig.hueShift;
    const baseSaturation = (matched?.saturation ?? 38 + (seed % 24))
        + styleConfig.saturation
        + useCaseConfig.saturation
        + variantConfig.saturation;
    const baseOffsets = [-24, -10, 0, 17, 35, 52, 72, 96];
    const baseLightnesses = [20, 33, 46, 59, 70, 80, 88, 94];
    const totalContrast = styleConfig.contrast + useCaseConfig.contrast + variantConfig.contrast;

    const colors = Array.from({ length: count }, (_, index) => {
        const progress = count === 1 ? 0 : index / (count - 1);
        const contrastDirection = (progress - 0.5) * 2;
        const sourceIndex = Math.round(progress * (baseLightnesses.length - 1));
        const hue = (
            baseHue
            + baseOffsets[sourceIndex] * useCaseConfig.hueSpread
            + ((seed >> (index % 16)) % 9)
            + 360
        ) % 360;
        const saturation = clamp(baseSaturation + (index % 3) * 4 - 4, 18, 84);
        const lightness = clamp(
            baseLightnesses[sourceIndex] + variantConfig.lightness + contrastDirection * totalContrast,
            12,
            96,
        );
        return hslToHex(hue, saturation, lightness);
    });

    const label = mood.trim() || 'your idea';
    const direction = `${style} ${useCase}`;
    return {
        colors,
        explanation: `This ${direction} direction translates “${label}” into a progression from grounded depth to open light. The shifts in hue create character, while the shared saturation keeps the palette cohesive and ready to apply.`,
        mode: 'local',
        useCase,
        style,
    };
}

export function isValidPalette(value: unknown, expectedCount: number): value is Pick<PaletteResponse, 'colors' | 'explanation'> {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Partial<PaletteResponse>;
    return Array.isArray(candidate.colors)
        && candidate.colors.length === expectedCount
        && candidate.colors.every(color => typeof color === 'string' && HEX_PATTERN.test(color))
        && typeof candidate.explanation === 'string'
        && candidate.explanation.trim().length > 0;
}
