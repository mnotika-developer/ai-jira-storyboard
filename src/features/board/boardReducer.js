export const COLUMNS = [
  { id: 'todo', title: 'To Do', accent: '#0ea5e9' },
  { id: 'doing', title: 'In Progress', accent: '#f59e0b' },
  { id: 'done', title: 'Done', accent: '#10b981' },
]

const emptyBoard = () => ({
  todo: [],
  doing: [],
  done: [],
})

export const moveCard = (board, id, from, to) => {
  if (!(from in board) || !(to in board)) {
    throw new Error(
      `moveCard: unknown column "${from}" or "${to}"`
    )
  }

  if (from === to) {
    return board
  }

  const story = board[from].find(
    (item) => item.id === id
  )

  if (!story) {
    throw new Error(
      `moveCard: no story with id "${id}" in column "${from}"`
    )
  }

  return {
    ...board,
    [from]: board[from].filter(
      (item) => item.id !== id
    ),
    [to]: [...board[to], story],
  }
}

export const columnOf = (board, id) => {
  for (const { id: columnId } of COLUMNS) {
    if (board[columnId].some(
      (story) => story.id === id
    )) {
      return columnId
    }
  }

  return null
}

export default function boardReducer(
  state = emptyBoard(),
  action
) {
  switch (action.type) {
    case 'addStory': {
      const column =
        action.column ?? 'todo'

      return {
        ...state,
        [column]: [
          ...state[column],
          { ...action.story },
        ],
      }
    }

    case 'move':
      return moveCard(
        state,
        action.id,
        action.from,
        action.to
      )

    case 'removeStory': {
      const column = columnOf(state, action.id)

      if (!column) {
        return state
      }

      return {
        ...state,
        [column]: state[column].filter(
          (story) => story.id !== action.id
        ),
      }
    }

    case 'reset':
      return emptyBoard()

    default:
      throw new Error(
        `Unknown board action type: ${action.type}`
      )
  }
}
