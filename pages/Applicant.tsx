import React, { useState, useRef } from 'react';
import { extractDataFromResume } from '../services/geminiService';
import { generateProof } from '../services/mockLeoService';
import { ZKProof } from '../types';
import { StepCard } from '../components/StepCard';
import { FileText, Cpu, CheckCircle, Copy, Loader2, Sparkles, AlertCircle, ArrowRight, User, GraduationCap, Briefcase, UploadCloud, File, Shield, Lock, Mail, Share2 } from 'lucide-react';

export const Applicant: React.FC = () => {
  const [step, setStep] = useState(1);
  const [isParsing, setIsParsing] = useState(false);
  const [formData, setFormData] = useState({ 
    age: 0, 
    yearsExperience: 0,
    gpa: 0,
    hasDegree: false,
    hasCertification: false,
    hasSkill: false
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState("Initializing...");
  
  const [proof, setProof] = useState<ZKProof | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{age?: string, gpa?: string, yearsExperience?: string}>({});
  
  const [uploadedFile, setUploadedFile] = useState<{name: string, type: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to read file as Base64
  const readFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the Data URL prefix (e.g., "data:application/pdf;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Basic validation
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError("Unsupported file format. Please upload a PDF or Image file, or manually enter your data below.");
      return;
    }

    setUploadedFile({ name: file.name, type: file.type });
    setIsParsing(true);
    setError(null);
    setFieldErrors({});

    try {
      const base64Data = await readFileToBase64(file);
      const data = await extractDataFromResume(base64Data, file.type);
      
      // Check for extraction errors from the service
      if (data.rawText && (data.rawText.includes("Error") || data.rawText.includes("Failed"))) {
          throw new Error("AI extraction failed.");
      }

      setFormData({
        age: data.age || 0,
        yearsExperience: data.yearsExperience || 0,
        gpa: data.gpa || 0,
        hasDegree: data.hasDegree || false,
        hasCertification: data.hasCertification || false,
        hasSkill: data.hasSkill || false
      });
      
      const newErrors: {age?: string, gpa?: string, yearsExperience?: string} = {};
      let hasWarning = false;

      // Validation of extracted data
      if (!data.age || data.age < 18) {
         newErrors.age = "Extracted age is invalid (<18).";
         hasWarning = true;
      }
      
      if (data.gpa !== null && (data.gpa < 0 || data.gpa > 4.0)) {
         newErrors.gpa = "Extracted GPA is out of range (0.0 - 4.0).";
         hasWarning = true;
      }

      if (data.yearsExperience !== null && data.yearsExperience < 0) {
         newErrors.yearsExperience = "Extracted experience is invalid (negative).";
         hasWarning = true;
      }

      setFieldErrors(newErrors);
      if (hasWarning) {
         setError("Auto-fill completed with warnings. Please review the highlighted fields.");
      }

    } catch (err) {
      console.error(err);
      setError("Unable to process this file. Please fill in your details manually below.");
      setUploadedFile(null); // Reset file input so they can try again or just see the form
      // We don't necessarily reset formData here, in case they had valid manual input before uploading
    } finally {
      setIsParsing(false);
      // Reset the input value so the same file can be selected again if needed (e.g. after fixing it)
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const validateAndProceed = () => {
    setError(null);
    const newErrors: {age?: string, gpa?: string, yearsExperience?: string} = {};
    let isValid = true;
    
    // Age Validation
    if (!formData.age || formData.age === 0 || isNaN(formData.age)) {
      newErrors.age = "Age is required.";
      isValid = false;
    } else if (formData.age < 0) {
      newErrors.age = "Age must be a positive number.";
      isValid = false;
    } else if (formData.age < 18) {
      newErrors.age = "You must be at least 18 years old to apply.";
      isValid = false;
    }

    // Experience Validation
    if (formData.yearsExperience < 0 || isNaN(formData.yearsExperience)) {
      newErrors.yearsExperience = "Experience cannot be negative.";
      isValid = false;
    }

    // GPA Validation
    if (formData.gpa !== undefined && formData.gpa !== null) {
        if (formData.gpa < 0.0 || formData.gpa > 4.0) {
            newErrors.gpa = "GPA must be between 0.0 and 4.0.";
            isValid = false;
        }
    }

    setFieldErrors(newErrors);

    if (!isValid) {
      setError("Please fix the errors highlighted below before proceeding.");
      return;
    }

    setStep(2);
  };

  const handleGenerateProof = async () => {
    setIsGenerating(true);
    setGenerationStatus("Initializing environment...");
    setError(null);
    try {
      const result = await generateProof({
        age: formData.age,
        yearsExperience: formData.yearsExperience,
        gpa: formData.gpa,
        hasDegree: formData.hasDegree,
        hasCertification: formData.hasCertification,
        hasSkill: formData.hasSkill,
        timestamp: Date.now(),
        applicantId: "user-" + Math.random().toString(36).substr(2, 5)
      }, (status) => {
        setGenerationStatus(status);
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

  const handleShareEmail = () => {
    if (!proof) return;
    const subject = encodeURIComponent("Job Application: Verified ZK Proof");
    
    // Construct the verification URL based on the current location
    const appUrl = `${window.location.protocol}//${window.location.host}/#/employer`;
    
    const body = encodeURIComponent(
      `Hello,\n\nI have generated a Zero-Knowledge Proof to verify my job eligibility without revealing my sensitive personal data (such as my exact age or birthdate).\n\nPlease verify my proof using the link below:\n\nVerifier Portal: ${appUrl}\n\n--- PASTE THIS PROOF STRING ---\n${proof.proofString}\n-------------------------------\n\nBest regards,`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pb-12">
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
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3 animate-in slide-in-from-top-2 shadow-lg shadow-red-900/10">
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
                  Upload Resume / CV
                </label>
                <div className="flex items-center gap-2 text-emerald-400/80 bg-emerald-400/10 px-2 py-0.5 rounded text-[10px] font-medium border border-emerald-400/20">
                  <Shield className="w-3 h-3" />
                  We never share your data with any other parties.
                </div>
              </div>

              {/* File Upload Area */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative group w-full h-32 bg-slate-900 border-2 border-dashed ${isParsing ? 'border-emerald-500 cursor-wait' : 'border-slate-700 hover:border-emerald-500 cursor-pointer'} rounded-lg flex flex-col items-center justify-center transition-all p-4`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".pdf,image/png,image/jpeg,image/webp"
                  onChange={handleFileUpload}
                  disabled={isParsing}
                />
                
                {isParsing ? (
                  <div className="flex flex-col items-center gap-2 animate-pulse">
                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    <span className="text-sm text-emerald-400">Analyzing document with Gemini AI...</span>
                  </div>
                ) : uploadedFile ? (
                   <div className="flex flex-col items-center gap-2">
                     <File className="w-8 h-8 text-emerald-500" />
                     <span className="text-sm text-white font-medium">{uploadedFile.name}</span>
                     <span className="text-xs text-slate-500">Click to upload a different file</span>
                   </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-5 h-5 text-slate-400 group-hover:text-emerald-400" />
                    </div>
                    <p className="text-sm text-slate-300 font-medium">Click to upload PDF or Image</p>
                    <p className="text-xs text-slate-500 mt-1">AI will auto-extract your details</p>
                  </>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Identity Column */}
              <div className={`rounded-xl border ${fieldErrors.age ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700 bg-slate-900/50'} p-5 transition-colors`}>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-400" />
                  Identity & Basic Info
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-300 mb-1">Age (Must be 18+)</label>
                    <input
                      type="number"
                      value={formData.age || ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setFormData({ ...formData, age: isNaN(val) ? 0 : val });
                        if (fieldErrors.age) setFieldErrors({...fieldErrors, age: undefined});
                      }}
                      className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 ${fieldErrors.age ? 'border-red-500 focus:ring-red-500' : 'border-slate-600 focus:ring-emerald-500'}`}
                      placeholder="Enter age"
                    />
                    {fieldErrors.age && (
                      <p className="text-red-400 text-xs flex items-center gap-1 mt-1 animate-in slide-in-from-top-1">
                        <AlertCircle className="w-3 h-3" /> {fieldErrors.age}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Experience Column */}
               <div className={`rounded-xl border ${fieldErrors.yearsExperience ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700 bg-slate-900/50'} p-5 transition-colors`}>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-emerald-400" />
                  Professional Exp
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-300 mb-1">Years of Experience</label>
                    <input
                      type="number"
                      value={formData.yearsExperience || ''}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setFormData({ ...formData, yearsExperience: isNaN(val) ? 0 : val });
                        if (fieldErrors.yearsExperience) setFieldErrors({...fieldErrors, yearsExperience: undefined});
                      }}
                      className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 ${fieldErrors.yearsExperience ? 'border-red-500 focus:ring-red-500' : 'border-slate-600 focus:ring-emerald-500'}`}
                      placeholder="e.g. 5"
                    />
                    {fieldErrors.yearsExperience && (
                      <p className="text-red-400 text-xs flex items-center gap-1 mt-1 animate-in slide-in-from-top-1">
                        <AlertCircle className="w-3 h-3" /> {fieldErrors.yearsExperience}
                      </p>
                    )}
                  </div>
                   <label className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasCertification}
                      onChange={(e) => setFormData({ ...formData, hasCertification: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
                    />
                    <span className="text-sm text-slate-300">Has Pro Certification</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasSkill}
                      onChange={(e) => setFormData({ ...formData, hasSkill: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
                    />
                    <span className="text-sm text-slate-300">Has Technical Skills</span>
                  </label>
                </div>
              </div>

              {/* Education Column */}
              <div className={`rounded-xl border ${fieldErrors.gpa ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700 bg-slate-900/50'} p-5 transition-colors`}>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-purple-400" />
                  Education
                </h3>
                <div className="space-y-4">
                   <div>
                    <label className="block text-sm text-slate-300 mb-1">GPA (0.0 - 4.0)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.gpa || ''}
                      onChange={(e) => {
                         const val = parseFloat(e.target.value);
                         setFormData({ ...formData, gpa: isNaN(val) ? 0 : val });
                         if (fieldErrors.gpa) setFieldErrors({...fieldErrors, gpa: undefined});
                      }}
                      className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 ${fieldErrors.gpa ? 'border-red-500 focus:ring-red-500' : 'border-slate-600 focus:ring-emerald-500'}`}
                      placeholder="e.g. 3.5"
                    />
                    {fieldErrors.gpa && (
                      <p className="text-red-400 text-xs flex items-center gap-1 mt-1 animate-in slide-in-from-top-1">
                        <AlertCircle className="w-3 h-3" /> {fieldErrors.gpa}
                      </p>
                    )}
                  </div>
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.hasDegree}
                      onChange={(e) => setFormData({ ...formData, hasDegree: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
                    />
                    <span className="text-sm text-slate-300">Has University Degree</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-700/50">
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
              {isGenerating ? "Processing Circuit..." : "Ready to Generate"}
            </h2>
            
            {isGenerating ? (
               <div className="max-w-md mx-auto mb-8">
                 <p className="text-emerald-400 font-medium mb-2 animate-pulse">{generationStatus}</p>
                 <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 animate-[loading_2s_ease-in-out_infinite] w-1/3"></div>
                 </div>
               </div>
            ) : (
              <p className="text-slate-400 max-w-md mx-auto mb-8">
                 The system will initialize the client-side WASM prover and securely generate a ZK proof using your local inputs.
              </p>
            )}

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
                  className="px-8 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" /> Generate ZK Proof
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

            {/* Share Proof Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={copyProof}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white rounded-lg transition-all"
              >
                <Copy className="w-4 h-4" /> Copy to Clipboard
              </button>
              <button 
                onClick={handleShareEmail}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-lg shadow-emerald-900/20 transition-all"
              >
                <Mail className="w-4 h-4" /> Share via Email
              </button>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
              <div className="flex justify-between items-center mb-3">
                 <h3 className="text-sm font-semibold text-white">Verified Public Inputs</h3>
                 <span className="flex items-center gap-1 text-[10px] text-slate-500 uppercase tracking-wider">
                   <Share2 className="w-3 h-3" /> Shared with proof
                 </span>
              </div>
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
                    setUploadedFile(null);
                    setFormData({ age: 0, yearsExperience: 0, gpa: 0, hasDegree: false, hasCertification: false, hasSkill: false });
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