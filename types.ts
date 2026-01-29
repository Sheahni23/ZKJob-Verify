export interface ProofRequest {
  age: number;
  yearsExperience: number;
  gpa: number;
  hasDegree: boolean;
  hasCertification: boolean;
  hasSkill: boolean;
  timestamp: number;
  applicantId: string;
}

export interface ZKProof {
  proofString: string; // Base64 encoded simulated proof
  publicInputs: {
    criteria: string[]; // e.g. ["age>18", "degree=true"]
  };
  timestamp: number;
}

export interface VerificationResult {
  isValid: boolean;
  verifiedAt: number;
  details: string;
}

export interface ExtractedData {
  age: number | null;
  yearsExperience: number | null;
  gpa: number | null;
  hasDegree: boolean | null;
  hasCertification: boolean | null;
  hasSkill: boolean | null;
  rawText: string;
}

export enum VerificationStatus {
  IDLE = 'IDLE',
  VERIFYING = 'VERIFYING',
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
  EXPIRED = 'EXPIRED',
}

export interface VerificationHistoryItem {
  id: string;
  timestamp: number;
  criteria: string[];
  proofSnippet: string;
  status?: 'VALID' | 'EXPIRED';
}