import { useState } from 'react';
import api from '../api/axios';
import type {
  ConservationTech,
  CreateConsultationPayload,
  DiagnosisResultData,
  FreshwaterSource,
  SoilAmendment,
  SoilTexture,
  TopographyType,
  WindIntensity,
} from '../types/consultation';

export default function DiagnosePage() {
  // 1. State Identitas Lahan
  const [landName, setLandName] = useState('');
  const [location, setLocation] = useState('');
  const [areaHectares, setAreaHectares] = useState<number>(1);

  // 2. State Lingkungan Fisik Pesisir
  const [coastlineDistance, setCoastlineDistance] = useState<number>(200);
  const [soilTexture, setSoilTexture] = useState<SoilTexture>('SANDY_LOAM');
  const [freshwaterSource, setFreshwaterSource] =
    useState<FreshwaterSource>('SHALLOW_WELL');
  const [wellDepth, setWellDepth] = useState<number>(5);
  const [topography, setTopography] = useState<TopographyType>('FLAT');
  const [windIntensity, setWindIntensity] = useState<WindIntensity>('MODERATE');

  // 3. State Manajemen Lahan (Array Checkbox)
  const [soilAmendments, setSoilAmendments] = useState<SoilAmendment[]>(['NONE']);
  const [conservationTechs, setConservationTechs] = useState<ConservationTech[]>(['NONE']);

  // 4. State Opsional Data Kimia Lab
  const [hasLabData, setHasLabData] = useState(false);
  const [phH2o, setPhH2o] = useState<number>(6.5);
  const [salinityValue, setSalinityValue] = useState<number>(2.0);
  const [salinityUnit, setSalinityUnit] = useState<'PPT' | 'DS_M'>('DS_M');
  const [cecMe, setCecMe] = useState<number>(12);
  const [sodiumNa, setSodiumNa] = useState<number>(1.5);
  const [nitrogenN, setNitrogenN] = useState<number>(0.2);
  const [phosphorusP, setPhosphorusP] = useState<number>(15);
  const [potassiumK, setPotassiumK] = useState<number>(0.4);
  const [calciumCa, setCalciumCa] = useState<number>(45);
  const [magnesiumMg, setMagnesiumMg] = useState<number>(12);

  // 5. State Hasil & Status UI
  const [result, setResult] = useState<DiagnosisResultData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fungsi toggle untuk checkbox array (jika pilih opsi lain, 'NONE' otomatis terhapus)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const payload: CreateConsultationPayload = {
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
      has_lab_data: hasLabData,
      chemical_properties: hasLabData
        ? {
            ph_h2o: Number(phH2o),
            salinity: { value: Number(salinityValue), unit: salinityUnit },
            cation_exchange_capacity_me: Number(cecMe),
            sodium_na_me: Number(sodiumNa),
            macronutrients: {
              nitrogen_n: { value: Number(nitrogenN), unit: 'PERCENT' },
              phosphorus_p: { value: Number(phosphorusP), unit: 'PPM' },
              potassium_k: { value: Number(potassiumK), unit: 'PERCENT' },
              calcium_ca_percent: Number(calciumCa),
              magnesium_mg_percent: Number(magnesiumMg),
            },
          }
        : null,
    };

    try {
      const res = await api.post('/consultations/diagnose', payload);
      setResult(res.data.data);
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      setErrorMsg(
        Array.isArray(serverMsg)
          ? serverMsg.join(', ')
          : serverMsg || 'Gagal memproses diagnosis lahan.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main>
      <h1>Diagnosis Kesesuaian Lahan Pesisir</h1>
      <p>Isi parameter lahan di bawah ini untuk menghitung kesesuaian dan rekomendasi tanaman.</p>

      {errorMsg && <p role="alert">{errorMsg}</p>}

      <form onSubmit={handleSubmit}>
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
            <p>Pembenah Tanah (Soil Amendments):</p>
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

        <fieldset>
          <legend>4. Data Uji Laboratorium (Opsional)</legend>
          <label>
            <input
              type="checkbox"
              checked={hasLabData}
              onChange={(e) => setHasLabData(e.target.checked)}
            />{' '}
            Sertakan Data Kimia Tanah dari Lab
          </label>

          {hasLabData && (
            <div>
              <div>
                <label>pH H2O: </label>
                <input
                  type="number"
                  step="0.1"
                  value={phH2o}
                  onChange={(e) => setPhH2o(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Salinitas: </label>
                <input
                  type="number"
                  step="0.1"
                  value={salinityValue}
                  onChange={(e) => setSalinityValue(Number(e.target.value))}
                />
                <select
                  value={salinityUnit}
                  onChange={(e) => setSalinityUnit(e.target.value as 'PPT' | 'DS_M')}
                >
                  <option value="DS_M">dS/m</option>
                  <option value="PPT">PPT</option>
                </select>
              </div>
              <div>
                <label>KTK / CEC (me/100g): </label>
                <input
                  type="number"
                  step="0.1"
                  value={cecMe}
                  onChange={(e) => setCecMe(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Natrium / Na (me/100g): </label>
                <input
                  type="number"
                  step="0.1"
                  value={sodiumNa}
                  onChange={(e) => setSodiumNa(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Nitrogen / N (%): </label>
                <input
                  type="number"
                  step="0.01"
                  value={nitrogenN}
                  onChange={(e) => setNitrogenN(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Fosfor / P (PPM): </label>
                <input
                  type="number"
                  step="0.1"
                  value={phosphorusP}
                  onChange={(e) => setPhosphorusP(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Kalium / K (%): </label>
                <input
                  type="number"
                  step="0.01"
                  value={potassiumK}
                  onChange={(e) => setPotassiumK(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Kalsium / Ca (%): </label>
                <input
                  type="number"
                  step="0.1"
                  value={calciumCa}
                  onChange={(e) => setCalciumCa(Number(e.target.value))}
                />
              </div>
              <div>
                <label>Magnesium / Mg (%): </label>
                <input
                  type="number"
                  step="0.1"
                  value={magnesiumMg}
                  onChange={(e) => setMagnesiumMg(Number(e.target.value))}
                />
              </div>
            </div>
          )}
        </fieldset>

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Menganalisis Lahan...' : 'Proses Diagnosis'}
        </button>
      </form>

      {/* HASIL DIAGNOSIS DARI SERVER */}
      {result && (
        <section>
          <hr />
          <h2>Hasil Evaluasi Kesesuaian Lahan: {result.land_name}</h2>
          <p>
            <strong>Kelas Kesesuaian:</strong> {result.suitability_result.code} (
            {result.suitability_result.label})
          </p>
          <p>
            <strong>Certainty Factor:</strong> {result.suitability_result.certainty_factor}
          </p>
          <p>
            <strong>Mode Inferensi:</strong> {result.inference_mode}
          </p>
          <p>
            <strong>Ringkasan:</strong> {result.suitability_result.summary}
          </p>

          <h3>Faktor Pembatas</h3>
          {result.limiting_factors.length === 0 ? (
            <p>Tidak ditemukan faktor pembatas signifikan.</p>
          ) : (
            <ul>
              {result.limiting_factors.map((factor, idx) => (
                <li key={idx}>
                  <strong>{factor.parameter}</strong> ({factor.detected_value}) —{' '}
                  {factor.severity}: {factor.impact}
                </li>
              ))}
            </ul>
          )}

          <h3>Rekomendasi Tanaman</h3>
          <ul>
            {result.recommended_crops.map((crop, idx) => (
              <li key={idx}>
                <strong>{crop.crop_name}</strong> (Skor: {crop.suitability_score}) —{' '}
                {crop.cultivation_notes}
              </li>
            ))}
          </ul>

          <h3>Tindakan Remediasi yang Disarankan</h3>
          <ul>
            {result.remediation_actions.map((action, idx) => (
              <li key={idx}>{action}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}