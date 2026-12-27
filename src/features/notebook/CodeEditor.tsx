import { useMemo } from 'react'
import type { KeyboardEvent, Ref } from 'react'

import { highlight } from './highlight'


type CodeEditorProps = {
    label: string
    value: string
    onChange: (value: string) => void
    onRun: (goNext: boolean) => void
    inputRef?: Ref<HTMLTextAreaElement>
}

const INDENT = '    '


// Через execCommand работает отмена, прямая запись её ломает.
function insert(value: string) {
    document.execCommand('insertText', false, value)
}


/*
 * Поле для кода: прозрачный текст поверх раскрашенного. Растёт
 * вместе с кодом. Escape выпускает фокус, чтобы Tab с клавиатуры
 * снова ходил по кнопкам.
 */
function CodeEditor({
    label,
    value,
    onChange,
    onRun,
    inputRef,
}: CodeEditorProps) {
    const parts = useMemo(() => highlight(value), [value])

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        const input = event.currentTarget
        const start = input.value.lastIndexOf('\n', input.selectionStart - 1) + 1
        const line = input.value.slice(start, input.selectionStart)

        if (event.key === 'Enter' && (
            event.shiftKey || event.metaKey || event.ctrlKey
        )) {
            event.preventDefault()
            onRun(event.shiftKey)
        } else if (event.key === 'Escape') {
            input.blur()
        } else if (event.key === 'Tab') {
            event.preventDefault()
            changeIndent(input, start, event.shiftKey)
        } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            const indent = /^\s*/.exec(line)?.[0] ?? ''

            event.preventDefault()
            insert(`\n${indent}${/:\s*$/.test(line) ? INDENT : ''}`)
        }
    }

    function changeIndent(
        input: HTMLTextAreaElement,
        start: number,
        isBack: boolean,
    ) {
        const { selectionStart, selectionEnd } = input
        const isBlock = selectionStart !== selectionEnd

        if (!isBlock && !isBack) {
            insert(INDENT)
            return
        }

        const block = input.value.slice(start, selectionEnd)
        const changed = isBack
            ? block.replace(/^ {1,4}/gm, '')
            : block.replace(/^(?=.)/gm, INDENT)

        input.setSelectionRange(start, selectionEnd)
        insert(changed)

        if (isBlock) {
            input.setSelectionRange(start, start + changed.length)
        }
    }

    return (
        <div
            className="code-editor nb-code"
            // после ввода снова видно начало строк
            onBlur={(event) => event.currentTarget.scrollTo({ left: 0 })}
        >
            <pre aria-hidden="true">
                {parts.map((part, index) => (
                    <span className={part.className} key={index}>
                        {part.text}
                    </span>
                ))}
                {'\n'}
            </pre>

            <textarea
                aria-label={label}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleKeyDown}
                ref={inputRef}
                rows={1}
                spellCheck={false}
                value={value}
                wrap="off"
            />
        </div>
    )
}


export default CodeEditor
