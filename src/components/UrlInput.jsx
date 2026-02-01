import { useState } from 'react'

export default function UrlInput({ onTextLoaded, setIsLoading, setError }) {
  const [url, setUrl] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!url.trim()) return

    // Basic URL validation
    try {
      new URL(url)
    } catch {
      setError('Please enter a valid URL')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/parse-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })

      const text = await response.text()
      let data
      try {
        data = JSON.parse(text)
      } catch {
        throw new Error(response.ok ? 'Invalid response from server' : 'Server error — URL fetching may not be available on this host.')
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch URL')
      }

      onTextLoaded(data.text)
      setUrl('')
    } catch (err) {
      setError(err.message || 'Failed to extract text from URL')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="paste an article link..."
          className="
            flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3
            text-zinc-300 placeholder-zinc-600 text-sm
            focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700
            transition-all
          "
        />
        <button
          type="submit"
          disabled={!url.trim()}
          className="
            px-5 py-3 bg-zinc-800 rounded-lg text-sm font-medium
            text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all
          "
        >
          fetch
        </button>
      </div>
    </form>
  )
}
