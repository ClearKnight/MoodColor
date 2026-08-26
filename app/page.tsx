'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bookmark, Camera, Github, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import {
    createLocalPalette,
    PaletteResponse,
    PaletteStyle,
    PaletteUseCase,
} from '../src/lib/palette';

const examples = [
    'A quiet Sunday morning by the sea',
    'Neon energy after midnight',
    'Warm coffee on a rainy afternoon',
    '春天雨后的清新花园',
];

const useCases: Array<{ value: PaletteUseCase; label: string }> = [
    { value: 'ui', label: 'UI' },
    { value: 'brand', label: 'Brand' },
    { value: 'social', label: 'Social' },
];

const styles: Array<{ value: PaletteStyle; label: string }> = [
    { value: 'calm', label: 'Calm' },
    { value: 'bold', label: 'Bold' },
    { value: 'warm', label: 'Warm' },
    { value: 'minimal', label: 'Minimal' },
];

const dots = [
    { size: 210, top: '6%', left: '8%', color: '#5D7DF5' },
    { size: 150, top: '62%', left: '2%', color: '#FF6B8B' },
    { size: 240, top: '18%', left: '78%', color: '#FFC75F' },
    { size: 120, top: '72%', left: '84%', color: '#5D7DF5' },
    { size: 180, top: '80%', left: '42%', color: '#FF6B8B' },
];

export default function Home() {
    const router = useRouter();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [mood, setMood] = useState('');
    const [colorCount, setColorCount] = useState(5);
    const [useCase, setUseCase] = useState<PaletteUseCase>('ui');
    const [style, setStyle] = useState<PaletteStyle>('calm');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const ambientColors = useMemo(
        () => createLocalPalette(mood || 'soft creative daylight', 5, { useCase, style }).colors,
        [mood, style, useCase],
    );

    useEffect(() => {
        const savedStudio = sessionStorage.getItem('moodcolor.studio');
        if (savedStudio) {
            try {
                const parsed = JSON.parse(savedStudio) as {
                    mood?: string;
                    colorCount?: number;
                    useCase?: PaletteUseCase;
                    style?: PaletteStyle;
                };
                if (typeof parsed.mood === 'string') setMood(parsed.mood);
                if (Number.isInteger(parsed.colorCount) && Number(parsed.colorCount) >= 3 && Number(parsed.colorCount) <= 8) {
                    setColorCount(Number(parsed.colorCount));
                }
                if (useCases.some(option => option.value === parsed.useCase)) setUseCase(parsed.useCase!);
                if (styles.some(option => option.value === parsed.style)) setStyle(parsed.style!);
            } catch {
                sessionStorage.removeItem('moodcolor.studio');
            }
        } else {
            const legacyDraft = sessionStorage.getItem('moodcolor.draft');
            if (legacyDraft) setMood(legacyDraft);
        }
        textareaRef.current?.focus();
    }, []);

    useEffect(() => {
        sessionStorage.setItem('moodcolor.draft', mood);
        sessionStorage.setItem('moodcolor.studio', JSON.stringify({ mood, colorCount, useCase, style }));
        const colors = mood.trim() ? ambientColors : ['#5D7DF5', '#FF6B8B', '#FFC75F'];
        document.body.style.backgroundImage = `linear-gradient(135deg, ${colors
            .map((color, index) => `${color}20 ${index * (100 / Math.max(1, colors.length - 1))}%`)
            .join(', ')})`;
        return () => {
            document.body.style.backgroundImage = '';
        };
    }, [ambientColors, colorCount, mood, style, useCase]);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }, [mood]);

    const generatePalette = async () => {
        const cleanMood = mood.trim();
        if (cleanMood.length < 2) {
            setError('Add a little more detail so the palette has something to work with.');
            textareaRef.current?.focus();
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/palette', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mood: cleanMood, colorCount, useCase, style }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data?.error || 'Palette generation failed.');

            const palette = data as PaletteResponse;
            sessionStorage.setItem('moodcolor.currentPalette', JSON.stringify({
                ...palette,
                mood: cleanMood,
                colorCount,
                createdAt: new Date().toISOString(),
            }));
            router.push('/result');
        } catch {
            setError('We could not finish that palette. Your description is still here, so you can try again.');
            toast.error('Palette generation failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="mood-page">
            <div className="bg-canvas" aria-hidden="true" />
            <div className="color-dots" aria-hidden="true">
                {dots.map((dot, index) => (
                    <span
                        className="color-dot"
                        key={index}
                        style={{
                            width: dot.size,
                            height: dot.size,
                            top: dot.top,
                            left: dot.left,
                            backgroundColor: `${ambientColors[index] || dot.color}24`,
                        }}
                    />
                ))}
            </div>
            <div className="mood-bubbles" aria-hidden="true">
                <span className="bubble" />
                <span className="bubble" />
                <span className="bubble" />
            </div>

            <div className="container">
                <nav className="navbar" aria-label="Main navigation">
                    <Link href="/" className="logo" aria-label="MoodColor home">
                        <span className="logo-icon" aria-hidden="true">M</span>
                        <span>MoodColor</span>
                    </Link>
                    <div className="nav-buttons">
                        <a
                            href="https://github.com/ClearKnight/MoodColor"
                            className="icon-nav-button"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="View source on GitHub"
                            title="GitHub"
                        >
                            <Github size={18} />
                        </a>
                        <Link href="/my-palettes" className="btn btn-outline" aria-label="My Palettes">
                            <Bookmark size={17} />
                            <span className="btn-text">My Palettes</span>
                        </Link>
                    </div>
                </nav>

                <section className="hero">
                    <div className="hero-heading">
                        <h1>Express Your Mood in Colors</h1>
                        <p>Translate your emotions, feelings, and moments into beautiful color palettes that capture their essence</p>
                    </div>

                    <div className="input-form">
                        <div className={`glass-card ${error ? 'has-error' : ''}`}>
                            <div className="input-header">
                                <h2>How are you feeling today?</h2>
                                <span className="character-count">{mood.length}/500</span>
                            </div>
                            <div className="input-container">
                                <textarea
                                    ref={textareaRef}
                                    className="input-field"
                                    placeholder="Describe your mood, memory, or a moment..."
                                    rows={1}
                                    maxLength={500}
                                    value={mood}
                                    onChange={event => {
                                        setMood(event.target.value);
                                        if (error) setError(null);
                                    }}
                                    onKeyDown={event => {
                                        if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                                            event.preventDefault();
                                            if (!isLoading) void generatePalette();
                                        }
                                    }}
                                    aria-describedby={error ? 'mood-error' : undefined}
                                />
                            </div>
                            <div className="creative-context">
                                <div className="context-row">
                                    <span className="context-label" id="use-case-label">For</span>
                                    <div className="context-chips" role="group" aria-labelledby="use-case-label">
                                        {useCases.map(option => (
                                            <button
                                                type="button"
                                                key={option.value}
                                                className={`context-chip ${useCase === option.value ? 'selected' : ''}`}
                                                aria-pressed={useCase === option.value}
                                                onClick={() => setUseCase(option.value)}
                                                disabled={isLoading}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="context-row">
                                    <span className="context-label" id="style-label">Feel</span>
                                    <div className="context-chips" role="group" aria-labelledby="style-label">
                                        {styles.map(option => (
                                            <button
                                                type="button"
                                                key={option.value}
                                                className={`context-chip ${style === option.value ? 'selected' : ''}`}
                                                aria-pressed={style === option.value}
                                                onClick={() => setStyle(option.value)}
                                                disabled={isLoading}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="input-footer">
                                <label className="color-count-label" htmlFor="color-count">
                                    <span className="sr-only">Number of colors</span>
                                    <select
                                        id="color-count"
                                        value={colorCount}
                                        onChange={event => setColorCount(Number(event.target.value))}
                                        disabled={isLoading}
                                    >
                                        {[3, 4, 5, 6, 7, 8].map(count => (
                                            <option key={count} value={count}>{count} colors</option>
                                        ))}
                                    </select>
                                </label>
                                <span className="shortcut-hint">⌘ Enter</span>
                            </div>
                        </div>

                        {error && <p className="inline-error" id="mood-error" role="alert">{error}</p>}

                        <button
                            className="btn-generate"
                            onClick={() => void generatePalette()}
                            disabled={mood.trim().length < 2 || isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="button-spinner" aria-hidden="true" />
                                    Translating your mood...
                                </>
                            ) : (
                                <>
                                    <Camera size={19} />
                                    Transform to Colors
                                </>
                            )}
                        </button>

                        <div className="inspiration" aria-label="Example descriptions">
                            <div className="inspiration-label"><Sparkles size={14} /> Try an idea</div>
                            <div className="inspiration-tags">
                                {examples.map(example => (
                                    <button
                                        type="button"
                                        className="tag"
                                        key={example}
                                        onClick={() => {
                                            setMood(example);
                                            textareaRef.current?.focus();
                                        }}
                                    >
                                        {example}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {isLoading && (
                            <div className="inline-palette-loader" aria-live="polite">
                                {ambientColors.slice(0, colorCount).map(color => (
                                    <span key={color} style={{ backgroundColor: color }} />
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}
