import {
    useEffect,
    useEffectEvent,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'

import { pressBackspace, pressEnter, typeCharacter } from './editing'
import type { Edit } from './editing'
import { highlight } from './highlight'
import SuggestionMenu from './SuggestionMenu'
import type { Suggestions } from './suggestions'


export type SuggestAt = (
    before: string,
    after: string,
    // попросили сами, а не просто печатают
    isAsked: boolean,
) => Promise<Suggestions | null>

type CodeEditorProps = {
    label: string
    value: string
    onChange: (value: string) => void
    onRun: (goNext: boolean) => void
    suggest: SuggestAt
}

type Menu = Suggestions & {
    // курсор, для которого подобраны подсказки
    caret: number
    selected: number
}

const INDENT = '    '


// Через execCommand работает отмена, прямая запись её ломает.
function insert(value: string) {
    document.execCommand('insertText', false, value)
}


/*
 * Поле для кода: прозрачный текст поверх раскрашенного. Растёт
 * вместе с кодом. Escape закрывает подсказки, а без них выпускает
 * фокус, чтобы Tab с клавиатуры снова ходил по кнопкам.
 */
function CodeEditor({
    label,
    value,
    onChange,
    onRun,
    suggest,
}: CodeEditorProps) {
    const parts = useMemo(() => highlight(value), [value])
    const menuId = useId()
    const inputRef = useRef<HTMLTextAreaElement | null>(null)
    const codeRef = useRef<HTMLPreElement | null>(null)
    const requestRef = useRef(0)
    // где курсор стоял, когда искали подсказки
    const caretRef = useRef(0)
    const isInsertingRef = useRef(false)
    const [menu, setMenu] = useState<Menu | null>(null)

    function closeMenu() {
        requestRef.current += 1
        setMenu(null)
    }

    async function openMenu(input: HTMLTextAreaElement, isAsked = false) {
        requestRef.current += 1
        const request = requestRef.current
        const caret = input.selectionStart

        caretRef.current = caret

        const found = await suggest(
            input.value.slice(0, caret),
            input.value.slice(caret),
            isAsked,
        ).catch(() => null)

        // пока искали, могли напечатать дальше или уйти
        if (request === requestRef.current) {
            setMenu(found && document.activeElement === input
                ? { ...found, caret, selected: 0 }
                : null)
        }
    }

    function choose(index: number) {
        const input = inputRef.current

        if (!menu || !input) {
            return
        }

        const end = index < menu.endingItems ? menu.ending : ''

        closeMenu()
        input.focus()
        input.setSelectionRange(menu.caret - menu.replaced, menu.caret)
        isInsertingRef.current = true
        insert(menu.items[index] + end)
        isInsertingRef.current = false
    }

    function apply(input: HTMLTextAreaElement, edit: Edit) {
        isInsertingRef.current = true
        input.setSelectionRange(edit.from, edit.to)

        if (edit.text) {
            insert(edit.text)
        } else if (edit.from < edit.to) {
            document.execCommand('delete')
        }

        isInsertingRef.current = false
        input.setSelectionRange(edit.start, edit.end)
    }

    /*
     * Знаки, которые ходят парами. Смотрим на сам ввод, а не на клавиши:
     * экранная клавиатура о нажатых клавишах не сообщает.
     */
    const handleBeforeInput = useEffectEvent((event: InputEvent) => {
        const input = inputRef.current

        if (!input || isInsertingRef.current || event.isComposing) {
            return
        }

        const { selectionStart: start, selectionEnd: end, value: code } = input
        let edit: Edit | null = null

        if (event.inputType === 'deleteContentBackward' && start === end) {
            edit = pressBackspace(code, start)
        } else if (event.inputType === 'insertText' && event.data?.length === 1) {
            edit = typeCharacter(code, start, end, event.data)
        }

        if (!edit) {
            return
        }

        event.preventDefault()
        apply(input, edit)

        // после скобки или кавычки сразу видно параметры и столбцы
        if (edit.text && start === end) {
            void openMenu(input)
        } else {
            closeMenu()
        }
    })

    // у React нет обычного beforeinput
    useEffect(() => {
        const input = inputRef.current
        const listener = (event: InputEvent) => handleBeforeInput(event)

        input?.addEventListener('beforeinput', listener)

        return () => input?.removeEventListener('beforeinput', listener)
    }, [])

    function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
        const input = event.currentTarget
        const { inputType = '', isComposing = false } = (
            event.nativeEvent as InputEvent
        )

        onChange(input.value)

        // подсказываем, пока печатают; стирая — уточняем открытый список
        if (
            !isInsertingRef.current
            && !isComposing
            && (inputType === 'insertText' || (
                menu && inputType.startsWith('delete')
            ))
        ) {
            void openMenu(input)
        } else {
            closeMenu()
        }
    }

    // Клавиши открытого списка. true — нажатие обработано.
    function handleMenuKey(key: string): boolean {
        if (!menu) {
            return false
        }

        const { items, selected, caret, replaced } = menu

        switch (key) {
            case 'ArrowDown':
            case 'ArrowUp':
                setMenu({
                    ...menu,
                    selected: (
                        selected + (key === 'ArrowDown' ? 1 : -1)
                        + items.length
                    ) % items.length,
                })
                return true
            case 'Enter':
                // слово и так написано целиком: нужна новая строка
                if (
                    items[selected] === value.slice(caret - replaced, caret)
                    && selected >= menu.endingItems
                ) {
                    closeMenu()
                    return false
                }

                choose(selected)
                return true
            case 'Tab':
                choose(selected)
                return true
            case 'Escape':
                closeMenu()
                return true
            default:
                return false
        }
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        const input = event.currentTarget
        const start = input.value.lastIndexOf('\n', input.selectionStart - 1) + 1
        const line = input.value.slice(start, input.selectionStart)
        const hasModifier = event.shiftKey || event.metaKey || event.ctrlKey

        if (event.nativeEvent.isComposing) {
            return
        }

        if (event.code === 'Space' && event.ctrlKey) {
            event.preventDefault()
            void openMenu(input, true)
        } else if (!hasModifier && handleMenuKey(event.key)) {
            event.preventDefault()
        } else if (event.key === 'Enter' && hasModifier) {
            event.preventDefault()
            closeMenu()
            onRun(event.shiftKey)
        } else if (event.key === 'Escape') {
            input.blur()
        } else if (event.key === 'Tab') {
            event.preventDefault()

            // после слова Tab подсказывает, как в Jupyter
            if (
                !event.shiftKey
                && input.selectionStart === input.selectionEnd
                && /[\w.("'[]$/.test(line)
            ) {
                void openMenu(input, true)
            } else {
                changeIndent(input, start, event.shiftKey)
            }
        } else if (event.key === 'Enter') {
            event.preventDefault()
            apply(input, pressEnter(
                input.value,
                input.selectionStart,
                input.selectionEnd,
            ))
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
            <pre aria-hidden="true" ref={codeRef}>
                {parts.map((part, index) => (
                    <span className={part.className} key={index}>
                        {part.text}
                    </span>
                ))}
                {'\n'}
            </pre>

            <textarea
                aria-activedescendant={menu
                    ? `${menuId}-${menu.selected}`
                    : undefined}
                aria-autocomplete="list"
                aria-controls={menu ? menuId : undefined}
                aria-label={label}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                onBlur={closeMenu}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                // курсор увели от слова — подсказки уже не о нём
                onSelect={(event) => {
                    if (
                        menu
                        && event.currentTarget.selectionStart
                            !== caretRef.current
                    ) {
                        closeMenu()
                    }
                }}
                ref={inputRef}
                rows={1}
                spellCheck={false}
                value={value}
                wrap="off"
            />

            {menu ? (
                <SuggestionMenu
                    codeRef={codeRef}
                    id={menuId}
                    items={menu.items}
                    offset={menu.caret - menu.replaced}
                    onChoose={choose}
                    selected={menu.selected}
                />
            ) : null}
        </div>
    )
}


export default CodeEditor
