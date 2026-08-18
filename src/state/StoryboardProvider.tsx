/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'

import { useBoard } from '../features/board/useBoard'
import { useStoryStream } from '../features/generate/useStoryStream'
import { useLocalStorage } from './useLocalStorage'


const HISTORY_KEY =
  'jira.history.v1'

const HISTORY_LIMIT =
  20

const ACCENTS: Accent[] = [
  'steel',
  'mint',
  'yellow',
  'pink',
]


/*
 * Why two contexts instead of one?
 *
 * Board state and stream state update at very different cadences. The board
 * changes on discrete user actions (a story lands, a card is dragged) — a few
 * times per second at most. The stream, on the other hand, fires a state
 * update for every incoming token, many times per second while generating.
 *
 * If both lived in a single context, every token would re-render every
 * consumer of that context, including the whole board tree even when the
 * board itself hadn't changed. Splitting them lets each consumer subscribe
 * only to the slice it actually uses: stream-heavy components re-render on
 * each token, while board components stay untouched until the board state
 * really changes.
 */


export type StateColumn =
  | 'todo'
  | 'doing'
  | 'done'

export type ColumnKey =
  | 'Todo'
  | 'InProgress'
  | 'Completed'

export type Accent =
  | 'steel'
  | 'mint'
  | 'yellow'
  | 'pink'


export interface Story {
  id: string
  title: string
  column: ColumnKey
  points: number
  priority: string
  accent: Accent
}


export type BoardMap =
  Record<StateColumn, Story[]>


export type BoardAction =
  | {
      type: 'addStory'
      column?: StateColumn
      story: Story
    }
  | {
      type: 'move'
      id: string
      from: string
      to: string
    }
  | {
      type: 'removeStory'
      id: string
    }
  | {
      type: 'reset'
    }


export interface HistoryEntry {
  idea: string
  at: string
  count: number
}


export interface BoardStateValue {
  board: BoardMap
  dispatch: Dispatch<BoardAction>
  moveStory: (
    id: string,
    from: string,
    to: string
  ) => void
  counts: Record<StateColumn, number>
  total: number
  points: number
  stories: Story[]
  history: HistoryEntry[]
  clearBoard: () => void
  clearHistory: () => void
}


export interface StreamValue {
  text: string
  status: string
  statusMessage: string
  error: string
  count: number
  titles: string[]
  idea: string
  generate: (
    idea: string
  ) => Promise<void>
  stop: () => void
  clear: () => void
}


interface StreamSnapshot {
  text: string
  status: string
  statusMessage: string
  error: string
  count: number
  titles: string[]
  idea: string
  start: (
    idea: string
  ) => Promise<number>
  stop: () => void
  clear: () => void
}


type UseBoardSnapshot = {
  board: BoardMap
  dispatch: Dispatch<BoardAction>
  counts: Record<StateColumn, number>
  total: number
  points: number
  moveStory: (
    id: string,
    from: string,
    to: string
  ) => Promise<void>
}


const BoardStateContext =
  createContext<BoardStateValue | null>(
    null
  )

const StreamContext =
  createContext<StreamValue | null>(
    null
  )


export function StoryboardProvider({
  children,
}: {
  children: ReactNode
}) {
  const {
    board,
    dispatch,
    counts,
    total,
    points,
    moveStory,
  } = useBoard() as UseBoardSnapshot

  const [
    history,
    setHistory,
  ] = useLocalStorage(
    HISTORY_KEY,
    []
  ) as [
    HistoryEntry[],
    Dispatch<SetStateAction<HistoryEntry[]>>,
  ]


  const clearBoard =
    useCallback(() => {
      dispatch({
        type: 'reset',
      })
    }, [dispatch])


  const clearHistory =
    useCallback(() => {
      setHistory([])
    }, [setHistory])


  const onStory =
    useCallback(
      (story: {
        id: string
        title: string
        estimate?: number
        labels?: string[]
      }) => {
        dispatch({
          type: 'addStory',
          story: {
            id: story.id,
            title: story.title,
            column: 'Todo',
            points:
              story.estimate ?? 3,
            priority:
              story.labels?.[0] ??
              'Medium',
            accent:
              ACCENTS[
                Math.abs(
                  story.id
                    .split('')
                    .reduce(
                      (sum, char) =>
                        sum +
                        char.charCodeAt(0),
                      0
                    )
                ) %
                  ACCENTS.length
              ],
          },
        })
      },
      [dispatch]
    )


  const stream =
    useStoryStream({
      onStory,
    }) as StreamSnapshot


  const generate =
    useCallback(
      async (idea: string) => {
        const count =
          await stream.start(
            idea
          )

        setHistory(
          (prev) => [
            {
              idea,
              at: new Date().toISOString(),
              count,
            },
            ...prev,
          ].slice(0, HISTORY_LIMIT)
        )
      },
      [stream, setHistory]
    )


  const stories = useMemo(
    () => [
      ...board.todo,
      ...board.doing,
      ...board.done,
    ],
    [board]
  )


  const boardValue =
    useMemo<BoardStateValue>(
      () => ({
        board,
        dispatch,
        moveStory,
        counts,
        total,
        points,
        stories,
        history,
        clearBoard,
        clearHistory,
      }),
      [
        board,
        dispatch,
        moveStory,
        counts,
        total,
        points,
        stories,
        history,
        clearBoard,
        clearHistory,
      ]
    )


  const streamValue =
    useMemo<StreamValue>(
      () => ({
        text: stream.text,
        status: stream.status,
        statusMessage:
          stream.statusMessage,
        error: stream.error,
        count: stream.count,
        titles: stream.titles,
        idea: stream.idea,
        generate,
        stop: stream.stop,
        clear: stream.clear,
      }),
      [
        stream.text,
        stream.status,
        stream.statusMessage,
        stream.error,
        stream.count,
        stream.titles,
        stream.idea,
        generate,
        stream.stop,
        stream.clear,
      ]
    )


  return (
    <BoardStateContext.Provider
      value={boardValue}
    >
      <StreamContext.Provider
        value={streamValue}
      >
        {children}
      </StreamContext.Provider>
    </BoardStateContext.Provider>
  )
}


export function useBoardState(): BoardStateValue {
  const context =
    useContext(BoardStateContext)

  if (context === null) {
    throw new Error(
      'useBoardState must be used inside a StoryboardProvider'
    )
  }

  return context
}


export function useStream(): StreamValue {
  const context =
    useContext(StreamContext)

  if (context === null) {
    throw new Error(
      'useStream must be used inside a StoryboardProvider'
    )
  }

  return context
}