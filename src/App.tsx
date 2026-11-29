import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DiagnosePage from './pages/Diagnose';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/loginPage';
import RegisterPage from './pages/Registerpage';
import EditHistoryPage from './pages/EditHistoryPage';

function Navbar() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <nav>
      <span>SPPK Lahan Pesisir</span>
      <div>
        <Link to="/diagnose">
          Diagnosis Baru
        </Link>
        <Link to="/history">
          Riwayat Saya
        </Link>
        <button onClick={handleLogout}>Keluar</button>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rute Publik: Bisa diakses tanpa login */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Rute Terproteksi: Wajib punya token di localStorage */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/diagnose"
            element={
              <>
                <Navbar />
                <DiagnosePage />
              </>
            }
          />
          <Route
            path="/history"
            element={
              <>
                <Navbar />
                <HistoryPage />
              </>
            }
          />
        </Route>
        <Route
          path="/history/:id"
          element={
            <>
              <Navbar />
              <EditHistoryPage />
            </>
          }
          />

        {/* Rute Default: Arahkan ke /diagnose (akan otomatis dilempar ke /login jika belum login) */}
        <Route path="*" element={<Navigate to="/diagnose" replace />} />
      </Routes>
    </BrowserRouter>
  );
}