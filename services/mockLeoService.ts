import { ZKProof, ProofRequest } from '../types';

/**
 * Simulates the Leo Smart Contract generation of a ZK Proof.
 * In a real app, this would interface with the Aleo WASM SDK.
 */
export const generateProof = async (data: ProofRequest): Promise<ZKProof> => {
  // Simulate computation delay to mimic zero-knowledge proof generation
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Simulating Leo Circuit Logic:
  // 1. Verify Age >= 18 (Mandatory constraint)
  // 2. Verify Degree Claim (Optional constraint)
  // 3. Verify Certification Claim (Optional constraint)
  // 4. Verify Skills Claim (Optional constraint)
  
  const isAgeValid = data.age >= 18;

  if (!isAgeValid) {
    throw new Error("Applicant must be at least 18 years old to generate a proof.");
  }

  // Construct the public criteria (public inputs) that this proof verifies.
  // We use a structured "Label: Value" format for easier UI parsing on the Employer side.
  // These represent the public outputs of the ZK circuit.
  const criteria = ["Age: Verified (>18)"];
  
  // In a real Leo contract, these inputs (hasDegree, etc.) would be private inputs.
  // The circuit would evaluate them and output public signals confirming they met the criteria.
  
  if (data.hasDegree) {
    criteria.push("Degree: Verified");
  }
  
  if (data.hasCertification) {
    criteria.push("Certification: Verified");
  }
  
  if (data.hasSkill) {
    criteria.push("Skills: Verified");
  }

  // Create a mock proof string (Base64)
  // We include the criteria in the mock payload so the Employer UI can decode and display it.
  // In a real ZK app, the verifier would take the proof and the public inputs (criteria) 
  // and return true/false.
  const mockPayload = JSON.stringify({
    v: "aleo-testnet-simulation",
    t: data.timestamp,
    h: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    valid: true, 
    criteria: criteria 
  });

  return {
    proofString: btoa(mockPayload),
    publicInputs: {
      criteria: criteria
    },
    timestamp: Date.now()
  };
};

/**
 * Simulates the verification of a proof on the Aleo network.
 */
export const verifyProof = async (proofString: string): Promise<boolean> => {
  await new Promise(resolve => setTimeout(resolve, 1500));

  try {
    const decoded = atob(proofString);
    const parsed = JSON.parse(decoded);
    
    // Check if format is our specific mock format
    if (parsed.v === "aleo-testnet-simulation" && parsed.valid === true) {
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
};