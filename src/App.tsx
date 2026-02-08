import { useEffect, useRef, useCallback } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebglAddon } from '@xterm/addon-webgl'

// Minimalist Elegant Theme
const terminalTheme = {
  background: 'rgba(10, 10, 10, 0)', // Fully transparent for glass effect
  foreground: '#eceff4',
  cursor: '#88c0d0',
  cursorAccent: '#2e3440',
  selectionBackground: 'rgba(136, 192, 208, 0.3)',
  selectionForeground: '#eceff4',
  black: '#3b4252',
  red: '#bf616a',
  green: '#a3be8c',
  yellow: '#ebcb8b',
  blue: '#81a1c1',
  magenta: '#b48ead',
  cyan: '#88c0d0',
  white: '#e5e9f0',
  brightBlack: '#4c566a',
  brightRed: '#bf616a',
  brightGreen: '#a3be8c',
  brightYellow: '#ebcb8b',
  brightBlue: '#81a1c1',
  brightMagenta: '#b48ead',
  brightCyan: '#8fbcbb',
  brightWhite: '#eceff4',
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
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: 14,
      fontWeight: '400',
      fontWeightBold: '600',
      lineHeight: 1.1, // Tighter line height for elegance
      letterSpacing: 0,
      cursorBlink: true,
      cursorStyle: 'bar', // More elegant than block
      cursorInactiveStyle: 'outline',
      scrollback: 10000,
      allowTransparency: true,
      convertEol: true,
      drawBoldTextInBrightColors: true,
    })

    const fitAddon = new FitAddon()
    terminal.loadAddon(fitAddon)
    fitAddonRef.current = fitAddon

    try {
      // WebGL for performance and ligatures
      const webglAddon = new WebglAddon()
      webglAddon.onContextLoss((_e) => {
        webglAddon.dispose()
      })
      terminal.loadAddon(webglAddon)
    } catch (e) {
      console.error('Error loading WebGL addon:', e)
    }

    terminal.open(terminalRef.current)

    // Use ResizeObserver for robust sizing
    const resizeObserver = new ResizeObserver(() => {
      try {
        fitAddon.fit()
        // Send new dimensions to backend
        if (fitAddon.proposeDimensions()) {
          const { cols, rows } = fitAddon.proposeDimensions()!
          window.ipcRenderer.send('terminal.resize', { cols, rows })
        }
      } catch (e) {
        console.error('Error resizing terminal:', e)
      }
    })

    resizeObserver.observe(terminalRef.current)

    // Initial focus and fit
    setTimeout(() => {
      fitAddon.fit()
      terminal.focus()
      const dims = fitAddon.proposeDimensions()
      if (dims) {
        window.ipcRenderer.send('terminal.resize', dims)
      }
      console.log('Terminal ready and focused')
    }, 100)

    // Handle incoming data from process
    const handleIncomingData = (_event: any, data: string) => {
      terminal.write(data)
    }

    window.ipcRenderer.on('terminal.incoming', handleIncomingData)

    // Handle user input - send to process
    terminal.onData((data) => {
      window.ipcRenderer.send('terminal.input', data)
    })

    terminalInstance.current = terminal

    return () => {
      resizeObserver.disconnect()
      window.ipcRenderer.off('terminal.incoming', handleIncomingData)
      try {
        // webglAddon.dispose() // handled by terminal.dispose() usually but good to be safe if separate
        terminal.dispose()
      } catch (e) {
        console.error('Error disposing terminal:', e)
      }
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
        className="flex-1 w-full h-full"
        style={{
          background: 'transparent',
        }}
      />
    </div>
  )
}

export default App