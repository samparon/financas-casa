import { HashRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Entradas from './pages/Entradas'
import Saidas from './pages/Saidas'
import Parcelas from './pages/Parcelas'
import Relatorio from './pages/Relatorio'
import './index.css'

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/entradas" element={<Entradas />} />
          <Route path="/saidas" element={<Saidas />} />
          <Route path="/parcelas" element={<Parcelas />} />
          <Route path="/relatorio" element={<Relatorio />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  )
}
