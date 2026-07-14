import React, { useState, useRef } from 'react';
import { ShoppingBag, Search, User, ChevronDown, Heart } from 'lucide-react';

export default function Navbar({ 
  setView, 
  onSubCategoryNavigate,
  currentView, 
  cartCount, 
  onWishlistClick,
  toggleCart, 
  searchQuery, 
  setSearchQuery,
  user,
  onAuthClick,
  onLogout,
  skincareCategories,
  fashionCategories
}) {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const timeoutRef = useRef(null);

  const handleDropdownEnter = (dropdown) => {
    clearTimeout(timeoutRef.current);
    setActiveDropdown(dropdown);
  };

  const handleDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => setActiveDropdown(null), 120);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gray-100 z-40 h-16 transition-all duration-300">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center">
          <button 
            onClick={() => setView('home')} 
            className="text-lg font-light tracking-[0.25em] uppercase text-[#2C2A29] hover:opacity-70 transition"
          >
            USER
          </button>
        </div>

        {/* Navigation Categories */}
        <div className="hidden md:flex items-center space-x-8">
          <button 
            onClick={() => setView('home')} 
            className={`text-xs uppercase tracking-widest transition-colors ${currentView === 'home' ? 'text-black font-medium' : 'text-gray-500 hover:text-black'}`}
          >
            Home
          </button>

          {/* Skincare with Dropdown */}
          <div 
            className="relative"
            onMouseEnter={() => handleDropdownEnter('skincare')}
            onMouseLeave={handleDropdownLeave}
          >
            <button 
              onClick={() => setView('skincare')} 
              className={`text-xs uppercase tracking-widest transition-colors flex items-center gap-1 ${currentView === 'skincare' ? 'text-black font-medium' : 'text-gray-500 hover:text-black'}`}
            >
              Skincare
              <ChevronDown size={10} className={`transition-transform duration-200 ${activeDropdown === 'skincare' ? 'rotate-180' : ''}`} />
            </button>

            {activeDropdown === 'skincare' && (
              <div className="absolute top-full left-0 w-48 pt-2 z-50">
                <div className="bg-white border border-gray-100 shadow-lg py-2">
                  {skincareCategories.map(cat => (
                    <button
                      key={cat.name}
                      onClick={() => {
                        onSubCategoryNavigate('skincare', cat.name);
                        setActiveDropdown(null);
                      }}
                      className="w-full text-left px-4 py-2.5 text-[10px] uppercase tracking-widest text-gray-500 hover:text-black hover:bg-gray-50 transition-colors"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Fashion with Dropdown */}
          <div 
            className="relative"
            onMouseEnter={() => handleDropdownEnter('fashion')}
            onMouseLeave={handleDropdownLeave}
          >
            <button 
              onClick={() => setView('fashion')} 
              className={`text-xs uppercase tracking-widest transition-colors flex items-center gap-1 ${currentView === 'fashion' ? 'text-black font-medium' : 'text-gray-500 hover:text-black'}`}
            >
              Fashion
              <ChevronDown size={10} className={`transition-transform duration-200 ${activeDropdown === 'fashion' ? 'rotate-180' : ''}`} />
            </button>

            {activeDropdown === 'fashion' && (
              <div className="absolute top-full left-0 w-48 pt-2 z-50">
                <div className="bg-white border border-gray-100 shadow-lg py-2">
                  {fashionCategories.map(cat => (
                    <button
                      key={cat.name}
                      onClick={() => {
                        onSubCategoryNavigate('fashion', cat.name);
                        setActiveDropdown(null);
                      }}
                      className="w-full text-left px-4 py-2.5 text-[10px] uppercase tracking-widest text-gray-500 hover:text-black hover:bg-gray-50 transition-colors"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Controls: Search, Auth, and Cart */}
        <div className="flex items-center space-x-4 md:space-x-6">
          
          {/* Dynamic Search Bar Input */}
          <div className="relative hidden sm:flex items-center border border-gray-200 bg-gray-50/50 px-2.5 py-1.5 focus-within:border-black transition">
            <Search size={14} className="text-gray-400 mr-2" />
            <input 
              type="text" 
              placeholder="SEARCH..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-[10px] tracking-wider text-[#2C2A29] uppercase placeholder-gray-400 focus:outline-none w-32 md:w-40"
            />
          </div>

          {/* Authentication System Link Control */}
          <div className="flex items-center">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden lg:flex items-center text-[10px] tracking-widest text-gray-400 uppercase font-medium">
                  <User size={12} className="mr-1.5 text-gray-500" />
                  {user.email.split('@')[0]}
                </div>
                <button 
                  onClick={onLogout}
                  className="text-[10px] tracking-widest uppercase border border-[#2C2A29] px-3 py-1.5 bg-transparent hover:bg-black hover:text-white transition duration-200 font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button 
                onClick={onAuthClick}
                className="text-[10px] tracking-widest uppercase bg-[#2C2A29] text-white px-3 py-1.5 hover:bg-black transition duration-200 font-medium shadow-sm"
              >
                Login / Register
              </button>
            )}
          </div>

          {/* Wishlist Toggle Trigger */}
          <button 
            onClick={onWishlistClick} 
            className={`relative p-1.5 transition flex items-center justify-center ${currentView === 'wishlist' ? 'text-black' : 'text-[#2C2A29] hover:opacity-70'}`}
            aria-label="Open wishlist"
          >
            <Heart size={18} strokeWidth={1.5} />
          </button>

          {/* Shopping Bag / Cart Toggle Trigger */}
          <button 
            onClick={toggleCart} 
            className="relative p-1.5 text-[#2C2A29] hover:opacity-70 transition flex items-center justify-center"
            aria-label="Open shopping bag drawer"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#2C2A29] text-white font-sans font-bold text-[8px] min-w-[14px] h-[14px] rounded-full flex items-center justify-center px-0.5 shadow-sm border border-white">
                {cartCount}
              </span>
            )}
          </button>

        </div>
      </div>
    </nav>
  );
}
