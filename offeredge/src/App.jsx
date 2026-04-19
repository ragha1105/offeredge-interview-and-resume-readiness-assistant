import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PrepProvider } from './context/PrepContext'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Prepare from './pages/Prepare'
import Results from './pages/Results'
import Dashboard from './pages/Dashboard'
import Library from './pages/Library'
import MockInterview from './pages/MockInterview'
import StarCoach from './pages/StarCoach'
import NotFound from './pages/NotFound'
import ConsentModal from './components/ConsentModal'

export default function App() {
  const [hasConsented, setHasConsented] = useState(false)

  return (
    <AuthProvider>
      <PrepProvider>
        {!hasConsented && <ConsentModal onAccept={() => setHasConsented(true)} />}

        <BrowserRouter>
          <Navbar />
          <div className={!hasConsented ? 'blur-sm pointer-events-none' : ''}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/prepare" element={<Prepare />} />
              <Route path="/assess" element={<Navigate to="/prepare" replace />} />
              <Route path="/results" element={<Results />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/library" element={<Library />} />
              <Route path="/mock" element={<MockInterview />} />
              <Route path="/hospitals" element={<Navigate to="/mock" replace />} />
              <Route path="/star" element={<StarCoach />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </BrowserRouter>
      </PrepProvider>
    </AuthProvider>
  )
}
