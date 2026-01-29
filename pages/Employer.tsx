import React, { useState, useEffect } from 'react';
import { verifyProof } from '../services/mockLeoService';
import { VerificationStatus, VerificationHistoryItem } from '../types';
import { Shield, ShieldAlert, ShieldCheck, Search, RefreshCw, Check, FileCheck, History, Trash2, Clock, AlertTriangle } from 'lucide-react';

export const Employer: React.FC = () => {
  const [proofInput, setProofInput] = useState('');
  const [status, setStatus] = useState<VerificationStatus>(VerificationStatus.IDLE);
  const [verifiedCriteria, setVerifiedCriteria] = useState<string[]>([]);
  
  // History State initialized from LocalStorage
  const [history, setHistory] = useState<VerificationHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('zk_verification_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load history:", e);
      return [];
    }
  });

  const handleVerify = async () => {
    if (!proofInput.trim()) return;
    
    setStatus(VerificationStatus.VERIFYING);
    setVerifiedCriteria([]);

    try {
      const isValid = await verifyProof(proofInput);
      if (isValid) {
        // Decode proof details
        let currentCriteria: string[] = [];
        let proofTimestamp = 0;
        
        try {
          const decoded = JSON.parse(atob(proofInput));
          if (decoded.criteria && Array.isArray(decoded.criteria)) {
            currentCriteria = decoded.criteria;
          }
          if (decoded.t) {
            proofTimestamp = decoded.t;
          }
        } catch (err) {
          console.warn("Could not decode proof details, but proof is valid on-chain.");
        }

        // Check Expiration (24 Hours)
        const ONE_DAY_MS = 24 * 60 * 60 * 1000;
        const isExpired = (Date.now() - proofTimestamp) > ONE_DAY_MS;

        setVerifiedCriteria(currentCriteria);
        
        // Generate a smarter snippet for the proof string (start...end)
        const snippet = proofInput.length > 24 
          ? `${proofInput.substring(0, 12)}...${proofInput.substring(proofInput.length - 8)}`
          : proofInput;

        // Add to history with status
        const newRecord: VerificationHistoryItem = {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: Date.now(),
          criteria: currentCriteria,
          proofSnippet: snippet,
          status: isExpired ? 'EXPIRED' : 'VALID'
        };
        
        const updatedHistory = [newRecord, ...history];
        setHistory(updatedHistory);
        
        try {
          localStorage.setItem('zk_verification_history', JSON.stringify(updatedHistory));
        } catch (storageErr) {
          console.error("Failed to save history to local storage:", storageErr);
        }
        
        setStatus(isExpired ? VerificationStatus.EXPIRED : VerificationStatus.SUCCESS);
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

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear the verification history?")) {
      setHistory([]);
      localStorage.removeItem('zk_verification_history');
    }
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-12">
       <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Verify Application</h1>
        <p className="text-slate-400">Validate applicant claims against the Aleo ledger without accessing raw data.</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl mb-12">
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
                     The proof is cryptographically valid and active.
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
                            const parts = item.split(':');
                            const label = parts[0].trim();
                            const value = parts.length > 1 ? parts.slice(1).join(':').trim() : 'Verified';
                            return (
                              <li key={index} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                                <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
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

          {/* Expired State */}
          {status === VerificationStatus.EXPIRED && (
             <div className="flex flex-col items-center justify-center py-4 space-y-6 animate-in zoom-in duration-300">
               <div className="w-24 h-24 bg-yellow-500/10 rounded-full flex items-center justify-center border-2 border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.2)]">
                 <AlertTriangle className="w-12 h-12 text-yellow-500" />
               </div>
               
               <div className="text-center w-full space-y-6">
                 <div>
                   <h2 className="text-2xl font-bold text-white mb-2">Proof Expired</h2>
                   <p className="text-slate-400 max-w-sm mx-auto">
                     The cryptographic signature is valid, but the proof was generated over 24 hours ago and is no longer accepted.
                   </p>
                 </div>
                 
                 {/* Expired Criteria List - Ghosted out */}
                 {verifiedCriteria.length > 0 && (
                   <div className="max-w-lg mx-auto bg-slate-900/50 rounded-xl border border-slate-700 overflow-hidden opacity-60">
                      <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-700 flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Expired Public Inputs</span>
                      </div>
                      <div className="p-4">
                        <ul className="grid gap-3">
                          {verifiedCriteria.map((item, index) => {
                            const parts = item.split(':');
                            const label = parts[0].trim();
                            const value = parts.length > 1 ? parts.slice(1).join(':').trim() : 'Verified';
                            return (
                              <li key={index} className="flex items-center gap-3 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10">
                                <Clock className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                                <div className="flex flex-col items-start text-left">
                                  <span className="text-sm font-semibold text-slate-200">{label}</span>
                                  <span className="text-xs text-yellow-500/80 font-mono">{value}</span>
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
                   <span className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 font-mono text-xs border border-yellow-500/20">EXPIRED</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">Signature</span>
                    <span className="text-emerald-400 text-xs">MATCH VALID</span>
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
                   The proof is invalid, corrupted, or does not meet the required circuit constraints.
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

      {/* Verification History Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-slate-400" /> Verification History
          </h2>
          {history.length > 0 && (
            <button 
              onClick={clearHistory}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-3 h-3" /> Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 text-center text-slate-500">
            <History className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p>No verified proofs in history yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {history.map((record) => {
              const isExpired = record.status === 'EXPIRED';
              return (
                <div key={record.id} className={`bg-slate-800 border ${isExpired ? 'border-yellow-900/30' : 'border-slate-700'} rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-600 transition-colors animate-in fade-in slide-in-from-bottom-2`}>
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg mt-1 md:mt-0 ${isExpired ? 'bg-yellow-500/10' : 'bg-emerald-500/10'}`}>
                      {isExpired ? (
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      ) : (
                        <ShieldCheck className="w-5 h-5 text-emerald-500" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-semibold text-sm ${isExpired ? 'text-yellow-400' : 'text-white'}`}>
                          {isExpired ? 'Expired Proof' : 'Valid Proof'}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {formatDate(record.timestamp)}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {record.criteria.slice(0, 3).map((c, i) => (
                          <span key={i} className={`px-2 py-0.5 rounded text-[10px] border ${isExpired ? 'bg-yellow-900/10 text-yellow-500/60 border-yellow-900/20' : 'bg-slate-700 text-slate-300 border-slate-600'}`}>
                            {c}
                          </span>
                        ))}
                        {record.criteria.length > 3 && (
                          <span className="px-2 py-0.5 bg-slate-700 rounded text-[10px] text-slate-400 border border-slate-600">
                            +{record.criteria.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:text-right pl-11 md:pl-0">
                    <div className="text-xs text-slate-500 font-mono mb-1">Proof Hash Snippet</div>
                    <div className="text-xs text-slate-400 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800 inline-block">
                      {record.proofSnippet}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};