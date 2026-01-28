import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, FileCheck, EyeOff, ArrowRight, Construction } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const mockPrivacyData = [
  { name: 'Traditional', exposure: 100 },
  { name: 'Redacted', exposure: 60 },
  { name: 'ZK Proof', exposure: 5 },
];

export const Home: React.FC = () => {
  return (
    <div className="space-y-12 px-4">
      {/* Hero Section */}
      <div className="text-center py-16 space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
          <Construction className="w-3 h-3" />
          <span>Wave 1: Prototype & Design Phase</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
          Verify Talent. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">
            Protect Privacy.
          </span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Prove your eligibility for jobs without revealing your birthdate, full transcripts, or personal identity. 
          Powered by Aleo Zero-Knowledge cryptography.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-8">
          <Link to="/applicant" className="inline-flex items-center justify-center px-8 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors shadow-lg shadow-emerald-900/20">
            Create Proof
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
          <Link to="/employer" className="inline-flex items-center justify-center px-8 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold transition-colors">
            Verify Applicant
          </Link>
        </div>
        
        <p className="text-xs text-slate-600 uppercase tracking-widest pt-4">
          Built for the Aleo Privacy-Focused Application Event
        </p>
      </div>

      {/* Stats/Visualization Section */}
      <div className="grid md:grid-cols-2 gap-8 items-center max-w-5xl mx-auto bg-slate-800/30 p-8 rounded-2xl border border-slate-700">
        <div>
          <h3 className="text-2xl font-bold text-white mb-4">Data Exposure Comparison</h3>
          <p className="text-slate-400 mb-6">
            Traditional applications expose 100% of your personal data. ZK Proofs reduce this to near zero, 
            only revealing the binary "True/False" validity of your claims.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockPrivacyData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  cursor={{fill: 'transparent'}}
                />
                <Bar dataKey="exposure" radius={[0, 4, 4, 0]}>
                  {mockPrivacyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 2 ? '#10b981' : '#475569'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-4">
          <FeatureCard 
            icon={<Lock className="text-emerald-400" />}
            title="Cryptographic Privacy"
            desc="Your data never leaves your device in its raw form. Only proofs are transmitted."
          />
          <FeatureCard 
            icon={<FileCheck className="text-blue-400" />}
            title="Instant Verification"
            desc="Employers can verify claims instantly via the Aleo network without manual checks."
          />
          <FeatureCard 
            icon={<EyeOff className="text-purple-400" />}
            title="Bias Reduction"
            desc="Hiring managers focus on qualifications, not age, gender, or background."
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 flex gap-4">
    <div className="mt-1">{icon}</div>
    <div>
      <h4 className="font-semibold text-white">{title}</h4>
      <p className="text-sm text-slate-400 mt-1">{desc}</p>
    </div>
  </div>
);