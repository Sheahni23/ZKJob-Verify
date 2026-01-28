import React, { useState } from 'react';
import { extractDataFromResume } from '../services/geminiService';
import { generateProof } from '../services/mockLeoService';
import { ZKProof } from '../types';
import { StepCard } from '../components/StepCard';
import { FileText, Cpu, CheckCircle, Copy, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export const Applicant: React.FC = () => {
  const [step, setStep] = useState(1);
  const [resumeText, setResumeText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [formData, setFormData] = useState({ 
    age: 0, 
    hasDegree: false,
    hasCertification: false,
    hasSkill: false
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [proof, setProof] = useState<ZKProof | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleParseResume = async () => {
    if (!resumeText.trim()) return;
    setIsParsing(true);
    setError(null);
    try {
      const data = await extractDataFromResume(resumeText);
      setFormData({
        age: data.age || 0,
        hasDegree: data.hasDegree || false,
        hasCertification: data.hasCertification || false,
        hasSkill: data.hasSkill || false
      });
      
      // If parsed age is invalid, stay on step 1 and warn
      if (!data.age || data.age < 18) {
         setError("Auto-fill completed but age is invalid or missing. Please verify your details manually.");
      } else {
         setStep(2);
      }
    } catch (err) {
      setError("Failed to parse resume. Please enter data manually.");
    } finally {
      setIsParsing(false);
    }
  };

  const validateAndProceed = () => {
    setError(null);
    if (!formData.age || formData.age === 0) {
      setError("Age is required. Please enter your age manually.");
      return;
    }
    if (formData.age < 18) {
      setError("Eligibility Error: You must be at least 18 years old to verify your application.");
      return;
    }
    setStep(2);
  };

  const handleGenerateProof = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateProof({
        age: formData.age,
        hasDegree: formData.hasDegree,
        hasCertification: formData.hasCertification,
        hasSkill: formData.hasSkill,
        timestamp: Date.now(),
        applicantId: "user-" + Math.random().toString(36).substr(2, 5)
      });
      setProof(result);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate proof. Eligibility criteria not met.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Generate ZK Proof</h1>
        <p className="text-slate-400">Follow the steps to prove your eligibility without revealing your data.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <StepCard 
          title="Input Data" 
          icon={<FileText />} 
          active={step === 1} 
          completed={step > 1}
          onClick={() => setStep(1)}
        />
        <StepCard 
          title="Generate Proof" 
          icon={<Cpu />} 
          active={step === 2} 
          completed={step > 2}
        />
        <StepCard 
          title="Receive Proof" 
          icon={<CheckCircle />} 
          active={step === 3} 
          completed={step > 3}
        />
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 md:p-8 relative overflow-hidden">
        {/* Step 1: Input */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3 animate-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-red-400">Input Validation Error</h4>
                  <p className="text-sm text-red-300/80">{error}</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Paste Resume Text (Optional AI Auto-fill)
              </label>
              <div className="relative">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Paste your resume summary here... we will extract your age, degree, certifications, and skills using Gemini."
                />
                <button
                  onClick={handleParseResume}
                  disabled={isParsing || !resumeText}
                  className="absolute bottom-3 right-3 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-xs font-medium text-white flex items-center gap-1 disabled:opacity-50"
                >
                  {isParsing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Auto-Fill
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mt-6">
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">Core Criteria</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">Must be 18+ for verification.</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">Additional Claims</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-700 rounded-lg w-full cursor-pointer hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasDegree}
                      onChange={(e) => setFormData({ ...formData, hasDegree: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800"
                    />
                    <span className="text-slate-300">Has University Degree</span>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-700 rounded-lg w-full cursor-pointer hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasCertification}
                      onChange={(e) => setFormData({ ...formData, hasCertification: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800"
                    />
                    <div>
                      <span className="block text-slate-300">Has Professional Certification</span>
                      <span className="block text-xs text-slate-500">e.g., CPA, PMP, AWS, etc.</span>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-700 rounded-lg w-full cursor-pointer hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasSkill}
                      onChange={(e) => setFormData({ ...formData, hasSkill: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800"
                    />
                    <div>
                      <span className="block text-slate-300">Has Relevant Skills</span>
                      <span className="block text-xs text-slate-500">e.g., Programming, Design, Management</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={validateAndProceed}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition-colors"
              >
                Next: Review
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Generate */}
        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-8">
             <div className="max-w-md mx-auto space-y-4">
               <h3 className="text-xl font-semibold text-white">Review Data Before Sealing</h3>
               <p className="text-slate-400">
                 The following data will be used to generate a Zero-Knowledge Proof. 
                 The raw values will <strong>not</strong> be revealed to the employer.
               </p>
               
               <div className="bg-slate-900 rounded-lg p-4 text-left border border-slate-700 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Age Check ( > 18)</span>
                    <span className={formData.age >= 18 ? "text-emerald-400" : "text-red-400"}>
                      {formData.age >= 18 ? "PASS" : "FAIL"} ({formData.age})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Degree Verification</span>
                    <span className={formData.hasDegree ? "text-emerald-400" : "text-slate-500"}>
                      {formData.hasDegree ? "YES" : "NO"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Certification</span>
                    <span className={formData.hasCertification ? "text-emerald-400" : "text-slate-500"}>
                      {formData.hasCertification ? "YES" : "NO"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Skills</span>
                    <span className={formData.hasSkill ? "text-emerald-400" : "text-slate-500"}>
                      {formData.hasSkill ? "YES" : "NO"}
                    </span>
                  </div>
               </div>

               {error && (
                 <div className="p-3 bg-red-900/20 border border-red-800 text-red-300 rounded text-sm flex items-center gap-2">
                   <AlertCircle className="w-4 h-4 text-red-400" />
                   {error}
                 </div>
               )}

               <button
                 onClick={handleGenerateProof}
                 disabled={isGenerating}
                 className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-lg shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                 {isGenerating ? (
                   <>
                    <Loader2 className="animate-spin" /> Generating Proof via Leo...
                   </>
                 ) : (
                   "Generate ZK Proof"
                 )}
               </button>
               
               <button onClick={() => setStep(1)} className="text-slate-500 text-sm hover:text-slate-300">
                 Back to Edit
               </button>
             </div>
          </div>
        )}

        {/* Step 3: Result */}
        {step === 3 && proof && (
           <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-3 text-emerald-400 mb-4">
               <CheckCircle className="w-8 h-8" />
               <h3 className="text-2xl font-bold text-white">Proof Generated Successfully</h3>
             </div>

             <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-sm">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-slate-500 text-xs uppercase tracking-wider">Proof String</span>
                 <button 
                  onClick={() => navigator.clipboard.writeText(proof.proofString)}
                  className="text-emerald-500 hover:text-emerald-400 flex items-center gap-1 text-xs"
                 >
                   <Copy className="w-3 h-3" /> Copy
                 </button>
               </div>
               <div className="break-all text-slate-400 bg-slate-900 p-3 rounded h-32 overflow-y-auto custom-scrollbar">
                 {proof.proofString}
               </div>
             </div>

             <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
               <h4 className="font-medium text-white mb-2">Verified Criteria (Public Inputs)</h4>
               <ul className="list-disc list-inside text-slate-400 text-sm">
                 {proof.publicInputs.criteria.map((c, i) => (
                   <li key={i} className="text-emerald-400/80">{c}</li>
                 ))}
               </ul>
             </div>

             <p className="text-slate-500 text-sm">
               Share the Proof String above with the employer. They can verify your claims without accessing your personal information.
             </p>

             <div className="flex justify-end">
               <button
                onClick={() => { setStep(1); setProof(null); }}
                className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
               >
                 Create New Proof
               </button>
             </div>
           </div>
        )}
      </div>
    </div>
  );
};