import React, { useState } from 'react';
import { extractDataFromResume } from '../services/geminiService';
import { generateProof } from '../services/mockLeoService';
import { ZKProof } from '../types';
import { StepCard } from '../components/StepCard';
import { FileText, Cpu, CheckCircle, Copy, Loader2, Sparkles, AlertCircle, Info, ArrowRight } from 'lucide-react';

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
  const [fieldErrors, setFieldErrors] = useState<{age?: boolean}>({});

  const handleParseResume = async () => {
    if (!resumeText.trim()) {
       setError("Please paste your resume text in the box above to use Auto-Fill.");
       return;
    }
    setIsParsing(true);
    setError(null);
    setFieldErrors({});

    try {
      const data = await extractDataFromResume(resumeText);
      setFormData({
        age: data.age || 0,
        hasDegree: data.hasDegree || false,
        hasCertification: data.hasCertification || false,
        hasSkill: data.hasSkill || false
      });
      
      // Validation of extracted data
      if (!data.age || data.age < 18) {
         setError("Auto-fill completed, but the extracted Age is invalid (<18) or missing. Please manually correct your Age in the 'Core Criteria' section below.");
         setFieldErrors({age: true});
      } else if (!data.hasDegree && !data.hasCertification && !data.hasSkill) {
         setError("Auto-fill completed, but no Degree, Certification, or Skills were detected. Please manually review and check the boxes below if applicable.");
      } else {
         // If successful and looks good, clean errors
         setError(null);
      }
    } catch (err) {
      setError("Auto-fill failed to parse your resume. Please manually input your Age and select your qualifications in the sections below.");
    } finally {
      setIsParsing(false);
    }
  };

  const validateAndProceed = () => {
    setError(null);
    setFieldErrors({});
    
    // Detailed validation logic
    if (!formData.age || formData.age === 0 || isNaN(formData.age)) {
      setError("Age is required. Please manually enter a valid number in the Age field under 'Core Criteria'.");
      setFieldErrors({age: true});
      return;
    }
    
    if (formData.age < 18) {
      setError("Eligibility Error: You must be at least 18 years old to generate a proof. Please verify the Age field.");
      setFieldErrors({age: true});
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

  const copyProof = () => {
    if (proof) {
      navigator.clipboard.writeText(proof.proofString);
      alert("Proof string copied to clipboard!");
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
                  <h4 className="text-sm font-semibold text-red-400">Action Required</h4>
                  <p className="text-sm text-red-300/80 leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="block text-sm font-medium text-slate-300">
                  Paste Resume Text (Optional)
                </label>
                <span className="text-xs text-slate-500">AI Auto-fill available</span>
              </div>
              <div className="relative group">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-slate-600"
                  placeholder="Paste your resume summary here... we will extract your details automatically."
                />
                <button
                  onClick={handleParseResume}
                  disabled={isParsing}
                  className="absolute bottom-3 right-3 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-xs font-medium text-white flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all"
                >
                  {isParsing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  {isParsing ? "Extracting..." : "Auto-Fill Data"}
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mt-6">
              <div className={`rounded-xl border ${fieldErrors.age ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700 bg-slate-900/50'} p-5 transition-colors`}>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-400" />
                  Core Criteria
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Age (Must be 18+)</label>
                    <input
                      type="number"
                      value={formData.age || ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setFormData({ ...formData, age: isNaN(val) ? 0 : val });
                        if (fieldErrors.age) setFieldErrors({...fieldErrors, age: false});
                      }}
                      className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 ${fieldErrors.age ? 'border-red-500 focus:ring-red-500' : 'border-slate-600 focus:ring-emerald-500'}`}
                      placeholder="Enter age manually"
                    />
                    {fieldErrors.age && <p className="text-xs text-red-400 mt-1">Please enter a valid age (18 or older).</p>}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-5">
                <h3 className="text-lg font-semibold text-white mb-4">Qualifications</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasDegree}
                      onChange={(e) => setFormData({ ...formData, hasDegree: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
                    />
                    <span className="text-slate-300">University Degree</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasCertification}
                      onChange={(e) => setFormData({ ...formData, hasCertification: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
                    />
                    <span className="text-slate-300">Professional Certification</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasSkill}
                      onChange={(e) => setFormData({ ...formData, hasSkill: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
                    />
                    <span className="text-slate-300">Technical Skills</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={validateAndProceed}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Generate */}
        {step === 2 && (
          <div className="text-center py-12 animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
              <Cpu className={`w-10 h-10 text-emerald-500 ${isGenerating ? 'animate-pulse' : ''}`} />
              {isGenerating && (
                <div className="absolute inset-0 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
              )}
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-2">
              {isGenerating ? "Generating Zero-Knowledge Proof..." : "Ready to Generate"}
            </h2>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
              {isGenerating 
                ? "Simulating cryptographic computation. Your raw data remains local." 
                : "The system will now construct a proof verifying your eligibility (>18, Claims) without exposing the underlying values."}
            </p>

            {!isGenerating && (
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-2 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleGenerateProof}
                  className="px-8 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold shadow-lg shadow-emerald-900/20 transition-all"
                >
                  Generate Proof
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Result */}
        {step === 3 && proof && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-center gap-3 text-emerald-400 mb-2">
              <CheckCircle className="w-6 h-6" />
              <h2 className="text-xl font-bold text-white">Proof Generated Successfully</h2>
            </div>

            <div className="bg-slate-900 rounded-xl border border-slate-700 p-4">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-slate-400">Proof String (Base64)</label>
                <button 
                  onClick={copyProof}
                  className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="bg-black/50 rounded-lg p-3 font-mono text-xs text-slate-500 break-all h-32 overflow-y-auto border border-slate-800">
                {proof.proofString}
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
              <h3 className="text-sm font-semibold text-white mb-3">Verified Public Inputs</h3>
              <div className="flex flex-wrap gap-2">
                {proof.publicInputs.criteria.map((c, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-center pt-4">
               <button
                  onClick={() => {
                    setStep(1);
                    setProof(null);
                    setResumeText('');
                    setFormData({ age: 0, hasDegree: false, hasCertification: false, hasSkill: false });
                  }}
                  className="px-6 py-2 border border-slate-600 text-slate-400 rounded-lg hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Create Another Proof
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};