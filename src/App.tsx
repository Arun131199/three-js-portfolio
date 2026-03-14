import { lazy, Suspense } from 'react'
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

const Home = lazy(() => import('./pages/Home')) // ✅ Fix here

function LoadSpinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
      <div>Loading...</div>
    </div>
  )
}

function App() {
  return (
    <main>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={
            <Suspense fallback={<LoadSpinner />}>
              <Home />
            </Suspense>
          } />
        </Routes>
      </BrowserRouter>
    </main>
  )
}

export default App