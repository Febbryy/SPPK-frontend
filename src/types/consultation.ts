// ============================================================================
// 1. UNION TYPES (Pengganti Enum Backend agar Lebih Ringan di React)
// ============================================================================

export type SoilTexture = 'CLAY_PADDY' | 'SANDY_LOAM' | 'COARSE_SAND';

export type FreshwaterSource =
  | 'ACTIVE_IRRIGATION'
  | 'SHALLOW_WELL'
  | 'RAIN_FED'
  | 'SALINE_INTRUDED';

export type TopographyType = 'FLAT' | 'GENTLE_SLOPE' | 'DEPRESSION_BASIN';

export type WindIntensity = 'LOW' | 'MODERATE' | 'HIGH';

export type SoilAmendment =
  | 'NONE'
  | 'ORGANIC_MANURE'
  | 'CLAY_MUD'
  | 'DOLOMITE_LIME'
  | 'BIOCHAR';

export type ConservationTech =
  | 'NONE'
  | 'ORGANIC_MULCH'
  | 'WINDBREAKER'
  | 'DRAINAGE_CANAL';

export type SuitabilityLevel = 'S1' | 'S2' | 'S3' | 'N';

// ============================================================================
// 2. KONTRAK REQUEST (Data yang Dikirim dari Form React -> Backend NestJS)
// ============================================================================

export interface ChemicalProperties {
  ph_h2o: number;
  salinity: {
    value: number;
    unit: 'PPT' | 'DS_M';
  };
  cation_exchange_capacity_me: number;
  sodium_na_me: number;
  macronutrients: {
    nitrogen_n: { value: number; unit: 'PERCENT' | 'PPM' };
    phosphorus_p: { value: number; unit: 'PERCENT' | 'PPM' };
    potassium_k: { value: number; unit: 'PERCENT' | 'PPM' };
    calcium_ca_percent: number;
    magnesium_mg_percent: number;
  };
}

export interface CreateConsultationPayload {
  land_identity: {
    land_name: string;
    location: string;
    area_hectares: number;
  };
  physical_environment: {
    coastline_distance_meters: number;
    soil_texture: SoilTexture;
    freshwater_source: FreshwaterSource;
    well_depth_meters?: number;
    topography: TopographyType;
    wind_intensity: WindIntensity;
  };
  land_management: {
    soil_amendments: SoilAmendment[];
    conservation_technologies: ConservationTech[];
  };
  has_lab_data: boolean;
  chemical_properties: ChemicalProperties | null;
}

// ============================================================================
// 3. KONTRAK RESPONSE (Data Hasil Diagnosis yang Diterima dari NestJS)
// ============================================================================

export interface LimitingFactor {
  parameter: string;
  detected_value: string;
  severity: string;
  impact: string;
}

export interface RecommendedCrop {
  crop_name: string;
  suitability_score: number;
  cultivation_notes: string;
}

export interface DiagnosisResultData {
  consultation_id: string;
  user_id: string;
  land_name: string;
  location: string;
  inference_mode: string;
  suitability_result: {
    code: SuitabilityLevel;
    label: string;
    level_index: number;
    certainty_factor: number;
    summary: string;
  };
  limiting_factors: LimitingFactor[];
  recommended_crops: RecommendedCrop[];
  remediation_actions: string[];
  created_at: string;
  updated_at: string;
}

// Struktur data mentah dari endpoint GET /consultations/history
export interface ConsultationHistoryItem {
  id: string;
  landName: string;
  location: string;
  areaHectares: string | number;
  coastlineDistanceMeters: number;
  soilTexture: SoilTexture;
  freshwaterSource: FreshwaterSource;
  wellDepthMeters: string | number | null;
  topography: TopographyType;
  windIntensity: WindIntensity;
  soilAmendments: SoilAmendment[];
  conservationTechnologies: ConservationTech[];
  hasLabData: boolean;
  chemicalProperties: ChemicalProperties | null;
  inferenceMode: string;
  suitabilityLevel: SuitabilityLevel;
  suitabilityIndex: number;
  certaintyFactor: string | number;
  diagnosisSummary: string;
  limitingFactors: LimitingFactor[];
  recommendedCrops: RecommendedCrop[];
  remediationActions: string[];
  createdAt: string;
  updatedAt: string;
}