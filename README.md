# ZK Job Verify - Wave 1 MVP

## 🌊 Overview
**ZK Job Verify** is a privacy-preserving job application verification DApp designed for the **Aleo** ecosystem. It allows applicants to prove their eligibility (Age, Degree, Certifications, Skills) to employers using Zero-Knowledge Proofs (ZKP), ensuring their raw personal data (like birthdates or full transcripts) never leaves their device.

This project is part of the **"Build a Privacy-focused Application on Aleo"** event.

---

## 🚩 Project Status: Wave 1 (Foundation & Design)

This repository represents **Wave 1** of the development roadmap. The primary focus of this phase is:
1.  **Frontend Architecture:** Establishing the React + TypeScript + Tailwind codebase.
2.  **UI/UX Design:** Creating a seamless, intuitive flow for Applicants and Employers.
3.  **Logic Simulation:** Mocking the Leo Smart Contract interactions (`mockLeoService.ts`) to demonstrate the intended ZK workflow.
4.  **AI Integration:** Using Google Gemini to parse raw resume text into structured claims locally.

> **Note:** Actual `.leo` smart contracts and Aleo Wallet connection will be implemented in subsequent waves. Currently, cryptographic operations are simulated to validate the user journey.

---

## 🏗 Architecture

### 1. Applicant Flow (The Prover)
*   **Input:** User pastes resume text or manually enters data.
*   **Processing:** Google Gemini extracts claims (Age, Degree, etc.).
*   **Privacy:** Raw data stays on the client.
*   **Proof Generation (Mock):** The app simulates a Leo circuit execution, generating a "Proof String" and public inputs (e.g., "Age > 18: Verified").

### 2. Employer Flow (The Verifier)
*   **Input:** Employer receives the "Proof String".
*   **Verification:** The app simulates checking the proof against the Aleo ledger.
*   **Result:** A boolean (Valid/Invalid) and the verified public criteria are displayed without revealing the underlying private inputs.

---

## 🗺 Roadmap

| Phase | Description | Status |
| :--- | :--- | :--- |
| **Wave 1** | **Frontend, Design, Mock Logic, Documentation** | ✅ **Completed** |
| **Wave 2** | Develop `verify_jobs.leo` Smart Contracts | ⏳ Pending |
| **Wave 3** | Integrate Aleo Wallet Adapter & Testnet Deployment | ⏳ Pending |
| **Wave 4** | Mainnet Launch & Verifiable Credentials Standard | ⏳ Pending |

---

## 🛠 Tech Stack
*   **Frontend:** React, TypeScript, Vite
*   **Styling:** Tailwind CSS, Lucide Icons
*   **AI:** Google Gemini API (Resume Parsing)
*   **Blockchain (Simulation):** Mock Leo Service (to be replaced by Aleo SDK)

---

## 🚀 Getting Started

1.  **Clone the repo**
2.  **Install dependencies:** `npm install`
3.  **Set API Key:** Export your `API_KEY` for Google Gemini.
4.  **Run Dev Server:** `npm start`
