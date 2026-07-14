import React from 'react';

export default function CategoryBanners({ setView }) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 min-h-[500px]">
      {/* Skincare Banner */}
      <div onClick={() => setView('skincare')} className="group relative cursor-pointer overflow-hidden flex items-center justify-center bg-[#E3ECE7]">
        <img src="aura.jpeg" alt="Skincare" className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-luminosity" />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors"></div>
        <div className="relative text-center text-white p-6">
          <h3 className="text-3xl font-light tracking-widest uppercase mb-2">Skincare</h3>
          <p className="text-xs tracking-wider opacity-80 uppercase border-b border-white/40 pb-1 inline-block">Explore Apothecary</p>
        </div>
      </div>

      {/* Fashion Banner */}
      <div onClick={() => setView('fashion')} className="group relative cursor-pointer overflow-hidden flex items-center justify-center bg-[#ECE6E3]">
        <img src="aura(1).jpeg" alt="Fashion" className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-luminosity" />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors"></div>
        <div className="relative text-center text-white p-6">
          <h3 className="text-3xl font-light tracking-widest uppercase mb-2">Fashion</h3>
          <p className="text-xs tracking-wider opacity-80 uppercase border-b border-white/40 pb-1 inline-block">Explore Apparel</p>
        </div>
      </div>
    </section>
  );
}