import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import TaskManager from './Components/TaskManger'
import { AuthProvider } from './contexts/AuthContext'
import BlogApp from './Components/BlogApp'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <div><h1>Hekko</h1></div>
    <AuthProvider>


      <BlogApp />
    </AuthProvider>
    </>
  )
}

export default App
