import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import type {
  ConservationTech,
  ConsultationHistoryItem,
  FreshwaterSource,
  SoilAmendment,
  SoilTexture,
  TopographyType,
  WindIntensity,
} from '../types/consultation';

export default function EditHistoryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // State Form (akan diisi otomatis dari data lama)
  const [landName, setLandName] = useState('');
  const [location, setLocation] = useState('');
  const [areaHectares, setAreaHectares] = useState<number>(1);
  const [coastlineDistance, setCoastlineDistance] = useState<number>(200);
  const [soilTexture, setSoilTexture] = useState<SoilTexture>('SANDY_LOAM');
  const [freshwaterSource, setFreshwaterSource] =
    useState<FreshwaterSource>('SHALLOW_WELL');
  const [wellDepth, setWellDepth] = useState<number>(5);
  const [topography, setTopography] = useState<TopographyType>('FLAT');
  const [windIntensity, setWindIntensity] = useState<WindIntensity>('MODERATE');
  const [soilAmendments, setSoilAmendments] = useState<SoilAmendment[]>(['NONE']);
  const [conservationTechs, setConservationTechs] = useState<ConservationTech[]>(['NONE']);

  // State UI
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Ambil data detail riwayat saat halaman pertama dibuka
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/consultations/${id}`);
        const record: ConsultationHistoryItem = res.data.data;

        // Isi semua state form dengan data yang tersimpan di database
        setLandName(record.landName);
        setLocation(record.location);
        setAreaHectares(Number(record.areaHectares));
        setCoastlineDistance(record.coastlineDistanceMeters);
        setSoilTexture(record.soilTexture);
        setFreshwaterSource(record.freshwaterSource);
        setWellDepth(record.wellDepthMeters ? Number(record.wellDepthMeters) : 5);
        setTopography(record.topography);
        setWindIntensity(record.windIntensity);
        setSoilAmendments(record.soilAmendments);
        setConservationTechs(record.conservationTechnologies);
      } catch (err: any) {
        setErrorMsg(
          err.response?.data?.message || 'Gagal memuat detail riwayat lahan.',
        );
      } finally {
        setIsFetching(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  // Helper checkbox array
  const toggleArrayItem = <T extends string>(
    currentList: T[],
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    item: T,
  ) => {
    if (item === 'NONE') {
      setList(['NONE' as T]);
      return;
    }
    const withoutNone = currentList.filter((i) => i !== 'NONE');
    if (withoutNone.includes(item)) {
      const updated = withoutNone.filter((i) => i !== item);
      setList(updated.length > 0 ? updated : (['NONE' as T]));
    } else {
      setList([...withoutNone, item]);
    }
  };

  // 2. Kirim perubahan ke endpoint PATCH /consultations/:id
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);

    try {
      const payload = {
        land_identity: {
          land_name: landName,
          location,
          area_hectares: Number(areaHectares),
        },
        physical_environment: {
          coastline_distance_meters: Number(coastlineDistance),
          soil_texture: soilTexture,
          freshwater_source: freshwaterSource,
          ...(freshwaterSource === 'SHALLOW_WELL' && {
            well_depth_meters: Number(wellDepth),
          }),
          topography,
          wind_intensity: windIntensity,
        },
        land_management: {
          soil_amendments: soilAmendments,
          conservation_technologies: conservationTechs,
        },
      };

      const res = await api.patch(`/consultations/${id}`, payload);
      const updated = res.data.data;

      alert(
        `Data diperbarui! Kelas kesesuaian baru: ${updated.suitability_result.code} (CF: ${updated.suitability_result.certainty_factor})`,
      );
      navigate('/history');
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      setErrorMsg(
        Array.isArray(serverMsg)
          ? serverMsg.join(', ')
          : serverMsg || 'Gagal memperbarui data lahan.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isFetching) return <p>Memuat data lahan...</p>;

  return (
    <main>
      <h1>Edit & Simulasi Ulang Lahan</h1>
      <p>Ubah parameter di bawah ini untuk menghitung ulang kelas kesesuaian lahan.</p>

      {errorMsg && <p role="alert">{errorMsg}</p>}

      <form onSubmit={handleUpdate}>
        <fieldset>
          <legend>1. Identitas Lahan</legend>
          <div>
            <label>Nama Lahan: </label>
            <input
              type="text"
              required
              value={landName}
              onChange={(e) => setLandName(e.target.value)}
            />
          </div>
          <div>
            <label>Lokasi / Desa: </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div>
            <label>Luas Lahan (Hektar): </label>
            <input
              type="number"
              step="0.1"
              min="0.01"
              required
              value={areaHectares}
              onChange={(e) => setAreaHectares(Number(e.target.value))}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend>2. Lingkungan Fisik Pesisir</legend>
          <div>
            <label>Jarak dari Garis Pantai (Meter): </label>
            <input
              type="number"
              min="1"
              required
              value={coastlineDistance}
              onChange={(e) => setCoastlineDistance(Number(e.target.value))}
            />
          </div>

          <div>
            <label>Tekstur Tanah: </label>
            <select
              value={soilTexture}
              onChange={(e) => setSoilTexture(e.target.value as SoilTexture)}
            >
              <option value="CLAY_PADDY">Liat / Tanah Sawah (Clay Paddy)</option>
              <option value="SANDY_LOAM">Lempung Berpasir (Sandy Loam)</option>
              <option value="COARSE_SAND">Pasir Kasar (Coarse Sand)</option>
            </select>
          </div>

          <div>
            <label>Sumber Air Tawar: </label>
            <select
              value={freshwaterSource}
              onChange={(e) => setFreshwaterSource(e.target.value as FreshwaterSource)}
            >
              <option value="ACTIVE_IRRIGATION">Irigasi Aktif</option>
              <option value="SHALLOW_WELL">Sumur Dangkal</option>
              <option value="RAIN_FED">Tadah Hujan</option>
              <option value="SALINE_INTRUDED">Terdampak Intrusi Air Laut</option>
            </select>
          </div>

          {freshwaterSource === 'SHALLOW_WELL' && (
            <div>
              <label>Kedalaman Sumur (Meter): </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={wellDepth}
                onChange={(e) => setWellDepth(Number(e.target.value))}
              />
            </div>
          )}

          <div>
            <label>Topografi Lahan: </label>
            <select
              value={topography}
              onChange={(e) => setTopography(e.target.value as TopographyType)}
            >
              <option value="FLAT">Datar (Flat)</option>
              <option value="GENTLE_SLOPE">Landai (Gentle Slope)</option>
              <option value="DEPRESSION_BASIN">Cekungan / Rawa (Depression Basin)</option>
            </select>
          </div>

          <div>
            <label>Intensitas Angin Laut: </label>
            <select
              value={windIntensity}
              onChange={(e) => setWindIntensity(e.target.value as WindIntensity)}
            >
              <option value="LOW">Rendah</option>
              <option value="MODERATE">Sedang</option>
              <option value="HIGH">Tinggi / Kencang</option>
            </select>
          </div>
        </fieldset>

        <fieldset>
          <legend>3. Manajemen & Konservasi Lahan</legend>
          <div>
            <p>Pembenah Tanah:</p>
            {(
              ['NONE', 'ORGANIC_MANURE', 'CLAY_MUD', 'DOLOMITE_LIME', 'BIOCHAR'] as SoilAmendment[]
            ).map((item) => (
              <label key={item} style={{ display: 'block' }}>
                <input
                  type="checkbox"
                  checked={soilAmendments.includes(item)}
                  onChange={() => toggleArrayItem(soilAmendments, setSoilAmendments, item)}
                />{' '}
                {item}
              </label>
            ))}
          </div>

          <div>
            <p>Teknologi Konservasi:</p>
            {(
              ['NONE', 'ORGANIC_MULCH', 'WINDBREAKER', 'DRAINAGE_CANAL'] as ConservationTech[]
            ).map((item) => (
              <label key={item} style={{ display: 'block' }}>
                <input
                  type="checkbox"
                  checked={conservationTechs.includes(item)}
                  onChange={() =>
                    toggleArrayItem(conservationTechs, setConservationTechs, item)
                  }
                />{' '}
                {item}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Menyimpan Perubahan...' : 'Simpan & Hitung Ulang'}
        </button>{' '}
        <button type="button" onClick={() => navigate('/history')}>
          Batal
        </button>
      </form>
    </main>
  );
}