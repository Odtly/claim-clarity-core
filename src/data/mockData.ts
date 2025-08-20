// Mock data for Enterprise Claims Audit system

export interface Alert {
  id: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  code: string;
  message: string;
  amount?: number;
}

export interface RejectionReason {
  id: string;
  code: string;
  description: string;
  amount: number;
}

export interface Claim {
  id: string;
  selected: boolean;
  invoice: string;
  dateOfTreatment: string;
  service: string;
  drug?: string;
  quantity: number;
  contracted: number;
  billed: number;
  allowed: number;
  gross: number;
  rejected: number;
  net: number;
  icd10?: string;
  complaint?: string;
  notes?: string;
  alerts: Alert[];
  rejectionReasons: RejectionReason[];
  memberId: string;
  providerId: string;
}

export interface Member {
  id: string;
  name: string;
  planType: string;
  tier: string;
  eligibility: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  deductible: {
    individual: number;
    family: number;
    used: number;
  };
  utilization: {
    visits: { used: number; limit: number };
    services: { used: number; limit: number };
    prescriptions: { used: number; limit: number };
  };
}

export interface Provider {
  id: string;
  name: string;
  network: 'IN_NETWORK' | 'OUT_OF_NETWORK';
  blacklisted: boolean;
  contractedRates: Record<string, number>;
}

export interface TableOfBenefits {
  coverage: Record<string, {
    covered: boolean;
    copay?: number;
    coinsurance?: number;
    deductible?: boolean;
    preauth?: boolean;
    exclusions?: string[];
  }>;
}

// Mock Alerts
const ALERT_TYPES = {
  // Critical
  OUT_POL: { type: 'CRITICAL' as const, message: 'Service outside policy coverage' },
  DUP_INV: { type: 'CRITICAL' as const, message: 'Duplicate invoice detected' },
  EXCL_SERV: { type: 'CRITICAL' as const, message: 'Excluded service' },
  LIM_EXC: { type: 'CRITICAL' as const, message: 'Benefit limit exceeded' },
  PA_REQ: { type: 'CRITICAL' as const, message: 'Pre-authorization required' },
  PROV_BL: { type: 'CRITICAL' as const, message: 'Provider blacklisted' },
  
  // Warning
  DOT_DUP: { type: 'WARNING' as const, message: 'Duplicate date of treatment' },
  DOT_EXC: { type: 'WARNING' as const, message: 'Date exceeds policy period' },
  TAR_MIS: { type: 'WARNING' as const, message: 'Tariff rate mismatch' },
  ICD_MIS: { type: 'WARNING' as const, message: 'Missing or invalid ICD-10' },
  AGE_GEN: { type: 'WARNING' as const, message: 'Age/gender mismatch for service' },
  DOC_MISS: { type: 'WARNING' as const, message: 'Required documentation missing' },
  SESS_EXC: { type: 'WARNING' as const, message: 'Session limit exceeded' },
  
  // Info
  UTIL_80: { type: 'INFO' as const, message: 'Utilization above 80%' },
  ALT_COV: { type: 'INFO' as const, message: 'Alternative coverage available' },
  VAR_SM: { type: 'INFO' as const, message: 'Small variance from contracted rate' }
};

// Generate mock claims data
export const mockClaims: Claim[] = [
  {
    id: 'CL001',
    selected: false,
    invoice: 'INV-2024-001',
    dateOfTreatment: '2024-01-15',
    service: 'Consultation - General Medicine',
    quantity: 1,
    contracted: 150.00,
    billed: 180.00,
    allowed: 150.00,
    gross: 150.00,
    rejected: 0,
    net: 150.00,
    icd10: 'Z00.00',
    complaint: 'Annual health checkup',
    alerts: [
      { id: 'A1', code: 'TAR_MIS', ...ALERT_TYPES.TAR_MIS, amount: 30 },
      { id: 'A2', code: 'UTIL_80', ...ALERT_TYPES.UTIL_80 }
    ],
    rejectionReasons: [],
    memberId: 'M001',
    providerId: 'P001'
  },
  {
    id: 'CL002',
    selected: false,
    invoice: 'INV-2024-002',
    dateOfTreatment: '2024-01-16',
    service: 'MRI Scan - Brain',
    quantity: 1,
    contracted: 1200.00,
    billed: 1500.00,
    allowed: 1200.00,
    gross: 1200.00,
    rejected: 300.00,
    net: 900.00,
    icd10: 'G93.1',
    complaint: 'Persistent headaches',
    alerts: [
      { id: 'A3', code: 'PA_REQ', ...ALERT_TYPES.PA_REQ },
      { id: 'A4', code: 'TAR_MIS', ...ALERT_TYPES.TAR_MIS, amount: 300 },
      { id: 'A5', code: 'DOC_MISS', ...ALERT_TYPES.DOC_MISS }
    ],
    rejectionReasons: [
      { id: 'R1', code: 'PA_REQ', description: 'Pre-authorization required', amount: 300.00 }
    ],
    memberId: 'M002',
    providerId: 'P002'
  },
  {
    id: 'CL003',
    selected: false,
    invoice: 'INV-2024-003',
    dateOfTreatment: '2024-01-17',
    service: 'Physical Therapy Session',
    quantity: 3,
    contracted: 80.00,
    billed: 85.00,
    allowed: 80.00,
    gross: 240.00,
    rejected: 80.00,
    net: 160.00,
    icd10: 'M25.561',
    complaint: 'Knee rehabilitation post surgery',
    alerts: [
      { id: 'A6', code: 'SESS_EXC', ...ALERT_TYPES.SESS_EXC },
      { id: 'A7', code: 'VAR_SM', ...ALERT_TYPES.VAR_SM, amount: 15 }
    ],
    rejectionReasons: [
      { id: 'R2', code: 'SESS_EXC', description: 'Exceeded session limit', amount: 80.00 }
    ],
    memberId: 'M003',
    providerId: 'P003'
  },
  {
    id: 'CL004',
    selected: true,
    invoice: 'INV-2024-004',
    dateOfTreatment: '2024-01-18',
    service: 'Emergency Room Visit',
    quantity: 1,
    contracted: 500.00,
    billed: 750.00,
    allowed: 500.00,
    gross: 500.00,
    rejected: 500.00,
    net: 0.00,
    icd10: 'S72.001A',
    complaint: 'Fracture of femur',
    alerts: [
      { id: 'A8', code: 'OUT_POL', ...ALERT_TYPES.OUT_POL },
      { id: 'A9', code: 'PROV_BL', ...ALERT_TYPES.PROV_BL },
      { id: 'A10', code: 'TAR_MIS', ...ALERT_TYPES.TAR_MIS, amount: 250 }
    ],
    rejectionReasons: [
      { id: 'R3', code: 'OUT_POL', description: 'Service not covered by policy', amount: 500.00 }
    ],
    memberId: 'M004',
    providerId: 'P004'
  },
  {
    id: 'CL005',
    selected: false,
    invoice: 'INV-2024-005',
    dateOfTreatment: '2024-01-19',
    service: 'Prescription - Lisinopril',
    drug: 'Lisinopril 10mg',
    quantity: 30,
    contracted: 25.00,
    billed: 28.00,
    allowed: 25.00,
    gross: 25.00,
    rejected: 0,
    net: 25.00,
    icd10: 'I10',
    complaint: 'Hypertension management',
    alerts: [
      { id: 'A11', code: 'ALT_COV', ...ALERT_TYPES.ALT_COV },
      { id: 'A12', code: 'VAR_SM', ...ALERT_TYPES.VAR_SM, amount: 3 }
    ],
    rejectionReasons: [],
    memberId: 'M005',
    providerId: 'P005'
  }
];

// Add more claims to reach 25+ claims
const additionalClaims: Claim[] = Array.from({ length: 20 }, (_, i) => ({
  id: `CL${String(i + 6).padStart(3, '0')}`,
  selected: false,
  invoice: `INV-2024-${String(i + 6).padStart(3, '0')}`,
  dateOfTreatment: `2024-01-${String(20 + i).padStart(2, '0')}`,
  service: [
    'Blood Test - Complete Panel',
    'X-Ray - Chest',
    'Dermatology Consultation',
    'Cardiology Follow-up',
    'Orthopedic Consultation',
    'Dental Cleaning',
    'Eye Examination',
    'Vaccination - Flu Shot',
    'Ultrasound - Abdominal',
    'Surgery - Minor Procedure'
  ][i % 10],
  quantity: Math.floor(Math.random() * 5) + 1,
  contracted: Math.floor(Math.random() * 800) + 50,
  billed: 0,
  allowed: 0,
  gross: 0,
  rejected: Math.floor(Math.random() * 200),
  net: 0,
  icd10: ['Z00.00', 'I10', 'M79.3', 'E11.9', 'J45.9'][Math.floor(Math.random() * 5)],
  complaint: 'Various medical conditions',
  alerts: [
    { id: `A${i + 13}`, code: 'UTIL_80', ...ALERT_TYPES.UTIL_80 }
  ],
  rejectionReasons: [],
  memberId: `M${String(i + 6).padStart(3, '0')}`,
  providerId: `P${String(i + 6).padStart(3, '0')}`
}));

// Calculate derived values for additional claims
additionalClaims.forEach(claim => {
  claim.billed = claim.contracted * (1 + (Math.random() * 0.4 - 0.2)); // ±20% variance
  claim.allowed = Math.min(claim.contracted, claim.billed);
  claim.gross = claim.allowed * claim.quantity;
  claim.net = claim.gross - claim.rejected;
});

export const allClaims = [...mockClaims, ...additionalClaims];

// Mock member data
export const mockMembers: Record<string, Member> = {
  M001: {
    id: 'M001',
    name: 'John Smith',
    planType: 'Premium Plus',
    tier: 'Gold',
    eligibility: 'ACTIVE',
    deductible: { individual: 1000, family: 2000, used: 150 },
    utilization: {
      visits: { used: 12, limit: 25 },
      services: { used: 8, limit: 15 },
      prescriptions: { used: 45, limit: 60 }
    }
  },
  M002: {
    id: 'M002',
    name: 'Sarah Johnson',
    planType: 'Standard',
    tier: 'Silver',
    eligibility: 'ACTIVE',
    deductible: { individual: 1500, family: 3000, used: 900 },
    utilization: {
      visits: { used: 18, limit: 20 },
      services: { used: 12, limit: 15 },
      prescriptions: { used: 28, limit: 40 }
    }
  },
  M003: {
    id: 'M003',
    name: 'Michael Brown',
    planType: 'Basic',
    tier: 'Bronze',
    eligibility: 'ACTIVE',
    deductible: { individual: 2000, family: 4000, used: 500 },
    utilization: {
      visits: { used: 6, limit: 12 },
      services: { used: 15, limit: 15 },
      prescriptions: { used: 22, limit: 30 }
    }
  }
};

// Mock provider data
export const mockProviders: Record<string, Provider> = {
  P001: {
    id: 'P001',
    name: 'City General Hospital',
    network: 'IN_NETWORK',
    blacklisted: false,
    contractedRates: {
      'Consultation - General Medicine': 150.00,
      'Blood Test - Complete Panel': 75.00
    }
  },
  P002: {
    id: 'P002',
    name: 'Advanced Imaging Center',
    network: 'IN_NETWORK',
    blacklisted: false,
    contractedRates: {
      'MRI Scan - Brain': 1200.00,
      'X-Ray - Chest': 120.00
    }
  },
  P004: {
    id: 'P004',
    name: 'Emergency Medical Services',
    network: 'OUT_OF_NETWORK',
    blacklisted: true,
    contractedRates: {}
  }
};

// Mock Table of Benefits
export const mockTableOfBenefits: TableOfBenefits = {
  coverage: {
    'Consultation - General Medicine': {
      covered: true,
      copay: 25.00,
      coinsurance: 0.2
    },
    'MRI Scan - Brain': {
      covered: true,
      preauth: true,
      deductible: true,
      coinsurance: 0.1
    },
    'Physical Therapy Session': {
      covered: true,
      copay: 35.00,
      exclusions: ['More than 12 sessions per year']
    },
    'Emergency Room Visit': {
      covered: true,
      copay: 150.00,
      exclusions: ['Out-of-network providers']
    }
  }
};

// Summary calculations
export const calculateSummary = (claims: Claim[]) => {
  const totals = claims.reduce(
    (acc, claim) => ({
      gross: acc.gross + claim.gross,
      rejected: acc.rejected + claim.rejected,
      net: acc.net + claim.net
    }),
    { gross: 0, rejected: 0, net: 0 }
  );

  const alertCounts = claims.reduce(
    (acc, claim) => {
      claim.alerts.forEach(alert => {
        acc[alert.type.toLowerCase() as keyof typeof acc]++;
      });
      return acc;
    },
    { critical: 0, warning: 0, info: 0 }
  );

  return { ...totals, alerts: alertCounts };
};