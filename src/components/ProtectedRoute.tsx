import { Navigate, Outlet } from "react-router-dom";

/*
function untuk menadapatkan token login jika 
tidak ada token akan di arahkan ke halaman login
*/
export default function ProtectedRoute() {
  const token = localStorage.getItem('token');

  // Jika tidak ada token di localStorage, paksa pindah ke halaman /login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Jika token ada, izinkan merender halaman anak di dalamnya
  return <Outlet />;
}