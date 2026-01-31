import { useState } from 'react'

export default function TextInput({ onTextLoaded }) {
  const [text, setText] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (text.trim()) {
      onTextLoaded(text.trim())
      setText('')
      setIsExpanded(false)
    }
  }

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="
          w-full py-3 text-zinc-600 text-sm hover:text-zinc-400
          transition-colors
        "
      >
        or paste text directly...
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="paste your text here..."
        autoFocus
        rows={5}
        className="
          w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3
          text-zinc-300 placeholder-zinc-600 text-sm resize-none
          focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700
          transition-all
        "
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setIsExpanded(false)
            setText('')
          }}
          className="
            px-4 py-2 text-zinc-600 text-sm hover:text-zinc-400
            transition-colors
          "
        >
          cancel
        </button>
        <button
          type="submit"
          disabled={!text.trim()}
          className="
            flex-1 px-4 py-2 bg-ease-red/10 border border-ease-red/20 rounded-lg
            text-ease-red text-sm font-medium
            hover:bg-ease-red/20 hover:border-ease-red/30
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all
          "
        >
          start reading
        </button>
      </div>
    </form>
  )
}
