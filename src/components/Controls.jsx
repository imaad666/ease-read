import { useEffect, useCallback, useRef } from 'react'

export default function Controls({
  isPlaying,
  setIsPlaying,
  currentIndex,
  setCurrentIndex,
  totalWords,
  speed,
  setSpeed,
  wpm
}) {
  const intervalRef = useRef(null)

  // Auto-advance when playing
  useEffect(() => {
    if (isPlaying && currentIndex < totalWords - 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev >= totalWords - 1) {
            setIsPlaying(false)
            return prev
          }
          return prev + 1
        })
      }, speed)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isPlaying, speed, totalWords, setCurrentIndex, setIsPlaying])

  // Stop at end
  useEffect(() => {
    if (currentIndex >= totalWords - 1 && isPlaying) {
      setIsPlaying(false)
    }
  }, [currentIndex, totalWords, isPlaying, setIsPlaying])

  const togglePlay = useCallback(() => {
    if (currentIndex >= totalWords - 1) {
      setCurrentIndex(0)
      setIsPlaying(true)
    } else {
      setIsPlaying(prev => !prev)
    }
  }, [currentIndex, totalWords, setCurrentIndex, setIsPlaying])

  const goBack = useCallback(() => {
    setCurrentIndex(prev => Math.max(0, prev - 1))
  }, [setCurrentIndex])

  const goForward = useCallback(() => {
    setCurrentIndex(prev => Math.min(totalWords - 1, prev + 1))
  }, [setCurrentIndex, totalWords])

  const skipBack = useCallback(() => {
    setCurrentIndex(prev => Math.max(0, prev - 10))
  }, [setCurrentIndex])

  const skipForward = useCallback(() => {
    setCurrentIndex(prev => Math.min(totalWords - 1, prev + 10))
  }, [setCurrentIndex, totalWords])

  const decreaseSpeed = useCallback(() => {
    setSpeed(prev => Math.min(1000, prev + 25)) // slower = higher ms
  }, [setSpeed])

  const increaseSpeed = useCallback(() => {
    setSpeed(prev => Math.max(50, prev - 25)) // faster = lower ms
  }, [setSpeed])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't capture if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePlay()
          break
        case 'ArrowLeft':
          e.preventDefault()
          if (e.shiftKey) {
            skipBack()
          } else {
            goBack()
          }
          break
        case 'ArrowRight':
          e.preventDefault()
          if (e.shiftKey) {
            skipForward()
          } else {
            goForward()
          }
          break
        case 'ArrowUp':
          e.preventDefault()
          increaseSpeed()
          break
        case 'ArrowDown':
          e.preventDefault()
          decreaseSpeed()
          break
        case 'r':
        case 'R':
          e.preventDefault()
          setCurrentIndex(0)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePlay, goBack, goForward, skipBack, skipForward, increaseSpeed, decreaseSpeed, setCurrentIndex])

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Main controls */}
      <div className="flex items-center justify-center gap-2">
        {/* Skip back */}
        <button
          onClick={skipBack}
          className="p-3 text-zinc-600 hover:text-zinc-400 transition-colors"
          title="Skip back 10 words (Shift + ←)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>

        {/* Previous */}
        <button
          onClick={goBack}
          className="p-3 text-zinc-500 hover:text-zinc-300 transition-colors"
          title="Previous word (←)"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Play/Pause */}
        <button
          onClick={togglePlay}
          className="
            p-4 bg-ease-red/10 border border-ease-red/20 rounded-full
            text-ease-red hover:bg-ease-red/20 hover:border-ease-red/30
            transition-all
          "
          title="Play/Pause (Space)"
        >
          {isPlaying ? (
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* Next */}
        <button
          onClick={goForward}
          className="p-3 text-zinc-500 hover:text-zinc-300 transition-colors"
          title="Next word (→)"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Skip forward */}
        <button
          onClick={skipForward}
          className="p-3 text-zinc-600 hover:text-zinc-400 transition-colors"
          title="Skip forward 10 words (Shift + →)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Speed control */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={decreaseSpeed}
          className="p-2 text-zinc-600 hover:text-zinc-400 transition-colors"
          title="Slower (↓)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>

        <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 rounded-lg">
          <svg className="w-4 h-4 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="text-zinc-400 font-mono text-sm min-w-[4ch] text-center">
            {wpm}
          </span>
          <span className="text-zinc-600 text-xs">wpm</span>
        </div>

        <button
          onClick={increaseSpeed}
          className="p-2 text-zinc-600 hover:text-zinc-400 transition-colors"
          title="Faster (↑)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Keyboard hints */}
      <div className="text-center text-zinc-700 text-xs">
        <span className="inline-flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-zinc-900 rounded text-zinc-500">space</kbd>
          play
        </span>
        <span className="mx-2">·</span>
        <span className="inline-flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-zinc-900 rounded text-zinc-500">←→</kbd>
          navigate
        </span>
        <span className="mx-2">·</span>
        <span className="inline-flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-zinc-900 rounded text-zinc-500">↑↓</kbd>
          speed
        </span>
      </div>
    </div>
  )
}
