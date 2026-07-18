import React from 'react';
import { Link } from 'react-router';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[radial-gradient(90rem_90rem_at_10%_10%,rgba(251,191,36,0.22),transparent_45%),radial-gradient(70rem_70rem_at_90%_0%,rgba(244,63,94,0.18),transparent_40%),linear-gradient(135deg,#fff7ed_0%,#fff_40%,#fef3c7_100%)] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white/60 backdrop-blur-xl border border-white p-8 sm:p-12 rounded-[2rem] shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)]">
        <h1 className="text-7xl sm:text-9xl font-black tracking-tighter text-slate-900 drop-shadow-sm">
          4<span className="text-amber-400">0</span>4
        </h1>
        
        <div className="mt-8 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Lost in the market?
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed font-medium">
            The page you're looking for seems to have closed shop or moved to a new stall.
          </p>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white border border-slate-200 px-6 py-4 text-base font-bold text-slate-700 transition hover:bg-slate-50 active:scale-95 shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
            Go Back
          </button>
          <Link 
            to="/" 
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-4 text-base font-bold text-white transition hover:bg-slate-800 active:scale-95 shadow-lg shadow-slate-900/20"
          >
            <Home className="h-5 w-5 text-amber-400" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
