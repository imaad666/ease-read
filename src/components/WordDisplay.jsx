import { useMemo } from 'react'

export default function WordDisplay({ word, currentIndex, totalWords }) {
  // Calculate the optimal recognition point (ORP)
  // This is typically around 1/3 of the word, which is where
  // the eye naturally focuses for fastest recognition
  const { before, focal, after } = useMemo(() => {
    if (!word) return { before: '', focal: '', after: '' }

    const len = word.length
    let focalIndex

    if (len <= 1) {
      focalIndex = 0
    } else if (len <= 3) {
      focalIndex = 1
    } else if (len <= 5) {
      focalIndex = 1
    } else if (len <= 9) {
      focalIndex = 2
    } else if (len <= 13) {
      focalIndex = 3
    } else {
      focalIndex = 4
    }

    return {
      before: word.slice(0, focalIndex),
      focal: word[focalIndex] || '',
      after: word.slice(focalIndex + 1)
    }
  }, [word])

  const progress = totalWords > 0 ? ((currentIndex + 1) / totalWords) * 100 : 0

  return (
    <div className="w-full flex flex-col items-center gap-8">
      {/* Progress bar */}
      <div className="w-full max-w-md">
        <div className="h-0.5 bg-zinc-900 rounded-full overflow-hidden">
          <div
            className="h-full bg-ease-red/50 transition-all duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Word display area */}
      <div className="relative flex items-center justify-center min-h-[120px] w-full">
        {/* Focal point indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-3 bg-ease-red/30" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-3 bg-ease-red/30" />

        {/* The word */}
        <div
          className="font-mono text-5xl sm:text-6xl md:text-7xl tracking-wide"
          style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 400 }}
        >
          {/* Position the word so focal character is always centered */}
          <span className="inline-flex items-baseline">
            <span
              className="text-zinc-400 text-right"
              style={{ minWidth: '2.5ch', fontWeight: 400 }}
            >
              {before}
            </span>
            <span
              className="text-ease-red text-left align-baseline"
              style={{ fontWeight: 800, fontSize: '1.15em' }}
            >
              {focal}
            </span>
            <span
              className="text-zinc-400 text-left"
              style={{ fontWeight: 400 }}
            >
              {after}
            </span>
          </span>
        </div>
      </div>

      {/* Word counter */}
      <div className="text-zinc-600 text-sm font-mono">
        {currentIndex + 1} / {totalWords}
      </div>
    </div>
  )
}
