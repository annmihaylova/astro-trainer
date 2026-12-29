import { Link } from 'react-router'

import { usePageTransition } from '../../pageTransition'
import type { TheoryTopic } from '../../data/theoryTopic'


// Темы страницы с теорией: каждая открывается сразу на своём месте.
function TopicLinks({
    path,
    topics,
}: {
    path: string
    topics: readonly TheoryTopic[]
}) {
    const openPage = usePageTransition()

    return (
        <ul className="topic-links">
            {topics.map(({ id, title }) => {
                const to = `${path}#topic-${id}`

                return (
                    <li key={id}>
                        <Link
                            onClick={(event) => openPage(event, to, 'forward')}
                            to={to}
                        >
                            {title}
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}


export default TopicLinks
