import { Navigate, Route, Routes } from 'react-router-dom'
import { DemoCatalogPage, DemoShell } from './DemoShell'
import { demoAccessRoutes } from './pages/AccessPages'
import { demoSocialRoutes } from './pages/SocialPages'
import { demoCommerceRoutes } from './pages/CommercePages'
import { demoAdminRoutes } from './pages/AdminPages'
import { LegalPage, StatePage } from './pages/StatePages'
import { ProjectMapPage } from '../pages/ProjectMapPage'
import { PrototypeValidationPage } from '../pages/PrototypeValidationPage'

export default function DemoExperience() {
  return <Routes><Route element={<DemoShell />}>
    <Route path="/telas" element={<DemoCatalogPage />} />
    <Route path="/mapa-do-projeto" element={<ProjectMapPage />} />
    <Route path="/validacao-do-prototipo" element={<PrototypeValidationPage />} />
    <Route path="/app" element={<Navigate to="/app/feed" replace />} />
    <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
    {[...demoAccessRoutes, ...demoSocialRoutes, ...demoCommerceRoutes, ...demoAdminRoutes].map(route => <Route key={route.path} path={route.path} element={route.element} />)}
    <Route path="/termos" element={<LegalPage />} /><Route path="/privacidade" element={<LegalPage privacy />} />
    <Route path="/estados/:state" element={<StatePage />} /><Route path="*" element={<StatePage />} />
  </Route></Routes>
}
