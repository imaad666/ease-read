import { useState, useCallback } from 'react'
import FileUpload from './components/FileUpload'
import UrlInput from './components/UrlInput'
import TextInput from './components/TextInput'
import WordDisplay from './components/WordDisplay'
import Controls from './components/Controls'

function App() {
  const [text, setText] = useState('')
  const [words, setWords] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(250) // milliseconds per word (250 = 240 WPM)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleTextLoaded = useCallback((loadedText) => {
    const cleanedWords = loadedText.split(/\s+/).filter(word => word.length > 0)
    setWords(cleanedWords)
    setText(loadedText)
    setCurrentIndex(0)
    setIsPlaying(false)
    setError('')
  }, [])

  const handleReset = useCallback(() => {
    setText('')
    setWords([])
    setCurrentIndex(0)
    setIsPlaying(false)
    setError('')
  }, [])

  const wpm = Math.round(60000 / speed)

  return (
    <div className="min-h-screen bg-ease-bg flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-zinc-900">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">
            <span className="text-ease-gray">e</span>
            <span className="text-ease-red">a</span>
            <span className="text-ease-gray">se read</span>
          </h1>
          {words.length > 0 && (
            <button
              onClick={handleReset}
              className="text-sm text-zinc-600 hover:text-zinc-400 transition-colors"
            >
              new text
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        {words.length === 0 ? (
          <div className="w-full max-w-xl space-y-6">
            <div className="text-center mb-8">
              <p className="text-zinc-500 text-sm">
                speed read any text. upload a file, paste a link, or type directly.
              </p>
            </div>

            <FileUpload
              onTextLoaded={handleTextLoaded}
              setIsLoading={setIsLoading}
              setError={setError}
            />

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-zinc-800"></div>
              <span className="text-zinc-600 text-xs uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-zinc-800"></div>
            </div>

            <UrlInput
              onTextLoaded={handleTextLoaded}
              setIsLoading={setIsLoading}
              setError={setError}
            />

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-zinc-800"></div>
              <span className="text-zinc-600 text-xs uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-zinc-800"></div>
            </div>

            <TextInput onTextLoaded={handleTextLoaded} />

            {isLoading && (
              <div className="text-center">
                <div className="inline-flex items-center gap-2 text-zinc-500 text-sm">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  processing...
                </div>
              </div>
            )}

            {error && (
              <div className="text-center text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-4xl flex flex-col items-center gap-12">
            <WordDisplay
              word={words[currentIndex] || ''}
              currentIndex={currentIndex}
              totalWords={words.length}
            />

            <Controls
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              currentIndex={currentIndex}
              setCurrentIndex={setCurrentIndex}
              totalWords={words.length}
              speed={speed}
              setSpeed={setSpeed}
              wpm={wpm}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-zinc-700 text-xs">
            {words.length > 0
              ? `${words.length} words • ${wpm} wpm`
              : 'supports pdf, docx, txt, and article links'
            }
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
