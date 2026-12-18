import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Directorio from './pages/Directorio.jsx'
import DivinoNino from './pages/DivinoNino.jsx'
import Asistencia from './pages/Asistencia.jsx'
import Calendario from './pages/Calendario.jsx'
import Reposiciones from './pages/Reposiciones.jsx'
import Respaldo from './pages/Respaldo.jsx'
import Login from './pages/Login.jsx'
import { useAuth } from './store/AuthContext.jsx'
import { DataProvider } from './store/DataContext.jsx'

export default function App() {
  const { autenticado, datosBase } = useAuth()
  if (!autenticado) return <Login />
  return (
    <DataProvider datosBase={datosBase}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/directorio" element={<Directorio />} />
          <Route path="/divino-nino" element={<DivinoNino />} />
          <Route path="/asistencia" element={<Asistencia />} />
          <Route path="/reposiciones" element={<Reposiciones />} />
          <Route path="/calendario" element={<Calendario />} />
          <Route path="/respaldo" element={<Respaldo />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </DataProvider>
  )
}
