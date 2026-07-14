import React from 'react';

export default function Hero({ setView }) {
  return (
    <div className="relative h-[75vh] bg-[#EAE6DF] flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center mix-blend-multiply opacity-20" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80')` }}></div>
      <div className="relative max-w-7xl mx-auto px-4 w-full text-center md:text-left">
        <span className="text-xs tracking-[0.3em] uppercase block mb-3 text-amber-900 font-medium">New Paradigm of Retail</span>
        <h1 className="text-4xl md:text-6xl font-extralight tracking-wide leading-tight max-w-xl mb-6">
          Elevated essentials for skin and style.
        </h1>
        <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
          <button onClick={() => setView('skincare')} className="bg-[#2C2A29] text-white px-8 py-3 text-xs uppercase tracking-widest hover:bg-black transition-all shadow-sm">
            Shop Skincare
          </button>
          <button onClick={() => setView('fashion')} className="bg-[#2C2A29] text-white px-8 py-3 text-xs uppercase tracking-widest hover:bg-black transition-all shadow-sm">
            Shop Fashion
          </button>
        </div>
      </div>
    </div>
  );
}