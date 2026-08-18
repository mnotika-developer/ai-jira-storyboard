import {
  useCallback,
  useEffect,
  useReducer,
} from 'react'

import { toast } from 'sonner'

import boardReducer from './boardReducer'
import { saveMove } from '../../api/board'

const STORAGE_KEY = 'jira.board.v1'

const emptyBoard = () => ({
  todo: [],
  doing: [],
  done: [],
})

const hasValidShape = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  ['todo', 'doing', 'done'].every(
    (column) => Array.isArray(value[column])
  )

const loadInitialBoard = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return emptyBoard()
    }

    const parsed = JSON.parse(raw)

    return hasValidShape(parsed)
      ? parsed
      : emptyBoard()
  } catch {
    return emptyBoard()
  }
}

export function useBoard() {
  const [board, dispatch] = useReducer(
    boardReducer,
    undefined,
    loadInitialBoard
  )

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(board)
    )
  }, [board])

  // Optimistic move: apply it to the local board right away, then try to
  // persist it. If saving fails, dispatch the inverse move to roll back and
  // tell the user what happened.
  const moveStory = useCallback(
    async (id, from, to) => {
      if (from === to) {
        return
      }

      dispatch({
        type: 'move',
        id,
        from,
        to,
      })

      try {
        await saveMove(id, to)
      } catch {
        dispatch({
          type: 'move',
          id,
          from: to,
          to: from,
        })

        toast.error(
          'Move reverted',
          {
            description:
              'The move could not be saved, so the change was rolled back.',
          }
        )
      }
    },
    []
  )

  const counts = {
    todo: board.todo.length,
    doing: board.doing.length,
    done: board.done.length,
  }

  const total =
    counts.todo + counts.doing + counts.done

  const points =
    board.todo.reduce(
      (sum, story) => sum + (story.points ?? 0),
      0
    ) +
    board.doing.reduce(
      (sum, story) => sum + (story.points ?? 0),
      0
    ) +
    board.done.reduce(
      (sum, story) => sum + (story.points ?? 0),
      0
    )

  return { board, dispatch, counts, total, points, moveStory }
}