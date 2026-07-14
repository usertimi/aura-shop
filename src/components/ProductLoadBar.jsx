import React from 'react';

export default function ProductLoadBar({ loaded, total, onLoadMore }) {
  if (total === 0) return null;
  const allLoaded = loaded >= total;
  const percentage = Math.min((loaded / total) * 100, 100);

  return (
    <div className="mt-12 flex flex-col items-center gap-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">
            {loaded} of {total} products
          </span>
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">
            {Math.round(percentage)}%
          </span>
        </div>
        <div className="w-full h-[2px] bg-gray-200 overflow-hidden">
          <div
            className="h-full bg-[#2C2A29] transition-all duration-500 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      {!allLoaded && (
        <button
          onClick={onLoadMore}
          className="text-[10px] uppercase tracking-[0.2em] text-gray-500 hover:text-black border-b border-gray-300 hover:border-black pb-0.5 transition-all duration-300"
        >
          Load More
        </button>
      )}
    </div>
  );
}
