import { useMemo } from 'react'

export default function WordDisplay({ word, currentIndex, totalWords }) {
  // Red character is always the middle character so it stays centered between the two dashes
  const { before, focal, after } = useMemo(() => {
    if (!word) return { before: '', focal: '', after: '' }

    const len = word.length
    const focalIndex = len <= 1 ? 0 : Math.floor(len / 2)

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

      {/* Word display area — red character always centered between the dashes */}
      <div className="relative flex items-center justify-center min-h-[120px] w-full max-w-2xl mx-auto">
        {/* Focal point indicator — red char sits between these */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-3 bg-ease-red/30" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-3 bg-ease-red/30" />

        {/* Flex layout: before and after take equal space so focal is always in the middle */}
        <div
          className="font-mono text-5xl sm:text-6xl md:text-7xl tracking-wide w-full flex items-baseline justify-center"
          style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 400 }}
        >
          <span className="flex-1 min-w-0 text-right text-zinc-400" style={{ fontWeight: 400 }}>
            {before}
          </span>
          <span
            className="flex-none text-ease-red px-0.5"
            style={{ fontWeight: 800, fontSize: '1.15em' }}
          >
            {focal}
          </span>
          <span className="flex-1 min-w-0 text-left text-zinc-400" style={{ fontWeight: 400 }}>
            {after}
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
