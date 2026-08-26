'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Bookmark, Check, Copy, Download, RefreshCw, Share2 } from 'lucide-react';
import colorConvert from 'color-convert';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';
import { copyToClipboard } from '../lib/utils';
import {
    createLocalPalette,
    PALETTE_STYLES,
    PALETTE_USE_CASES,
    PaletteMode,
    PaletteStyle,
    PaletteUseCase,
    PaletteVariant,
} from '../../src/lib/palette';
import ExportModal from '../components/ui/ExportModal';
import ShareImageCard from '../components/ui/ShareImageCard';
import ShareModal from '../components/ui/ShareModal';

interface CurrentPalette {
    colors: string[];
    explanation: string;
    mood: string;
    colorCount: number;
    mode: PaletteMode;
    useCase: PaletteUseCase;
    style: PaletteStyle;
    variant?: PaletteVariant;
    createdAt: string;
}

interface SavedPalette extends CurrentPalette {
    id: number;
}

const isHex = (value: string) => /^#[0-9A-F]{6}$/i.test(value);

const useCaseLabels: Record<PaletteUseCase, string> = {
    ui: 'UI',
    brand: 'Brand',
    social: 'Social',
};

const styleLabels: Record<PaletteStyle, string> = {
    calm: 'Calm',
    bold: 'Bold',
    warm: 'Warm',
    minimal: 'Minimal',
};

const variantLabels: Record<PaletteVariant, string> = {
    balanced: 'Balanced',
    deeper: 'Deeper',
    brighter: 'Brighter',
};

const applicationLabels: Record<PaletteUseCase, string[]> = {
    ui: ['Background', 'Surface', 'Primary action'],
    brand: ['Core identity', 'Supporting tone', 'Campaign accent'],
    social: ['Canvas', 'Headline', 'Call to action'],
};

function textColorFor(hex: string) {
    const clean = hex.replace('#', '');
    const red = parseInt(clean.slice(0, 2), 16);
    const green = parseInt(clean.slice(2, 4), 16);
    const blue = parseInt(clean.slice(4, 6), 16);
    return (red * 299 + green * 587 + blue * 114) / 1000 > 150 ? '#17171B' : '#FFFFFF';
}

export default function ResultPage() {
    return (
        <Suspense fallback={<ResultLoading />}>
            <ResultContent />
        </Suspense>
    );
}

function ResultLoading() {
    return (
        <main className="mood-page">
            <div className="centered-state" role="status">
                <div className="palette-pulse" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map(index => <span key={index} />)}
                </div>
                <p>Preparing your palette...</p>
            </div>
        </main>
    );
}

function ResultContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const paletteRef = useRef<HTMLDivElement>(null);
    const shareCardRef = useRef<HTMLDivElement>(null);
    const [palette, setPalette] = useState<CurrentPalette | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [copiedColor, setCopiedColor] = useState<string | null>(null);
    const [copiedAll, setCopiedAll] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [shareImageUrl, setShareImageUrl] = useState<string | null>(null);

    useEffect(() => {
        let nextPalette: CurrentPalette | null = null;
        const stored = sessionStorage.getItem('moodcolor.currentPalette');

        if (stored) {
            try {
                const parsed = JSON.parse(stored) as CurrentPalette;
                if (Array.isArray(parsed.colors) && parsed.colors.length >= 3 && parsed.colors.every(isHex)) {
                    nextPalette = {
                        ...parsed,
                        useCase: PALETTE_USE_CASES.includes(parsed.useCase) ? parsed.useCase : 'ui',
                        style: PALETTE_STYLES.includes(parsed.style) ? parsed.style : 'calm',
                    };
                }
            } catch {
                sessionStorage.removeItem('moodcolor.currentPalette');
            }
        }

        // Backward compatibility for old shared links. New generations never put the mood in the URL.
        if (!nextPalette) {
            const legacyColors = searchParams.get('colors')?.split(',').filter(isHex) ?? [];
            const legacyMood = searchParams.get('mood');
            if (legacyColors.length >= 3 && legacyMood) {
                nextPalette = {
                    colors: legacyColors,
                    mood: legacyMood.slice(0, 500),
                    explanation: searchParams.get('explanation')?.slice(0, 1200) || 'A balanced progression shaped around your original description.',
                    colorCount: legacyColors.length,
                    mode: 'local',
                    useCase: 'ui',
                    style: 'calm',
                    createdAt: new Date().toISOString(),
                };
            }
        }

        setPalette(nextPalette);
        setIsReady(true);
    }, [searchParams]);

    useEffect(() => {
        if (!palette) return;
        const gradient = palette.colors
            .map((color, index) => `${color}20 ${index * (100 / Math.max(1, palette.colors.length - 1))}%`)
            .join(', ');
        document.body.style.backgroundImage = `linear-gradient(135deg, ${gradient})`;
        return () => {
            document.body.style.backgroundImage = '';
        };
    }, [palette]);

    if (!isReady) return <ResultLoading />;

    if (!palette) {
        return (
            <main className="mood-page">
                <div className="bg-canvas" aria-hidden="true" />
                <div className="centered-state empty-result">
                    <span className="logo-icon" aria-hidden="true">M</span>
                    <h1>No palette here yet</h1>
                    <p>Create a palette first, then it will appear here.</p>
                    <Link href="/" className="btn btn-primary">Create a palette</Link>
                </div>
            </main>
        );
    }

    const { colors, mood, explanation, mode, useCase, style, variant } = palette;
    const applicationColors = [colors[0], colors[Math.floor((colors.length - 1) / 2)], colors[colors.length - 1]];

    const applyVariant = (nextVariant: PaletteVariant) => {
        const nextDirection = createLocalPalette(mood, palette.colorCount, {
            useCase,
            style,
            variant: nextVariant,
        });
        const updated: CurrentPalette = {
            ...palette,
            ...nextDirection,
            mode: 'local',
            variant: nextVariant,
        };
        setPalette(updated);
        setIsSaved(false);
        sessionStorage.setItem('moodcolor.currentPalette', JSON.stringify(updated));
        toast.success(`${variantLabels[nextVariant]} direction ready`);
    };

    const copyColor = async (color: string) => {
        const copied = await copyToClipboard(color);
        if (!copied) return toast.error('Could not copy that color');
        setCopiedColor(color);
        window.setTimeout(() => setCopiedColor(null), 1400);
        toast.success(`${color} copied`);
    };

    const copyAll = async () => {
        const copied = await copyToClipboard(colors.join(', '));
        if (!copied) return toast.error('Could not copy the palette');
        setCopiedAll(true);
        window.setTimeout(() => setCopiedAll(false), 1600);
        toast.success('Palette copied');
    };

    const savePalette = () => {
        const saved = JSON.parse(localStorage.getItem('savedPalettes') || '[]') as SavedPalette[];
        const duplicate = saved.some(item => item.mood === mood && item.colors.join(',') === colors.join(','));
        if (duplicate) {
            setIsSaved(true);
            return toast.info('This palette is already saved');
        }
        if (saved.length >= 20) return toast.error('Your collection is full. Remove an older palette first.');

        saved.unshift({ ...palette, id: Date.now() });
        localStorage.setItem('savedPalettes', JSON.stringify(saved));
        setIsSaved(true);
        toast.success('Saved to My Palettes');
    };

    const exportPng = async () => {
        if (!paletteRef.current) return;
        try {
            const canvas = await html2canvas(paletteRef.current, { scale: 2, backgroundColor: '#FFFFFF' });
            const link = document.createElement('a');
            link.download = `moodcolor-${mood.replace(/[^a-z0-9]/gi, '-').slice(0, 24) || 'palette'}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            toast.success('PNG downloaded');
        } catch {
            toast.error('Could not export the image');
        }
    };

    const sharePalette = async () => {
        if (!shareCardRef.current) return;
        try {
            const canvas = await html2canvas(shareCardRef.current, { scale: 2, backgroundColor: null });
            setShareImageUrl(canvas.toDataURL('image/png'));
        } catch {
            toast.error('Could not create the share image');
        }
    };

    const safeName = mood
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase() || 'moodcolor';
    const generateCss = (format: 'css' | 'scss') => format === 'css'
        ? `:root {\n${colors.map((color, index) => `  --${safeName}-${index + 1}: ${color};`).join('\n')}\n}`
        : colors.map((color, index) => `$${safeName}-${index + 1}: ${color};`).join('\n');

    return (
        <main className="mood-page result-page">
            <div className="bg-canvas" aria-hidden="true" />
            <div className="container">
                <nav className="navbar" aria-label="Result navigation">
                    <Link href="/" className="logo" aria-label="MoodColor home">
                        <span className="logo-icon" aria-hidden="true">M</span>
                        <span>MoodColor</span>
                    </Link>
                    <div className="nav-buttons">
                        <Link href="/my-palettes" className="btn btn-outline" aria-label="My Palettes">
                            <Bookmark size={17} />
                            <span className="btn-text">My Palettes</span>
                        </Link>
                        <button type="button" className="btn-back" onClick={() => router.push('/')}>
                            <ArrowLeft size={17} />
                            <span>Edit mood</span>
                        </button>
                    </div>
                </nav>

                <section className="result">
                    <header className="result-header">
                        <div className="result-eyebrow">
                            <span className={`generation-mode ${mode}`}>
                                {variant ? 'Local direction' : mode === 'ai' ? 'AI generated' : 'Local studio'}
                            </span>
                            <span>{useCaseLabels[useCase]} · {styleLabels[style]}</span>
                            <span>{colors.length} colors</span>
                        </div>
                        <h1>Your Mood Palette</h1>
                        <p className="mood-description">“{mood}”</p>
                    </header>

                    <div className="palette-capture" ref={paletteRef}>
                        <div className="palette modern-palette" role="list" aria-label="Generated colors">
                            {colors.map((color, index) => (
                                <button
                                    key={`${color}-${index}`}
                                    className="color-block"
                                    style={{ backgroundColor: color, color: textColorFor(color) }}
                                    onClick={() => void copyColor(color)}
                                    role="listitem"
                                    aria-label={`Copy color ${color}`}
                                >
                                    <span className="color-index">0{index + 1}</span>
                                    <span className="color-hex-display">{color}</span>
                                    <span className="copy-indicator">
                                        {copiedColor === color ? <Check size={16} /> : <Copy size={16} />}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="color-meaning">
                        <p>{explanation}</p>
                    </div>

                    <section className="direction-tools" aria-labelledby="apply-direction-title">
                        <div className="direction-panel application-panel">
                            <div className="direction-heading">
                                <div>
                                    <span className="section-kicker">Use the palette</span>
                                    <h2 id="apply-direction-title">Apply this direction</h2>
                                </div>
                                <span className="direction-context">{useCaseLabels[useCase]} · {styleLabels[style]}</span>
                            </div>
                            <div className="application-roles">
                                {applicationLabels[useCase].map((label, index) => (
                                    <button
                                        type="button"
                                        className="application-role"
                                        key={label}
                                        onClick={() => void copyColor(applicationColors[index])}
                                        aria-label={`Copy ${label} color ${applicationColors[index]}`}
                                    >
                                        <span className="role-swatch" style={{ backgroundColor: applicationColors[index] }} />
                                        <span className="role-copy">
                                            <strong>{label}</strong>
                                            <span>{applicationColors[index]}</span>
                                        </span>
                                        {copiedColor === applicationColors[index] ? <Check size={16} /> : <Copy size={16} />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="direction-panel variant-panel">
                            <div className="direction-heading">
                                <div>
                                    <span className="section-kicker">Explore locally</span>
                                    <h2>Try another direction</h2>
                                </div>
                                <RefreshCw size={18} aria-hidden="true" />
                            </div>
                            <div className="variant-options" role="group" aria-label="Palette direction">
                                {(Object.keys(variantLabels) as PaletteVariant[]).map(option => (
                                    <button
                                        type="button"
                                        className={`variant-option ${variant === option ? 'selected' : ''}`}
                                        aria-pressed={variant === option}
                                        key={option}
                                        onClick={() => applyVariant(option)}
                                    >
                                        {variantLabels[option]}
                                    </button>
                                ))}
                            </div>
                            <p>Instant variations use the same mood and creative context without another AI request.</p>
                        </div>
                    </section>

                    <div className="actions" aria-label="Palette actions">
                        <button className={`action-btn action-btn-primary ${copiedAll ? 'copied' : ''}`} onClick={() => void copyAll()}>
                            {copiedAll ? <Check size={18} /> : <Copy size={18} />}
                            {copiedAll ? 'Copied' : 'Copy all'}
                        </button>
                        <button className="action-btn action-btn-secondary" onClick={savePalette}>
                            {isSaved ? <Check size={18} /> : <Bookmark size={18} />}
                            {isSaved ? 'Saved' : 'Save'}
                        </button>
                        <button className="action-btn action-btn-secondary" onClick={() => setIsExportOpen(true)}>
                            <Download size={18} /> Export
                        </button>
                        <button className="action-btn action-btn-secondary" onClick={() => void sharePalette()}>
                            <Share2 size={18} /> Share
                        </button>
                    </div>
                </section>
            </div>

            <div ref={shareCardRef} className="offscreen-share-card" aria-hidden="true">
                <ShareImageCard title={mood} colors={colors} />
            </div>

            <ExportModal
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                colors={colors}
                mood={mood}
                onExportPNG={() => void exportPng()}
                generateCSSCode={generateCss}
                generateHEXCode={() => colors.join('\n')}
                generateRGBCode={() => colors.map(color => {
                    const value = colorConvert.hex.rgb(color.replace('#', ''));
                    return `rgb(${value.join(', ')})`;
                }).join('\n')}
                generateHSLCode={() => colors.map(color => {
                    const value = colorConvert.hex.hsl(color.replace('#', ''));
                    return `hsl(${value[0]}, ${value[1]}%, ${value[2]}%)`;
                }).join('\n')}
            />
            <ShareModal
                isOpen={Boolean(shareImageUrl)}
                onClose={() => setShareImageUrl(null)}
                imageUrl={shareImageUrl}
                mood={mood}
            />
        </main>
    );
}
