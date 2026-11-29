import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function LoginPage() {
  const navigate = useNavigate();

  // 1. State untuk menyimpan input pengguna (Controlled Components)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 2. State untuk mengelola kondisi UI saat proses request berjalan
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Mencegah browser melakukan reload halaman bawaan HTML
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      // Menangani respons token baik berupa string mentah maupun objek JSON
      const rawData = response.data;
      const token =
        typeof rawData === 'string'
          ? rawData.replace(/^"|"$/g, '').trim()
          : rawData.access_token || rawData.token;

      if (!token) {
        throw new Error('Token autentikasi tidak diterima dari server.');
      }

      // Simpan token ke memori browser agar Axios & ProtectedRoute bisa membacanya
      localStorage.setItem('token', token);

      // Pindahkan pengguna ke halaman diagnosis secara instan
      navigate('/diagnose', { replace: true });
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      setErrorMessage(
        Array.isArray(serverMsg)
          ? serverMsg.join(', ')
          : serverMsg || 'Gagal masuk. Periksa kembali email dan password Anda.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div>
        <h1>Masuk ke Sistem</h1>
        <p>
          SPPK Kesesuaian Lahan Pertanian Pesisir
        </p>

        {/* Tampilkan kotak merah hanya jika errorMessage terisi */}
        {errorMessage && (
          <div>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div>
            <label>
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
            />
          </div>

          <div>
            <label>
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}>
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p>
          Belum punya akun?{' '}
          <Link to="/register">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}