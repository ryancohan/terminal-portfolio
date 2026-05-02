import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react'
import { processCommand, getCommandNames, Banner } from './commands'
import ResumeModal from './ResumeModal'

type Line =
  | { type: 'input'; id: number; cmd: string }
  | { type: 'output'; id: number; content: React.ReactNode }

let nextId = 0
const uid = () => nextId++

const Prompt = () => (
  <>
    <span className="prompt-user">visitor</span>
    <span className="prompt-sep">@</span>
    <span className="prompt-dir">ryancohan.dev</span>
    <span className="prompt-sep">:</span>
    <span className="prompt-dir">&nbsp;~&nbsp;</span>
    <span className="prompt-sym">$&nbsp;</span>
  </>
)

export default function App() {
  const [lines, setLines] = useState<Line[]>([
    { type: 'output', id: uid(), content: <Banner /> },
  ])
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyIdx, setHistoryIdx] = useState(-1)

  const [resumeOpen, setResumeOpen] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'instant' })
  }, [lines])

  useEffect(() => {
    const handler = () => setResumeOpen(true)
    window.addEventListener('open-resume', handler)
    return () => window.removeEventListener('open-resume', handler)
  }, [])

  const closeResume = useCallback(() => {
    setResumeOpen(false)
    inputRef.current?.focus()
  }, [])

  function submit(raw: string) {
    const cmd = raw.trim()

    if (cmd === '') {
      setLines((prev) => [...prev, { type: 'input', id: uid(), cmd: '' }])
      setInput('')
      return
    }

    if (cmd === 'clear') {
      setLines([])
      setInput('')
      setCmdHistory((prev) => [cmd, ...prev])
      setHistoryIdx(-1)
      return
    }

    const output = processCommand(cmd)
    const next: Line[] = [
      { type: 'input', id: uid(), cmd },
      ...(output != null
        ? [{ type: 'output' as const, id: uid(), content: output }]
        : []),
    ]

    setLines((prev) => [...prev, ...next])
    setCmdHistory((prev) => [cmd, ...prev])
    setHistoryIdx(-1)
    setInput('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      submit(input)
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(historyIdx + 1, cmdHistory.length - 1)
      setHistoryIdx(next)
      setInput(cmdHistory[next] ?? '')
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = Math.max(historyIdx - 1, -1)
      setHistoryIdx(next)
      setInput(next === -1 ? '' : cmdHistory[next])
      return
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      const names = getCommandNames()
      const matches = names.filter((n) => n.startsWith(input))
      if (matches.length === 1) {
        setInput(matches[0])
      } else if (matches.length > 1 && input.length > 0) {
        setLines((prev) => [
          ...prev,
          { type: 'input', id: uid(), cmd: input },
          { type: 'output', id: uid(), content: <p className="muted">{matches.join('  ')}</p> },
        ])
      }
      return
    }

    if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
      return
    }

    if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault()
      setLines((prev) => [
        ...prev,
        { type: 'input', id: uid(), cmd: input + '^C' },
      ])
      setInput('')
    }
  }

  return (
    <>
    {resumeOpen && <ResumeModal onClose={closeResume} />}
    <div className="terminal-wrapper">
      <div className="terminal" onClick={() => inputRef.current?.focus()}>
        <div className="terminal-bar">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
          <span className="bar-title">visitor@ryancohan.dev — bash</span>
        </div>

        <div className="terminal-body">
          {lines.map((line) =>
            line.type === 'input' ? (
              <div key={line.id} className="history-input">
                <Prompt />
                <span className="history-cmd">{line.cmd}</span>
              </div>
            ) : (
              <div key={line.id} className="output-line">
                {line.content}
              </div>
            ),
          )}

          <div className="input-line">
            <Prompt />
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="terminal-input"
              autoFocus
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
            />
          </div>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
    </>
  )
}
