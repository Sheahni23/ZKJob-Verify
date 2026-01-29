import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Lock, User, Briefcase, Menu, X, Wallet } from 'lucide-react';
import { ChatWidget } from './ChatWidget';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? "text-emerald-400 bg-emerald-400/10" : "text-gray-400 hover:text-white";

  const connectWallet = () => {
    // Mock Wallet Connection logic
    // In a real app, this would use the @demox-labs/aleo-wallet-adapter or similar
    if (!walletAddress) {
      // Simulate connecting
      const mockAddress = "aleo1" + Math.random().toString(36).substring(2, 10) + "..." + Math.random().toString(36).substring(2, 6);
      setWalletAddress(mockAddress);
    } else {
      // Simulate disconnecting
      setWalletAddress(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100 font-sans">
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-emerald-500" />
              <span className="font-bold text-xl tracking-tight text-white">ZK Job Verify</span>
            </div>
            
            <div className="hidden md:flex items-center gap-6">
              <div className="flex items-baseline space-x-4">
                <Link to="/" className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${isActive('/')}`}>
                  Home
                </Link>
                <Link to="/applicant" className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${isActive('/applicant')}`}>
                  <User className="w-4 h-4" /> Applicant
                </Link>
                <Link to="/employer" className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${isActive('/employer')}`}>
                  <Briefcase className="w-4 h-4" /> Employer
                </Link>
              </div>

              {/* Wallet Button */}
              <button 
                onClick={connectWallet}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm transition-all border ${
                  walletAddress 
                    ? 'bg-slate-800 border-emerald-500/50 text-emerald-400 hover:bg-slate-700' 
                    : 'bg-emerald-600 border-transparent text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20'
                }`}
              >
                <Wallet className="w-4 h-4" />
                {walletAddress ? walletAddress : "Connect Aleo Wallet"}
              </button>
            </div>

            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-slate-700 focus:outline-none"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-b border-slate-800">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-slate-800">Home</Link>
              <Link to="/applicant" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-slate-800">Applicant</Link>
              <Link to="/employer" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-slate-800">Employer</Link>
              <button 
                onClick={() => { connectWallet(); setIsMobileMenuOpen(false); }}
                className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-emerald-400 hover:bg-slate-800"
              >
                <Wallet className="w-4 h-4" />
                {walletAddress ? walletAddress : "Connect Aleo Wallet"}
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Lock className="w-4 h-4" />
            <span>Powered by Aleo Zero-Knowledge Proofs</span>
          </div>
          <p>© 2026 ZK Job Verify. Wave 1 MVP.</p>
        </div>
      </footer>
      
      <ChatWidget />
    </div>
  );
};