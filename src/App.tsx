import { useState } from 'react'
import { FluentProvider, webLightTheme, Button } from '@fluentui/react-components'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <FluentProvider theme={webLightTheme}>
      <div style={{ padding: 24 }}>
        <div>
          <a href="https://vite.dev" target="_blank">
            <img src={viteLogo} className="logo" alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank">
            <img src={reactLogo} className="logo react" alt="React logo" />
          </a>
        </div>
        <h1>Vite + React + Fluent UI</h1>
        <div className="card">
          <Button appearance="primary" onClick={() => setCount((c) => c + 1)}>
            count is {count}
          </Button>
          <p>
            Edit <code>src/App.tsx</code> and save to test HMR
          </p>
        </div>
      </div>
    </FluentProvider>
  )
}

export default App
