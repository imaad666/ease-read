import { useRef, useState } from 'react'

export default function FileUpload({ onTextLoaded, setIsLoading, setError }) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = async (file) => {
    if (!file) return

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ]

    const validExtensions = ['.pdf', '.docx', '.doc', '.txt']
    const hasValidExtension = validExtensions.some(ext =>
      file.name.toLowerCase().endsWith(ext)
    )

    if (!validTypes.includes(file.type) && !hasValidExtension) {
      setError('Please upload a PDF, DOCX, or TXT file')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = reader.result
          resolve(result.includes(',') ? result.split(',')[1] : result)
        }
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      const response = await fetch('/api/parse-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: base64, filename: file.name })
      })

      const text = await response.text()
      let data
      try {
        data = JSON.parse(text)
      } catch {
        throw new Error(response.ok ? 'Invalid response from server' : 'Server error — file parsing may not be available on this host.')
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to parse file')
      }

      onTextLoaded(data.text)
    } catch (err) {
      setError(err.message || 'Failed to process file')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  return (
    <div
      onClick={() => fileInputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
        transition-all duration-200
        ${isDragging
          ? 'border-ease-red bg-ease-red/5'
          : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50'
        }
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.doc,.txt"
        onChange={(e) => handleFile(e.target.files[0])}
        className="hidden"
      />

      <div className="flex flex-col items-center gap-3">
        <svg
          className={`w-8 h-8 ${isDragging ? 'text-ease-red' : 'text-zinc-600'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>

        <div>
          <p className="text-zinc-400 text-sm">
            drop a file here or <span className="text-ease-red">browse</span>
          </p>
          <p className="text-zinc-600 text-xs mt-1">
            pdf, docx, or txt
          </p>
        </div>
      </div>
    </div>
  )
}
