import './App.css'
import { useState } from 'react'
import HomePage from './components/HomePage'
import Calendar from './components/Calendar'

function App() {
  const [page, setPage] = useState<'home' | 'app'>('home')

  if (page === 'app') return <Calendar onSignOut={() => setPage('home')} />
  return <HomePage onSignIn={() => setPage('app')} />
}

export default App