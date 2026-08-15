import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from '../components/UserAvatar';
import { Receipt, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { flatmates, login } = useAuth();
  const navigate = useNavigate();

  const handleSelectUser = (userId: string) => {
    login(userId);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08090D] p-4 relative overflow-hidden">
      
      {/* Ambient Violet Glow Behind Form */}
      <div
        className="absolute w-96 h-96 rounded-full pointer-events-none opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 65%)',
        }}
      />

      <div className="w-full max-w-md rounded-2xl bg-[#101118] border border-white/[0.08] shadow-2xl p-6 sm:p-8 relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto shadow-[0_0_20px_rgba(139,92,246,0.2)]">
            <Receipt className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            FlatLedger
          </h1>
          <p className="text-xs text-[#8A8B98]">
            Shared expense & debt tracking for Parth, Himanshu, and Rudra.
          </p>
        </div>

        {/* Flatmate Selection Grid */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block text-center">
            Select Your Profile to Continue
          </label>

          <div className="space-y-2">
            {flatmates.map((flatmate) => (
              <button
                key={flatmate.id}
                id={`login-as-${flatmate.name.toLowerCase()}`}
                onClick={() => handleSelectUser(flatmate.id)}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-[#141522] hover:bg-[#1A1B2C] border border-white/[0.06] hover:border-purple-500/30 transition-all group text-left"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar name={flatmate.name} color={flatmate.color} size="md" />
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                      {flatmate.name}
                    </h3>
                    <p className="text-[11px] text-[#6B6C7B]">{flatmate.email}</p>
                  </div>
                </div>

                <div className="w-7 h-7 rounded-lg bg-[#1D1E30] flex items-center justify-center text-[#6B6C7B] group-hover:text-purple-400 group-hover:bg-purple-500/20 transition-all">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Security & Household Footer Note */}
        <div className="pt-3 border-t border-white/[0.05] flex items-center justify-center gap-2 text-[11px] text-[#6B6C7B]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Strict 3-Member Household Security</span>
        </div>

      </div>

    </div>
  );
};
