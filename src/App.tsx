import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import AdminPage from './pages/AdminPage'
import CarpetDetailPage from './pages/CarpetDetailPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/carpet/:id" element={<CarpetDetailPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  )
}

export default App
