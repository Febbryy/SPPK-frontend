import { useEffect, useState } from 'react';
import api from '../api/axios';
import type { ConsultationHistoryItem } from '../types/consultation';
import { Link } from 'react-router-dom';

export default function HistoryPage() {
  const [historyList, setHistoryList] = useState<ConsultationHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Mengambil data riwayat otomatis saat komponen pertama kali dimuat
  const fetchHistory = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.get('/consultations/history');
      setHistoryList(res.data.data || []);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Gagal memuat riwayat konsultasi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Fungsi Delete: Menghapus riwayat milik user yang sedang login
  const handleDelete = async (id: string, landName: string) => {
    const confirmed = window.confirm(`Yakin ingin menghapus riwayat "${landName}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/consultations/${id}`);
      // Perbarui tampilan layar langsung dengan membuang item yang terhapus dari state
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus data.');
    }
  };

  // Fungsi Patch: Simulasi penerapan manajemen lahan & hitung ulang skor di server
  const handleSimulateImprovement = async (id: string, currentName: string) => {
    try {
      const res = await api.patch(`/consultations/${id}`, {
        land_identity: {
          land_name: `${currentName} (Terkelola)`,
        },
        land_management: {
          soil_amendments: ['ORGANIC_MANURE', 'CLAY_MUD'],
          conservation_technologies: ['ORGANIC_MULCH', 'WINDBREAKER'],
        },
      });

      const updatedData = res.data.data;
      alert(
        `Simulasi selesai! Kelas kesesuaian baru: ${updatedData.suitability_result.code} (CF: ${updatedData.suitability_result.certainty_factor})`,
      );
      fetchHistory(); // Muat ulang daftar terbaru dari database
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal memperbarui simulasi.');
    }
  };

  if (isLoading) return <p>Memuat riwayat konsultasi...</p>;
  if (errorMsg) return <p role="alert">{errorMsg}</p>;

  return (
    <main>
      <h1>Riwayat Konsultasi Lahan Saya</h1>
      <p>Total riwayat tersimpan: {historyList.length}</p>

      {historyList.length === 0 ? (
        <p>Belum ada riwayat diagnosis. Silakan buat diagnosis baru terlebih dahulu.</p>
      ) : (
        <div>
          {historyList.map((item) => (
            <article key={item.id}>
              <hr />
              <h2>
                {item.landName} — Kelas {item.suitabilityLevel}
              </h2>
              <p>
                <strong>Lokasi:</strong> {item.location} ({item.areaHectares} Ha)
              </p>
              <p>
                <strong>Certainty Factor:</strong> {item.certaintyFactor} |{' '}
                <strong>Mode:</strong> {item.inferenceMode}
              </p>
              <p>
                <strong>Ringkasan:</strong> {item.diagnosisSummary}
              </p>
              <p>
                <strong>Pembenah Tanah:</strong> {item.soilAmendments.join(', ')}
              </p>
              <p>
                <strong>Teknologi Konservasi:</strong>{' '}
                {item.conservationTechnologies.join(', ')}
              </p>

              <div>
                <button
                  type="button"
                  onClick={() => handleSimulateImprovement(item.id, item.landName)}
                >
                  Simulasi Perbaikan Lahan (PATCH)
                </button>{' '}
                <Link to={`/history/${item.id}`}>
                    <button type="button">Edit & Hitung Ulang</button>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.landName)}
                >
                  Hapus Riwayat (DELETE)
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}