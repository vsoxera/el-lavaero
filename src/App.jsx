import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabaseConfigured } from './services/supabase.js'
import SetupScreen from './components/SetupScreen.jsx'
import NavBar from './components/NavBar.jsx'
import CultivosView from './pages/CultivosView.jsx'
import AgendaView from './pages/AgendaView.jsx'
import RecursosView from './pages/RecursosView.jsx'
import MetodosView from './pages/MetodosView.jsx'
import MapaFinca from './pages/MapaFinca.jsx'
import MediosView from './pages/MediosView.jsx'

export default function App() {
  if (!supabaseConfigured) return <SetupScreen />

  return (
    <BrowserRouter>
      <NavBar />
      <main className="max-w-5xl mx-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/cultivos" replace />} />
          <Route path="/cultivos" element={<CultivosView />} />
          <Route path="/agenda" element={<AgendaView />} />
          <Route path="/recursos" element={<RecursosView />} />
          <Route path="/metodos" element={<MetodosView />} />
          <Route path="/mapa" element={<MapaFinca />} />
          <Route path="/medios" element={<MediosView />} />
          <Route path="*" element={<Navigate to="/cultivos" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
