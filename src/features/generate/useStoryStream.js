import {
  useEffect,
  useRef,
  useState,
} from 'react'

import { streamStories } from '../../api/streamStories'


export function useStoryStream({ onStory }) {
  const [text, setText] =
    useState('')

  const [status, setStatus] =
    useState('idle')

  const [statusMessage, setStatusMessage] =
    useState('')

  const [error, setError] =
    useState('')

  const [count, setCount] =
    useState(0)

  const [titles, setTitles] =
    useState([])

  const [idea, setIdea] =
    useState('')

  const controllerRef =
    useRef(null)

  const onStoryRef =
    useRef(onStory)


  useEffect(() => {
    onStoryRef.current = onStory
  }, [onStory])


  const start = async (nextIdea) => {
    controllerRef.current?.abort()

    const controller =
      new AbortController()

    controllerRef.current =
      controller

    setIdea(nextIdea)
    setText('')
    setStatus('streaming')
    setStatusMessage('')
    setError('')
    setCount(0)
    setTitles([])

    let delivered = 0

    try {
      await streamStories(
        nextIdea,
        {
          signal: controller.signal,

          onMessage: (message) => {
            switch (message.type) {
              case 'token':
                setText(
                  (prev) =>
                    prev + message.text
                )
                break

              case 'status':
                setStatusMessage(
                  message.message
                )
                break

              case 'story':
                delivered += 1

                setCount(
                  (prev) => prev + 1
                )

                setTitles(
                  (prev) => [
                    ...prev,
                    message.story.title,
                  ]
                )

                onStoryRef.current(
                  message.story
                )
                break

              case 'done':
                setStatus('done')

                setCount(
                  message.count ??
                    delivered
                )
                break

              case 'error':
                setError(
                  message.message
                )

                setStatus('error')
                break
            }
          },
        }
      )
    } catch (err) {
      if (err?.name === 'AbortError') {
        // User pressed Stop (or a newer run took over). Only settle the
        // status when this run is still the active one, so an abandoned
        // stream can't clobber the state of the run that replaced it.
        if (
          controllerRef.current ===
          controller
        ) {
          setStatus('done')
        }
      } else {
        setError(
          err?.message ??
            'Something went wrong'
        )

        setStatus('error')
      }
    } finally {
      if (
        controllerRef.current ===
        controller
      ) {
        controllerRef.current = null
      }
    }

    return delivered
  }


  const stop = () => {
    controllerRef.current?.abort()
  }


  const clear = () => {
    controllerRef.current?.abort()
    controllerRef.current = null

    setIdea('')
    setText('')
    setStatus('idle')
    setStatusMessage('')
    setError('')
    setCount(0)
    setTitles([])
  }


  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])


  return {
    text,
    status,
    statusMessage,
    error,
    count,
    titles,
    idea,
    start,
    stop,
    clear,
  }
}