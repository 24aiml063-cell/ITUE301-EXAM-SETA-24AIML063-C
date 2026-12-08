import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import ProfilePage from './pages/ProfilePage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <NavBar />
          <main className="container">
            <Routes>
              <Route path="/" element={<LoginPage />} />

              <Route path="/book" element={
                <ProtectedRoute><BookParcelPage /></ProtectedRoute>
              } />

              <Route path="/my-parcels" element={
                <ProtectedRoute><MyParcelsPage /></ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute><ProfilePage /></ProtectedRoute>
              } />

              <Route path="/agent" element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <Suspense fallback={<p className="info">Loading Agent Panel…</p>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              } />
            </Routes>
          </main>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}
