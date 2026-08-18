import {
  createContext,
  useContext,
  useState,
} from 'react'

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'

import Column from './Column'
import StoryDragPreview from './StoryDragPreview'


const BoardContext =
  createContext(null)


export function useBoardContext() {
  const context =
    useContext(BoardContext)

  if (!context) {
    throw new Error(
      'useBoardContext must be used inside <Board>'
    )
  }

  return context
}


export default function Board({
  board,
  onOpenStory,
  onMove,
  children,
}) {
  const [
    activeStory,
    setActiveStory,
  ] = useState(null)

  const sensors =
    useSensors(
      useSensor(
        PointerSensor,
        {
          activationConstraint: {
            distance: 4,
          },
        }
      )
    )

  const findStory = (id) =>
    [
      ...board.todo,
      ...board.doing,
      ...board.done,
    ].find(
      (story) =>
        story.id === id
    )

  const findColumn = (id) => {
    if (board.todo.some(
      (story) => story.id === id
    )) {
      return 'todo'
    }

    if (board.doing.some(
      (story) => story.id === id
    )) {
      return 'doing'
    }

    return 'done'
  }

  const handleDragStart = (event) => {
    setActiveStory(
      findStory(event.active.id)
    )
  }

  const handleDragCancel = () => {
    setActiveStory(null)
  }

  const handleDragEnd = (event) => {
    const {
      active,
      over,
    } = event

    setActiveStory(null)

    if (!over) {
      return
    }

    const from =
      findColumn(active.id)

    const to =
      over.id

    if (from !== to) {
      onMove?.(
        active.id,
        from,
        to
      )
    }
  }


  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <BoardContext.Provider
        value={{
          board,
          onOpenStory,
          onMove,
        }}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {children}
        </div>
      </BoardContext.Provider>

      <DragOverlay>
        {activeStory
          ? (
            <StoryDragPreview
              story={activeStory}
            />
          )
          : null}
      </DragOverlay>
    </DndContext>
  )
}


Board.Column = Column
