import React, { useState } from 'react';
import { verifyProof } from '../services/mockLeoService';
import { VerificationStatus } from '../types';
import { Shield, ShieldAlert, ShieldCheck, Search, RefreshCw, Check, FileCheck } from 'lucide-react';

export const Employer: React.FC = () => {
  const [proofInput, setProofInput] = useState('');
  const [status, setStatus] = useState<VerificationStatus>(VerificationStatus.IDLE);
  const [verifiedCriteria, setVerifiedCriteria] = useState<string[]>([]);

  const handleVerify = async () => {
    if (!proofInput.trim()) return;
    
    setStatus(VerificationStatus.VERIFYING);
    setVerifiedCriteria([]);

    try {
      const isValid = await verifyProof(proofInput);
      if (isValid) {
        // In this mock, we decode the proof to show what was verified.
        // In a real app, the verify function would return the public inputs alongside the validity boolean.
        try {
          // Attempt to parse public inputs from the mock proof string
          const decoded = JSON.parse(atob(proofInput));
          if (decoded.criteria && Array.isArray(decoded.criteria)) {
            setVerifiedCriteria(decoded.criteria);
          }
        } catch (err) {
          console.warn("Could not decode proof details, but proof is valid on-chain.");
        }
        setStatus(VerificationStatus.SUCCESS);
      } else {
        setStatus(VerificationStatus.FAILURE);
      }
    } catch (e) {
      setStatus(VerificationStatus.FAILURE);
    }
  };

  const handleReset = () => {
    setProofInput('');
    setStatus(VerificationStatus.IDLE);
    setVerifiedCriteria([]);
  };

  return (
    <div className="max-w-3xl mx-auto px-4">
       <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Verify Application</h1>
        <p className="text-slate-400">Validate applicant claims against the Aleo ledger without accessing raw data.</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-1 bg-slate-900 border-b border-slate-700 flex gap-2 px-4 py-3">
          <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500"></div>
        </div>

        <div className="p-8 space-y-8">
          {/* Input State */}
          {status === VerificationStatus.IDLE && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <label className="block text-slate-300 font-medium">Enter ZK Proof String</label>
              <textarea
                value={proofInput}
                onChange={(e) => setProofInput(e.target.value)}
                placeholder="Paste the base64 proof string provided by the applicant..."
                className="w-full h-40 bg-slate-900/50 border border-slate-600 rounded-lg p-4 font-mono text-sm text-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <button
                onClick={handleVerify}
                disabled={!proofInput}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Search className="w-5 h-5" /> Verify Proof
              </button>
            </div>
          )}

          {/* Loading State */}
          {status === VerificationStatus.VERIFYING && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-in fade-in duration-300">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-slate-500" />
                </div>
              </div>
              <p className="text-slate-400 animate-pulse">Querying Aleo Testnet (Simulated)...</p>
            </div>
          )}

          {/* Success State */}
          {status === VerificationStatus.SUCCESS && (
             <div className="flex flex-col items-center justify-center py-4 space-y-6 animate-in zoom-in duration-300">
               <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                 <ShieldCheck className="w-12 h-12 text-emerald-500" />
               </div>
               
               <div className="text-center w-full space-y-6">
                 <div>
                   <h2 className="text-2xl font-bold text-white mb-2">Verification Successful</h2>
                   <p className="text-slate-400 max-w-sm mx-auto">
                     The proof is cryptographically valid.
                   </p>
                 </div>
                 
                 {/* Verified Criteria List */}
                 {verifiedCriteria.length > 0 && (
                   <div className="max-w-lg mx-auto bg-slate-900/50 rounded-xl border border-slate-700 overflow-hidden">
                      <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-700 flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Verified Public Inputs</span>
                      </div>
                      <div className="p-4">
                        <ul className="grid gap-3">
                          {verifiedCriteria.map((item, index) => {
                            // Robustly parse "Key: Value" or just "Key"
                            const parts = item.split(':');
                            const label = parts[0].trim();
                            const value = parts.length > 1 ? parts.slice(1).join(':').trim() : 'Verified';
                            
                            return (
                              <li key={index} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                                <div className="flex-shrink-0">
                                  <Check className="w-5 h-5 text-emerald-500" />
                                </div>
                                <div className="flex flex-col items-start text-left">
                                  <span className="text-sm font-semibold text-slate-200">{label}</span>
                                  <span className="text-xs text-emerald-400 font-mono">{value}</span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                   </div>
                 )}
               </div>
               
               <div className="w-full max-w-lg bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                 <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-2 mb-2">
                   <span className="text-slate-500">Ledger Status</span>
                   <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-xs border border-emerald-500/20">VALID ON-CHAIN</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-500">Verified At</span>
                   <span className="text-slate-300 font-mono">{new Date().toLocaleTimeString()}</span>
                 </div>
               </div>

               <button 
                onClick={handleReset}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mt-2"
               >
                 <RefreshCw className="w-4 h-4" /> Verify Another Proof
               </button>
             </div>
          )}

          {/* Failure State */}
          {status === VerificationStatus.FAILURE && (
             <div className="flex flex-col items-center justify-center py-8 space-y-6 animate-in zoom-in duration-300">
               <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center border-2 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                 <ShieldAlert className="w-12 h-12 text-red-500" />
               </div>
               <div className="text-center">
                 <h2 className="text-2xl font-bold text-white mb-2">Verification Failed</h2>
                 <p className="text-slate-400 max-w-sm mx-auto">
                   The proof is invalid, expired, or does not meet the required circuit constraints.
                 </p>
               </div>
               <button 
                onClick={handleReset}
                className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
               >
                 Try Again
               </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};