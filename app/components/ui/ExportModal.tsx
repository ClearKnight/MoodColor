'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Braces, Check, Copy, Download, FileCode2, Image as ImageIcon, List, X } from 'lucide-react';
import { toast } from 'sonner';
import { copyToClipboard } from '../../lib/utils';

type CodeFormat = 'CSS' | 'SCSS' | 'HEX' | 'RGB' | 'HSL';

interface ExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    colors: string[];
    mood: string;
    onExportPNG: () => void;
    generateCSSCode: (format: 'css' | 'scss') => string;
    generateHEXCode: () => string;
    generateRGBCode: () => string;
    generateHSLCode: () => string;
}

export default function ExportModal({
    isOpen,
    onClose,
    mood,
    onExportPNG,
    generateCSSCode,
    generateHEXCode,
    generateRGBCode,
    generateHSLCode,
}: ExportModalProps) {
    const [format, setFormat] = useState<CodeFormat | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setFormat(null);
        setCopied(false);
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const codeFor = (value: CodeFormat) => {
        if (value === 'CSS') return generateCSSCode('css');
        if (value === 'SCSS') return generateCSSCode('scss');
        if (value === 'HEX') return generateHEXCode();
        if (value === 'RGB') return generateRGBCode();
        return generateHSLCode();
    };
    const code = format ? codeFor(format) : '';

    const copyCode = async () => {
        if (!(await copyToClipboard(code))) return toast.error('Could not copy the code');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
        toast.success(`${format} copied`);
    };

    const downloadCode = () => {
        if (!format) return;
        const extension = format === 'CSS' ? 'css' : format === 'SCSS' ? 'scss' : 'txt';
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `moodcolor-${mood.replace(/[^a-z0-9]/gi, '-').slice(0, 20) || 'palette'}-${format.toLowerCase()}.${extension}`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('File downloaded');
    };

    const options: Array<{ format: CodeFormat; label: string; icon: typeof Braces }> = [
        { format: 'CSS', label: 'CSS variables', icon: Braces },
        { format: 'SCSS', label: 'SCSS variables', icon: FileCode2 },
        { format: 'HEX', label: 'HEX list', icon: List },
        { format: 'RGB', label: 'RGB list', icon: List },
        { format: 'HSL', label: 'HSL list', icon: List },
    ];

    return (
        <div className="modal-overlay" onMouseDown={onClose} role="presentation">
            <section
                className="export-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="export-title"
                onMouseDown={event => event.stopPropagation()}
            >
                <header className="modal-header">
                    {format ? (
                        <button className="modal-icon-button" onClick={() => setFormat(null)} aria-label="Back to formats">
                            <ArrowLeft size={20} />
                        </button>
                    ) : <span className="modal-icon-spacer" />}
                    <h2 id="export-title">{format ? `${format} code` : 'Export palette'}</h2>
                    <button className="modal-icon-button" onClick={onClose} aria-label="Close export dialog">
                        <X size={20} />
                    </button>
                </header>

                {format ? (
                    <div className="code-export-view">
                        <pre><code>{code}</code></pre>
                        <div className="modal-actions">
                            <button className="btn btn-outline" onClick={downloadCode}><Download size={17} /> Download</button>
                            <button className="btn btn-primary" onClick={() => void copyCode()}>
                                {copied ? <Check size={17} /> : <Copy size={17} />}
                                {copied ? 'Copied' : 'Copy code'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="export-options">
                        <button className="export-option" onClick={() => { onExportPNG(); onClose(); }}>
                            <ImageIcon size={24} />
                            <span>PNG image</span>
                        </button>
                        {options.map(option => {
                            const Icon = option.icon;
                            return (
                                <button className="export-option" key={option.format} onClick={() => setFormat(option.format)}>
                                    <Icon size={24} />
                                    <span>{option.label}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
