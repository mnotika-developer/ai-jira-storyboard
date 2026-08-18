const initialStories = [
  {
    id: 'S-01',
    title: 'Landing page hero section',
    column: 'Todo',
    points: 3,
    priority: 'High',
    accent: 'pink',
  },
  {
    id: 'S-02',
    title: 'Idea-to-story prompt flow',
    column: 'Todo',
    points: 5,
    priority: 'High',
    accent: 'mint',
  },
  {
    id: 'S-03',
    title: 'Board theme switcher',
    column: 'Todo',
    points: 2,
    priority: 'Medium',
    accent: 'yellow',
  },
  {
    id: 'S-04',
    title: 'Navigation menu shell',
    column: 'InProgress',
    points: 3,
    priority: 'High',
    accent: 'mint',
  },
  {
    id: 'S-05',
    title: 'Story auto-estimation',
    column: 'InProgress',
    points: 5,
    priority: 'Medium',
    accent: 'yellow',
  },
  {
    id: 'S-06',
    title: 'Project scaffold',
    column: 'Completed',
    points: 8,
    priority: 'Low',
    accent: 'pink',
  },
]

const createInitialState = () => ({
  todo: initialStories.filter(
    (story) => story.column === 'Todo'
  ),

  doing: initialStories.filter(
    (story) => story.column === 'InProgress'
  ),

  done: initialStories.filter(
    (story) => story.column === 'Completed'
  ),
})

const move = (state, from, to, id) => {
  if (from === to) {
    return state
  }

  const sourceStories = state[from]

  const story = sourceStories.find(
    (item) => item.id === id
  )

  if (!story) {
    return state
  }

  const newSourceStories = sourceStories.filter(
    (item) => item.id !== id
  )

  const newStory = {
    ...story,
    column:
      to === 'todo'
        ? 'Todo'
        : to === 'doing'
          ? 'InProgress'
          : 'Completed',
  }

  const newTargetStories = [
    ...state[to],
    newStory,
  ]

  return {
    ...state,
    [from]: newSourceStories,
    [to]: newTargetStories,
  }
}

export const initialBoardState = createInitialState()

export default function boardReducer(state, action) {
  switch (action.type) {
    case 'addStory': {
      const allStories = [
        ...state.todo,
        ...state.doing,
        ...state.done,
      ]

      const nextNumber =
        allStories.reduce(
          (max, story) =>
            Math.max(
              max,
              Number(
                story.id.replace('S-', '')
              )
            ),
          0
        ) + 1

      const accents = [
        'steel',
        'mint',
        'yellow',
        'pink',
      ]

      const newStory = {
        id: `S-${String(nextNumber).padStart(2, '0')}`,

        title: action.title,

        column:
          action.column === 'todo'
            ? 'Todo'
            : action.column === 'doing'
              ? 'InProgress'
              : 'Completed',

        points: action.points,

        priority: action.priority,

        accent:
          accents[nextNumber % accents.length],
      }

      return {
        ...state,

        [action.column]: [
          ...state[action.column],
          newStory,
        ],
      }
    }

    case 'move':
      return move(
        state,
        action.from,
        action.to,
        action.id
      )

    case 'removeStory': {
      const column = action.column

      return {
        ...state,

        [column]: state[column].filter(
          (story) =>
            story.id !== action.id
        ),
      }
    }

    case 'reset':
      return createInitialState()

    default:
      throw new Error(
        `Unknown board action type: ${action.type}`
      )
  }
}