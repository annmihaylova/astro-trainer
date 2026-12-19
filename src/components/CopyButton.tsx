import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'


type CopyButtonProps = {
    // текст берём в момент нажатия
    getText: () => string
}


function CopyButton({ getText }: CopyButtonProps) {
    const [isCopied, setIsCopied] = useState(false)

    useEffect(() => {
        if (!isCopied) {
            return
        }

        const timer = window.setTimeout(
            () => setIsCopied(false),
            1500,
        )

        return () => window.clearTimeout(timer)
    }, [isCopied])

    return (
        <button
            aria-label={isCopied ? 'Скопировано' : 'Скопировать код'}
            className="nb-copy"
            onClick={() => {
                navigator.clipboard
                    .writeText(getText())
                    .then(() => setIsCopied(true))
                    .catch(() => setIsCopied(false))
            }}
            title={isCopied ? 'Скопировано' : 'Скопировать код'}
            type="button"
        >
            {isCopied ? <Check size={14} /> : <Copy size={14} />}
        </button>
    )
}


export default CopyButton
