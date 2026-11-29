import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await api.post('/auth/register', {
        name,
        email,
        password,
      });

      // Setelah registrasi sukses, arahkan ke halaman login
      alert('Registrasi berhasil! Silakan masuk dengan akun baru Anda.');
      navigate('/login');
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      setErrorMessage(
        Array.isArray(serverMsg)
          ? serverMsg.join(', ')
          : serverMsg || 'Gagal mendaftar. Pastikan format email dan password sesuai.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div>
        <h1>Buat Akun Baru</h1>
        <p>
          Daftar untuk menyimpan riwayat diagnosis lahan Anda
        </p>

        {errorMessage && (
          <div>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label>
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
            />
          </div>

          <div>
            <label>
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              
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
              placeholder="Minimal 8 karakter (huruf besar, kecil, angka, simbol)"
              
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            
          >
            {isLoading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p>
          Sudah punya akun?{' '}
          <Link to="/login" className="text-emerald-700 font-semibold hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}