'use client';

import { Toaster } from 'sonner';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            {children}
            <Toaster position="bottom-center" richColors closeButton />
        </>
    );
}
