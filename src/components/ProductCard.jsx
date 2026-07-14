import React from 'react';
import { Star, Heart } from 'lucide-react';

export default function ProductCard({ product, onAddToCart, isWishlisted, onToggleWishlist }) {
  const isOutOfStock = product.quantity < 1;

  return (
    <div className="group relative flex flex-col bg-white border border-gray-100 rounded-sm overflow-hidden transition-all duration-300 hover:shadow-md">
      {/* Product Image Area */}
      <div className="relative aspect-[4/5] bg-gray-50 overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name} 
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${isOutOfStock ? 'opacity-60 grayscale-[30%]' : ''}`}
        />

        {/* Wishlist Heart Button */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleWishlist(product.id); }}
          className="absolute top-3 right-3 z-10 p-1.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={14} strokeWidth={1.5} className={isWishlisted ? 'fill-[#2C2A29] text-[#2C2A29]' : 'text-gray-400'} />
        </button>
        
        {/* Out of Stock Visual Badge overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
            <span className="bg-[#2C2A29] text-white text-[10px] font-medium tracking-[0.2em] uppercase px-4 py-2 shadow-md animate-fadeIn">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Details Area */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-normal tracking-wide text-gray-800 line-clamp-1 group-hover:text-amber-800 transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center gap-0.5 text-amber-600 shrink-0">
              <Star size={10} fill="currentColor" />
              <span className="text-[10px] font-medium text-gray-500">{product.rating?.toFixed(1) || '5.0'}</span>
            </div>
          </div>
          <p className="text-sm font-semibold text-[#2C2A29]">
            ₦{product.price?.toFixed(2)}
          </p>
        </div>

        {/* Dynamic Action Button */}
        <button
          onClick={() => !isOutOfStock && onAddToCart(product)}
          disabled={isOutOfStock}
          className={`w-full text-[10px] uppercase tracking-widest py-2 font-medium transition-all duration-300 ${
            isOutOfStock 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200' 
              : 'bg-[#2C2A29] text-white hover:bg-black hover:tracking-[0.15em]'
          }`}
        >
          {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}