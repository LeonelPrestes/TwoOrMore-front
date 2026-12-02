import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import { AuthProvider } from './auth'
import { AppShell } from './components/AppShell'
import { I18nProvider } from './i18n'
import { AccountPage } from './pages/AccountPage'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import { WelcomePage } from './pages/WelcomePage'
import { DemoProvider } from './demo/DemoContext'

const DemoExperience = lazy(() => import('./demo/DemoExperience'))
const StyleGuidePage = lazy(() => import('./pages/StyleGuidePage').then(module => ({ default: module.StyleGuidePage })))
const loadingScreen = <div className="loading-page" role="status">Preparando sua experiência…</div>

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return null
}

export default function App() {
  return <I18nProvider><DemoProvider><BrowserRouter><ScrollToTop /><Routes>
    <Route element={<AuthProvider><AppShell /></AuthProvider>}>
      <Route index element={<WelcomePage />} /><Route path="entrar" element={<LoginPage />} />
      <Route path="criar-conta" element={<RegisterPage />} /><Route path="conta" element={<AccountPage />} />
    </Route>
    <Route path="estilos" element={<Navigate to="/design-system" replace />} />
    <Route path="design-system" element={<Suspense fallback={loadingScreen}><div lang="pt-BR"><StyleGuidePage /></div></Suspense>} />
    <Route path="*" element={<Suspense fallback={loadingScreen}><DemoExperience /></Suspense>} />
  </Routes></BrowserRouter></DemoProvider></I18nProvider>
}
