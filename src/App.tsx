import { useEffect, useRef, useCallback } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'

// Cyberpunk-inspired terminal theme
const terminalTheme = {
  background: 'rgba(15, 23, 42, 0.0)', // Transparent for glassmorphism
  foreground: '#e2e8f0',
  cursor: '#22d3ee',
  cursorAccent: '#0f172a',
  selectionBackground: 'rgba(99, 102, 241, 0.4)',
  selectionForeground: '#ffffff',
  black: '#1e293b',
  red: '#f43f5e',
  green: '#22c55e',
  yellow: '#eab308',
  blue: '#3b82f6',
  magenta: '#d946ef',
  cyan: '#06b6d4',
  white: '#f1f5f9',
  brightBlack: '#475569',
  brightRed: '#fb7185',
  brightGreen: '#4ade80',
  brightYellow: '#facc15',
  brightBlue: '#60a5fa',
  brightMagenta: '#e879f9',
  brightCyan: '#22d3ee',
  brightWhite: '#ffffff',
}

function App() {
  const terminalRef = useRef<HTMLDivElement>(null)
  const terminalInstance = useRef<Terminal | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)

  // Handle terminal focus
  const handleTerminalClick = useCallback(() => {
    terminalInstance.current?.focus()
  }, [])

  useEffect(() => {
    if (!terminalRef.current || terminalInstance.current) return

    console.log('Initializing terminal...')

    const terminal = new Terminal({
      theme: terminalTheme,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', monospace",
      fontSize: 14,
      fontWeight: '400',
      fontWeightBold: '600',
      lineHeight: 1.2,
      letterSpacing: 0,
      cursorBlink: true,
      cursorStyle: 'block',
      cursorInactiveStyle: 'outline',
      scrollback: 5000,
      allowTransparency: true,
      convertEol: true,
    })

    const fitAddon = new FitAddon()
    terminal.loadAddon(fitAddon)
    fitAddonRef.current = fitAddon

    terminal.open(terminalRef.current)

    // Use ResizeObserver for robust sizing
    const resizeObserver = new ResizeObserver(() => {
      try {
        fitAddon.fit()
        // Force focus after resize might help with some issues
        // terminal.focus() 
      } catch (e) {
        console.error('Error resizing terminal:', e)
      }
    })

    resizeObserver.observe(terminalRef.current)

    // Initial focus
    setTimeout(() => {
      fitAddon.fit()
      terminal.focus()
      console.log('Terminal ready and focused')
    }, 100)

    // Welcome banner with styled text
    const cyan = '\x1b[36m'
    const magenta = '\x1b[35m'
    const green = '\x1b[32m'
    const yellow = '\x1b[33m'
    const bold = '\x1b[1m'
    const dim = '\x1b[2m'
    const reset = '\x1b[0m'

    terminal.writeln('')
    terminal.writeln(`${cyan}${bold}  ╔══════════════════════════════════════════════════════════════════╗${reset}`)
    terminal.writeln(`${cyan}${bold}  ║${reset}${magenta}${bold}     ███████╗██╗██╗  ██╗    ████████╗███████╗██████╗ ███╗   ███╗    ${reset}${cyan}${bold}║${reset}`)
    terminal.writeln(`${cyan}${bold}  ║${reset}${magenta}${bold}     ╚══███╔╝██║╚██╗██╔╝    ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║    ${reset}${cyan}${bold}║${reset}`)
    terminal.writeln(`${cyan}${bold}  ║${reset}${magenta}${bold}       ███╔╝ ██║ ╚███╔╝        ██║   █████╗  ██████╔╝██╔████╔██║    ${reset}${cyan}${bold}║${reset}`)
    terminal.writeln(`${cyan}${bold}  ║${reset}${magenta}${bold}      ███╔╝  ██║ ██╔██╗        ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║    ${reset}${cyan}${bold}║${reset}`)
    terminal.writeln(`${cyan}${bold}  ║${reset}${magenta}${bold}     ███████╗██║██╔╝ ██╗       ██║   ███████╗██║  ██║██║ ╚═╝ ██║    ${reset}${cyan}${bold}║${reset}`)
    terminal.writeln(`${cyan}${bold}  ║${reset}${magenta}${bold}     ╚══════╝╚═╝╚═╝  ╚═╝       ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝    ${reset}${cyan}${bold}║${reset}`)
    terminal.writeln(`${cyan}${bold}  ╚══════════════════════════════════════════════════════════════════╝${reset}`)
    terminal.writeln('')
    terminal.writeln(`${dim}  Welcome to ${green}${bold}Zix Terminal${reset}${dim} - A modern terminal experience${reset}`)
    terminal.writeln(`${dim}  Type ${yellow}'help'${reset}${dim} for available commands${reset}`)
    terminal.writeln('')
    terminal.write(`${green}➜${reset} ${cyan}~${reset} `)

    // Handle user input
    terminal.onData((data) => {
      if (data === '\r') {
        terminal.writeln('')
        terminal.write(`${green}➜${reset} ${cyan}~${reset} `)
      } else if (data === '\x7f') {
        // Backspace
        terminal.write('\b \b')
      } else {
        terminal.write(data)
      }
    })

    terminalInstance.current = terminal

    return () => {
      resizeObserver.disconnect()
      terminal.dispose()
      terminalInstance.current = null
    }
  }, [])

  return (
    <div
      className="terminal-background h-screen w-screen overflow-hidden flex flex-col"
      onClick={handleTerminalClick}
    >
      <div
        ref={terminalRef}
        className="flex-1 w-full"
        style={{ background: 'rgba(15, 23, 42, 0.85)' }}
      />
    </div>
  )
}

export default App