import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { defineText, useText } from '../i18n/text'


const text = defineText({
    ru: {
        copied: 'Скопировано',
        copy: 'Скопировать код',
    },
    en: {
        copied: 'Copied',
        copy: 'Copy code',
    },
})


type CopyButtonProps = {
    // текст берём в момент нажатия
    getText: () => string
}


function CopyButton({ getText }: CopyButtonProps) {
    const t = useText(text)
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
            aria-label={isCopied ? t.copied : t.copy}
            className="nb-copy"
            onClick={() => {
                navigator.clipboard
                    .writeText(getText())
                    .then(() => setIsCopied(true))
                    .catch(() => setIsCopied(false))
            }}
            title={isCopied ? t.copied : t.copy}
            type="button"
        >
            {isCopied ? <Check size={14} /> : <Copy size={14} />}
        </button>
    )
}


export default CopyButton
