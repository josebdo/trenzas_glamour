'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('Error in Services page:', error)
    }, [error])

    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 rounded-full bg-destructive/10 p-3 text-destructive">
                <AlertTriangle size={32} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-foreground">
                Algo salió mal
            </h2>
            <p className="mt-2 max-w-md text-muted-foreground">
                Hubo un error al cargar el catálogo de servicios. Por favor, intenta de nuevo.
            </p>
            {process.env.NODE_ENV === 'development' && (
                <pre className="mt-4 max-w-full overflow-auto rounded-lg bg-muted p-4 text-left text-xs text-muted-foreground">
                    {error.message}
                    {error.stack && `\n\nStack:\n${error.stack}`}
                </pre>
            )}
            <Button
                onClick={() => reset()}
                className="mt-8 gap-2"
            >
                <RotateCcw size={16} /> Reintentar
            </Button>
        </div>
    )
}
