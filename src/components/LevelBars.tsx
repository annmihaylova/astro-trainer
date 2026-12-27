import './Difficulty.css'


/*
 * Сложность значком: одна, две или три полоски.
 * 0 — сложность каждый раз разная.
 */
function LevelBars({ level }: { level: number }) {
    return (
        <i aria-hidden="true" className="level-bars">
            {[1, 2, 3].map((bar) => (
                <span
                    className={level === 0
                        ? 'level-bar level-bar--mixed'
                        : bar <= level
                            ? 'level-bar level-bar--on'
                            : 'level-bar'}
                    key={bar}
                />
            ))}
        </i>
    )
}


export default LevelBars
