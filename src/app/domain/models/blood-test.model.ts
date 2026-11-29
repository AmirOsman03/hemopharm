/** Mirrors the backend `BloodTestResponse` record. */
export interface BloodTest {
  id: number;
  fileName: string;
  laboratoryName: string | null;
  testDate: string | null;
  uploadDate: string | null;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  summaryStats: SummaryStats;
  results: BloodTestResult[];
  latestAnalysis: Analysis | null;
}

export interface SummaryStats {
  totalParameters: number;
  normalCount: number;
  abnormalCount: number;
  borderlineCount: number;
}

export interface BloodTestResult {
  id: number;
  parameterId: number | null;
  parameterName: string | null;
  category: string | null;
  parameterDescription: string | null;
  value: number | null;
  rawValue: string | null;
  unit: string | null;
  referenceRange: ReferenceRange | null;
  flag: 'NORMAL' | 'ABNORMAL';
}

export interface ReferenceRange {
  min: number | null;
  max: number | null;
  formatted: string | null;
}

export interface Analysis {
  id: number;
  summary: string | null;
  analysisDate: string | null;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  recommendations: Recommendation[];
}

export interface Recommendation {
  id: number;
  explanation?: string | null;
  advice?: string | null;
  parameterName?: string | null;
  category: string | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}
