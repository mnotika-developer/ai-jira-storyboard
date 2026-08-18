import { useEffect, useRef } from 'react'
import { useNavigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'

import { Navbar } from '@/components/shared/navbar'
import { Hero } from '@/components/shared/hero'
import { BoardPage } from '@/pages/BoardPage'
import { NotFound } from '@/pages/NotFound'
import { useBoardState, useStream } from '@/state/StoryboardProvider'

function Landing() {
  const navigate = useNavigate()
  const { generate, stop, clear, status, statusMessage, count, titles, text } = useStream()
  const { stories } = useBoardState()

  const storiesOnBoard = stories.length

  // The stream state lives in StoryboardProvider (module-level context), so a
  // completed generation leaves `status === 'done'` behind after navigating
  // away. This ref records whether THIS Landing mount actually started a
  // generation, so the auto-redirect only fires for a new run — never just
  // because a previous one finished and left its state behind.
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current && status === 'done' && count > 0) {
      const timeout = setTimeout(() => {
        navigate('/board')
      }, 1000)

      return () => clearTimeout(timeout)
    }
  }, [status, count, navigate])

  const handleGenerate = (requirement: string) => {
    startedRef.current = true
    generate(requirement)
  }

  return (
    <div className="min-h-svh w-full">
      <Navbar storiesOnBoard={storiesOnBoard} />
      <main>
        <Hero
          storiesOnBoard={storiesOnBoard}
          onGenerate={handleGenerate}
          stream={{
            status,
            statusMessage,
            count,
            titles,
            text,
            onStop: stop,
            onStartOver: clear,
          }}
        />
      </main>
    </div>
  )
}

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/board" element={<BoardPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Toaster
        richColors
        position="bottom-right"
      />
    </>
  )
}

export default App