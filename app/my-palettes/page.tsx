'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Copy, ExternalLink, Palette, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { copyToClipboard } from '../lib/utils';
import type { PaletteMode, PaletteStyle, PaletteUseCase, PaletteVariant } from '../../src/lib/palette';

interface SavedPalette {
    id: number;
    colors: string[];
    explanation: string;
    mood: string;
    createdAt: string;
    colorCount?: number;
    mode?: PaletteMode;
    useCase?: PaletteUseCase;
    style?: PaletteStyle;
    variant?: PaletteVariant;
}

export default function MyPalettes() {
    const router = useRouter();
    const [palettes, setPalettes] = useState<SavedPalette[]>([]);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('savedPalettes') || '[]');
            setPalettes(Array.isArray(stored) ? stored : []);
        } catch {
            toast.error('Could not load your palettes');
        }
    }, []);

    const remove = (id: number) => {
        const next = palettes.filter(palette => palette.id !== id);
        setPalettes(next);
        localStorage.setItem('savedPalettes', JSON.stringify(next));
        setDeleteId(null);
        toast.success('Palette removed');
    };

    const copyAll = async (palette: SavedPalette) => {
        if (!(await copyToClipboard(palette.colors.join(', ')))) return toast.error('Could not copy the palette');
        setCopiedId(palette.id);
        window.setTimeout(() => setCopiedId(null), 1400);
        toast.success('Palette copied');
    };

    const open = (palette: SavedPalette) => {
        const useCase = palette.useCase || 'ui';
        const style = palette.style || 'calm';
        sessionStorage.setItem('moodcolor.currentPalette', JSON.stringify({
            ...palette,
            colorCount: palette.colorCount || palette.colors.length,
            mode: palette.mode || 'local',
            useCase,
            style,
        }));
        sessionStorage.setItem('moodcolor.draft', palette.mood);
        sessionStorage.setItem('moodcolor.studio', JSON.stringify({
            mood: palette.mood,
            colorCount: palette.colorCount || palette.colors.length,
            useCase,
            style,
        }));
        router.push('/result');
    };

    return (
        <main className="mood-page saved-page">
            <div className="bg-canvas" aria-hidden="true" />
            <div className="container">
                <nav className="navbar" aria-label="Saved palettes navigation">
                    <Link href="/" className="logo" aria-label="MoodColor home">
                        <span className="logo-icon" aria-hidden="true">M</span>
                        <span>MoodColor</span>
                    </Link>
                    <Link href="/" className="btn-back"><ArrowLeft size={17} /> Back to studio</Link>
                </nav>

                <section className="my-palettes-section">
                    <header className="result-header collection-header">
                        <span className="collection-kicker"><Palette size={16} /> Collection</span>
                        <h1>My Saved Palettes</h1>
                        <p>{palettes.length ? `${palettes.length} palette${palettes.length === 1 ? '' : 's'} saved in this browser` : 'Your personal color library'}</p>
                    </header>

                    {palettes.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-state-icon"><Palette size={30} /></span>
                            <h2>No saved palettes yet</h2>
                            <p>Your saved work will stay here in this browser.</p>
                            <Link href="/" className="btn btn-primary">Create a palette</Link>
                        </div>
                    ) : (
                        <div className="saved-palettes-grid">
                            {palettes.map(palette => (
                                <article className="saved-palette-card" key={palette.id}>
                                    <button className="modern-palette-strip" onClick={() => open(palette)} aria-label={`Open ${palette.mood} palette`}>
                                        {palette.colors.map((color, index) => (
                                            <span className="modern-color-block" key={`${color}-${index}`} style={{ backgroundColor: color }}>
                                                <span className="color-hex-display">{color}</span>
                                            </span>
                                        ))}
                                    </button>
                                    <div className="modern-palette-info">
                                        <div className="palette-card-copy">
                                            <h2 className="palette-name">{palette.mood}</h2>
                                            <time dateTime={palette.createdAt}>{new Date(palette.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time>
                                        </div>
                                        <div className="palette-actions-modern">
                                            <button className="icon-button" onClick={() => open(palette)} title="Open palette" aria-label="Open palette">
                                                <ExternalLink size={18} />
                                            </button>
                                            <button className="icon-button" onClick={() => void copyAll(palette)} title="Copy all colors" aria-label="Copy all colors">
                                                {copiedId === palette.id ? <Check size={18} /> : <Copy size={18} />}
                                            </button>
                                            <button className="icon-button danger" onClick={() => setDeleteId(palette.id)} title="Delete palette" aria-label="Delete palette">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                    {deleteId === palette.id && (
                                        <div className="delete-confirm-modern" role="alertdialog" aria-label="Delete this palette?">
                                            <p>Delete this palette?</p>
                                            <div className="delete-confirm-buttons">
                                                <button className="confirm-no" onClick={() => setDeleteId(null)}>Cancel</button>
                                                <button className="confirm-yes" onClick={() => remove(palette.id)}>Delete</button>
                                            </div>
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
