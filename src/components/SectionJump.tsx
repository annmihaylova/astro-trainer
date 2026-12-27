import './SectionJump.css'


// На телефоне вместо оглавления: раздел виден и меняется на ходу.
function SectionJump({ label, sections, activeId, onJump }: {
    label: string
    sections: readonly { id: string, title: string }[]
    activeId: string
    onJump: (id: string) => void
}) {
    return (
        <label className="section-jump">
            <span className="visually-hidden">{label}</span>

            <select
                onChange={(event) => onJump(event.target.value)}
                value={activeId}
            >
                {sections.map(({ id, title }) => (
                    <option key={id} value={id}>{title}</option>
                ))}
            </select>
        </label>
    )
}


export default SectionJump
