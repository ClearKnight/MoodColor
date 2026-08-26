'use client';

import { Download, X } from 'lucide-react';

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageUrl: string | null;
    mood?: string;
}

export default function ShareModal({ isOpen, onClose, imageUrl, mood }: ShareModalProps) {
    if (!isOpen || !imageUrl) return null;

    const download = () => {
        const link = document.createElement('a');
        link.download = `moodcolor-${mood?.replace(/[^a-z0-9]/gi, '-').slice(0, 24) || 'share'}.png`;
        link.href = imageUrl;
        link.click();
        onClose();
    };

    return (
        <div className="modal-overlay" onMouseDown={onClose} role="presentation">
            <section className="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title" onMouseDown={event => event.stopPropagation()}>
                <header className="modal-header">
                    <span className="modal-icon-spacer" />
                    <h2 id="share-title">Share your palette</h2>
                    <button className="modal-icon-button" onClick={onClose} aria-label="Close share dialog"><X size={20} /></button>
                </header>
                <div className="share-preview">
                    {/* Data URLs generated in the browser are not compatible with Next image optimization. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt={`Share image for ${mood || 'MoodColor palette'}`} />
                </div>
                <div className="modal-actions share-actions">
                    <button className="btn btn-primary" onClick={download}><Download size={17} /> Download image</button>
                </div>
            </section>
        </div>
    );
}
