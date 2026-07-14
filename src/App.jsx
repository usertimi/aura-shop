import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero from './components/Hero';
import CategoryBanners from './components/CategoryBanners';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import ProductLoadBar from './components/ProductLoadBar';
import AuthModal from './components/AuthModal';
import NotebookApp from './components/notebook/NotebookApp';
import { supabase } from './data/supabaseClient';
import { products as localProducts } from './data/products';
import { databaseLimiter } from './utils/rateLimiter';

const skincareCategories = [
  { name: 'Face Washes', image: '/aura(2).jpeg' },
  { name: 'Toners', image: '/aura(4).jpeg' },
  { name: 'Face Creams', image: '/aura(6).jpeg' },
  { name: 'Sunscreens', image: '/aura(7).jpeg' },
  { name: 'Body Works', image: '/aura(8).png' },
];

const fashionCategories = [
  { name: 'Outerwear', image: '/aura(11).jpg' },
  { name: 'Shirts', image: '/aura(10).jpg' },
  { name: 'Bottoms', image: '/aura(9).jpg' },
  { name: 'Accessories', image: '/aura(12).jpg' },
];

export default function App() {
  const [view, setView] = useState('home');
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState(null);

  const [dbProducts, setDbProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rateLimitExceeded, setRateLimitExceeded] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [skincareFilter, setSkincareFilter] = useState('All');
  const [fashionFilter, setFashionFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('none');

  const [useNewLayout, setUseNewLayout] = useState(true);
  const [skincareSubPage, setSkincareSubPage] = useState(null);
  const [fashionSubPage, setFashionSubPage] = useState(null);
  const [skincareVisible, setSkincareVisible] = useState(6);
  const [fashionVisible, setFashionVisible] = useState(6);
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('wishlist')) || []; } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => { setSkincareVisible(6); }, [skincareFilter]);
  useEffect(() => { setFashionVisible(6); }, [fashionFilter]);

  const toggleWishlist = (productId) => {
    setWishlist(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchCloudCart();
    }
  }, [user]);

  // Removed: sub-pages are now reset explicitly in handleNavigate

  const fetchCloudCart = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('carts')
        .select('quantity, product_id, products(*)')
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      const cloudCart = (data || []).map(item => ({
        ...item.products,
        quantity: item.quantity
      }));

      const localOnlyItems = [];
      setCart(prev => {
        const merged = [...cloudCart];
        prev.forEach(localItem => {
          if (!merged.some(ci => ci.id === localItem.id)) {
            merged.push(localItem);
            localOnlyItems.push(localItem);
          }
        });
        return merged;
      });

      for (const item of localOnlyItems) {
        await supabase.from('carts').upsert({
          user_id: user.id,
          product_id: item.id,
          quantity: item.quantity
        }, { onConflict: 'user_id,product_id' });
      }
    } catch (err) {
      console.error("Error fetching cart from database:", err.message);
    }
  };

  const syncCartItemToCloud = async (productId, quantity) => {
    if (!user) return;
    try {
      if (quantity <= 0) {
        await supabase
          .from('carts')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
      } else {
        await supabase
          .from('carts')
          .upsert({
            user_id: user.id,
            product_id: productId,
            quantity: quantity
          }, { onConflict: 'user_id,product_id' });
      }
    } catch (err) {
      console.error("Error syncing cart data item:", err.message);
    }
  };

  const syncStockToLocal = (productId, delta) => {
    setDbProducts(prev => prev.map(p =>
      p.id === productId ? { ...p, quantity: (p.quantity || 0) - delta } : p
    ));
  };

  const syncStockToCloud = async (productId, delta) => {
    try {
      const { error } = await supabase.rpc('adjust_stock', {
        product_id: productId,
        stock_delta: delta
      });
      if (error) throw error;
    } catch (err) {
      console.error("Error syncing stock:", err.message);
    }
  };

  const fetchProductsSafe = async () => {
    if (!databaseLimiter.checkLimit()) {
      setRateLimitExceeded(true);
      setTimeout(() => setRateLimitExceeded(false), 3000);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setFetchError(null);
      let { data, error } = await supabase.from('products').select('*');
      if (error) throw error;
      if (data && data.length > 0) {
        setDbProducts(data);
      } else {
        console.warn("Supabase returned no products, using local fallback.");
        setDbProducts(localProducts);
      }
      setRateLimitExceeded(false);
    } catch (error) {
      console.error("Database fetch exception:", error.message);
      setFetchError(error.message);
      setDbProducts(localProducts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsSafe();
  }, []);

  const addToCart = async (product) => {
    let updatedQty = 1;
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        updatedQty = exists.quantity + 1;
        return prev.map((item) => item.id === product.id ? { ...item, quantity: updatedQty } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    
    syncStockToLocal(product.id, 1);
    setIsCartOpen(true);
    if (user) {
      await syncCartItemToCloud(product.id, updatedQty);
      await syncStockToCloud(product.id, 1);
    }
  };

  const updateQuantity = async (id, amount) => {
    let finalQty = 0;
    setCart((prev) => prev.map((item) => {
      if (item.id === id) {
        finalQty = item.quantity + amount;
        return finalQty > 0 ? { ...item, quantity: finalQty } : null;
      }
      return item;
    }).filter(Boolean));

    syncStockToLocal(id, -amount);
    if (user) {
      await syncCartItemToCloud(id, finalQty);
      await syncStockToCloud(id, -amount);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handlePurchaseComplete = async (cartItems) => {
    try {
      const updatePromises = cartItems.map(async (item) => {
        const { data: product, error: fetchError } = await supabase
          .from('products')
          .select('quantity')
          .eq('id', item.id)
          .single();

        if (fetchError) throw fetchError;

        if ((product.quantity || 0) < item.quantity) {
          throw new Error(`${item.name} is now out of stock!`);
        }

        const newQuantity = product.quantity - item.quantity;

        const { error: updateError } = await supabase
          .from('products')
          .update({ quantity: newQuantity })
          .eq('id', item.id);

        if (updateError) throw updateError;
      });

      await Promise.all(updatePromises);

      setDbProducts(prev => prev.map(p => {
        const item = cartItems.find(ci => ci.id === p.id);
        if (item) return { ...p, quantity: (p.quantity || 0) - item.quantity };
        return p;
      }));

      setCart([]);
      localStorage.setItem('cart', '[]');
      if (user) {
        await supabase.from('carts').delete().eq('user_id', user.id);
      }
    } catch (error) {
      console.error('Purchase error:', error.message);
      alert(`Checkout issue: ${error.message}`);
    }
  };

  const handleNavigate = (newView) => {
    setSkincareSubPage(null);
    setFashionSubPage(null);
    setSortOrder('none');
    setSkincareVisible(6);
    setFashionVisible(6);
    setView(newView);
  };

  const handleSubCategoryNavigate = (section, subCategory) => {
    setSortOrder('none');
    if (section === 'skincare') {
      setSkincareSubPage(subCategory);
      setFashionSubPage(null);
      setSkincareVisible(6);
    } else if (section === 'fashion') {
      setFashionSubPage(subCategory);
      setSkincareSubPage(null);
      setFashionVisible(6);
    }
    setView(section);
  };

  const processProducts = (category, categoryFilter) => {
    let list = dbProducts.filter(p => p.category === category);

    if (categoryFilter !== 'All') {
      list = list.filter(p => p.tags && (p.tags.concern === categoryFilter || p.tags.type === categoryFilter));
    }

    if (searchQuery.trim() !== '') {
      list = list.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (sortOrder === 'lowToHigh') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'highToLow') {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  };

  const getNewArrivals = (category) => {
    return dbProducts.filter(p => p.category === category).slice(-6);
  };

  const filteredSkincare = processProducts('skincare', skincareFilter);
  const filteredFashion = processProducts('fashion', fashionFilter);

  const renderSkincareSubPage = () => {
    const isAll = skincareSubPage === '__all__';
    const subProducts = isAll ? processProducts('skincare', 'All') : processProducts('skincare', skincareSubPage);
    const visibleProducts = subProducts.slice(0, skincareVisible);
    return (
      <div>
        <button
          onClick={() => setSkincareSubPage(null)}
          className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500 hover:text-black transition mb-8 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Skincare
        </button>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] uppercase mb-8">{isAll ? 'All Products' : skincareSubPage}</h2>
        <div className="flex justify-end mb-6">
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border border-gray-200 text-xs uppercase tracking-wider px-4 py-2 bg-white focus:outline-none"
          >
            <option value="none">Sort By</option>
            <option value="lowToHigh">Price: Lowest to Highest</option>
            <option value="highToLow">Price: Highest to Lowest</option>
          </select>
        </div>
        {subProducts.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No products in this category.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleProducts.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />
              ))}
            </div>
            <ProductLoadBar loaded={visibleProducts.length} total={subProducts.length} onLoadMore={() => setSkincareVisible(prev => prev + 6)} />
          </>
        )}
      </div>
    );
  };

  const renderSkincareNewLayout = () => {
    if (skincareSubPage) return renderSkincareSubPage();
    const newArrivals = getNewArrivals('skincare');
    return (
      <div>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] uppercase text-center mb-10">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 mb-20">
          {skincareCategories.map(cat => (
            <button
              key={cat.name}
              onClick={() => setSkincareSubPage(cat.name)}
              className="group flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square overflow-hidden rounded-sm mb-3 border border-gray-100 shadow-sm">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <span className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 group-hover:text-black transition-colors font-medium">
                {cat.name}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-6 mb-8">
          <h3 className="text-xl md:text-2xl font-light tracking-[0.15em] uppercase">New Arrivals</h3>
          <button
            onClick={() => setSkincareSubPage('__all__')}
            className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-gray-400 hover:text-black transition-colors group"
          >
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
            View All Products
          </button>
        </div>
        {newArrivals.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No new arrivals yet.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {newArrivals.slice(0, skincareVisible).map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />
              ))}
            </div>
            <ProductLoadBar loaded={Math.min(newArrivals.length, skincareVisible)} total={newArrivals.length} onLoadMore={() => setSkincareVisible(prev => prev + 6)} />
          </>
        )}
      </div>
    );
  };

  const renderSkincareClassicLayout = () => (
    <>
      <div className="relative w-full h-48 md:h-64 flex items-center justify-center overflow-hidden mb-12 bg-[#F2EDE4]">
        <img
          src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80"
          alt="Skincare Aesthetic Background"
          className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-multiply pointer-events-none"
        />
        <div className="relative text-center px-4 z-10">
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.2em] uppercase text-[#2C2A29] mb-2">
            Apothecary & Skincare
          </h1>
          <p className="text-[10px] md:text-xs tracking-widest text-gray-500 uppercase font-medium">Clean formulas for natural radiance</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center border-b border-gray-200 pb-6 mb-10 gap-4">
        <div className="flex flex-wrap gap-2">
          {['All', 'Face Washes', 'Toners', 'Face Creams', 'Sunscreens', 'Body Works'].map(concern => (
            <button
              key={concern}
              onClick={() => setSkincareFilter(concern)}
              className={`px-4 py-1.5 text-xs uppercase tracking-wider transition ${skincareFilter === concern ? 'bg-[#2C2A29] text-white' : 'border border-gray-200 hover:border-black'}`}
            >
              {concern}
            </button>
          ))}
        </div>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="border border-gray-200 text-xs uppercase tracking-wider px-4 py-2 bg-white focus:outline-none"
        >
          <option value="none">Sort By</option>
          <option value="lowToHigh">Price: Lowest to Highest</option>
          <option value="highToLow">Price: Highest to Lowest</option>
        </select>
      </div>

      {filteredSkincare.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No products match your criteria.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredSkincare.slice(0, skincareVisible).map(product => <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />)}
          </div>
          <ProductLoadBar loaded={Math.min(filteredSkincare.length, skincareVisible)} total={filteredSkincare.length} onLoadMore={() => setSkincareVisible(prev => prev + 6)} />
        </>
      )}
    </>
  );

  const renderFashionSubPage = () => {
    const isAll = fashionSubPage === '__all__';
    const subProducts = isAll ? processProducts('fashion', 'All') : processProducts('fashion', fashionSubPage);
    const visibleProducts = subProducts.slice(0, fashionVisible);
    return (
      <div>
        <button
          onClick={() => setFashionSubPage(null)}
          className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500 hover:text-black transition mb-8 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Fashion
        </button>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] uppercase mb-8">{isAll ? 'All Products' : fashionSubPage}</h2>
        <div className="flex justify-end mb-6">
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border border-gray-200 text-xs uppercase tracking-wider px-4 py-2 bg-white focus:outline-none"
          >
            <option value="none">Sort By</option>
            <option value="lowToHigh">Price: Lowest to Highest</option>
            <option value="highToLow">Price: Highest to Lowest</option>
          </select>
        </div>
        {subProducts.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No products in this category.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleProducts.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />
              ))}
            </div>
            <ProductLoadBar loaded={visibleProducts.length} total={subProducts.length} onLoadMore={() => setFashionVisible(prev => prev + 6)} />
          </>
        )}
      </div>
    );
  };

  const renderFashionNewLayout = () => {
    if (fashionSubPage) return renderFashionSubPage();
    const newArrivals = getNewArrivals('fashion');
    return (
      <div>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] uppercase text-center mb-10">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 mb-20">
          {fashionCategories.map(cat => (
            <button
              key={cat.name}
              onClick={() => setFashionSubPage(cat.name)}
              className="group flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square overflow-hidden rounded-sm mb-3 border border-gray-100 shadow-sm">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <span className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 group-hover:text-black transition-colors font-medium">
                {cat.name}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-6 mb-8">
          <h3 className="text-xl md:text-2xl font-light tracking-[0.15em] uppercase">New Arrivals</h3>
          <button
            onClick={() => setFashionSubPage('__all__')}
            className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-gray-400 hover:text-black transition-colors group"
          >
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
            View All Products
          </button>
        </div>
        {newArrivals.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No new arrivals yet.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {newArrivals.slice(0, fashionVisible).map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />
              ))}
            </div>
            <ProductLoadBar loaded={Math.min(newArrivals.length, fashionVisible)} total={newArrivals.length} onLoadMore={() => setFashionVisible(prev => prev + 6)} />
          </>
        )}
      </div>
    );
  };

  const renderFashionClassicLayout = () => (
    <>
      <div className="relative w-full h-48 md:h-64 flex items-center justify-center overflow-hidden mb-12 bg-[#EFEFEF]">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80"
          alt="Fashion Studio Background"
          className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-multiply pointer-events-none"
        />
        <div className="relative text-center px-4 z-10">
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.2em] uppercase text-[#2C2A29] mb-2">
            The ATELIER COLLECTION
          </h1>
          <p className="text-[10px] md:text-xs tracking-widest text-gray-500 uppercase font-medium">Timeless tailoring and modern silhouettes</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center border-b border-gray-200 pb-6 mb-10 gap-4">
        <div className="flex flex-wrap gap-2">
          {['All', 'Outerwear', 'Shirts', 'Bottoms', 'Accessories'].map(type => (
            <button
              key={type}
              onClick={() => setFashionFilter(type)}
              className={`px-4 py-1.5 text-xs uppercase tracking-wider transition ${fashionFilter === type ? 'bg-[#2C2A29] text-white' : 'border border-gray-200 hover:border-black'}`}
            >
              {type}
            </button>
          ))}
        </div>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="border border-gray-200 text-xs uppercase tracking-wider px-4 py-2 bg-white focus:outline-none"
        >
          <option value="none">Sort By</option>
          <option value="lowToHigh">Price: Lowest to Highest</option>
          <option value="highToLow">Price: Highest to Lowest</option>
        </select>
      </div>

      {filteredFashion.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No products match your criteria.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFashion.slice(0, fashionVisible).map(product => <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />)}
          </div>
          <ProductLoadBar loaded={Math.min(filteredFashion.length, fashionVisible)} total={filteredFashion.length} onLoadMore={() => setFashionVisible(prev => prev + 6)} />
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2C2A29] font-sans antialiased">
      {rateLimitExceeded && (
        <div className="fixed top-20 right-4 bg-red-900 text-white text-xs uppercase tracking-widest px-6 py-3 z-50 shadow-lg rounded-sm">
        
        </div>
      )}

      {fetchError && (
        <div className="max-w-7xl mx-auto px-4 pt-20">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-[10px] uppercase tracking-widest px-4 py-3 text-center">
            Using local product data. Database error: {fetchError}
          </div>
        </div>
      )}

      <Navbar 
        setView={handleNavigate} 
        onSubCategoryNavigate={handleSubCategoryNavigate}
        currentView={view} 
        cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)} 
        onWishlistClick={() => handleNavigate('wishlist')}
        toggleCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        user={user}
        onAuthClick={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        skincareCategories={skincareCategories}
        fashionCategories={fashionCategories}
      />
      
      {loading ? (
        <div className="min-h-screen flex items-center justify-center text-xs tracking-widest uppercase text-gray-400">
          Loading Inventory Assets...
        </div>
      ) : (
        <>
          {view === 'home' && (
            <main className="pt-16 animate-fadeIn">
              <Hero setView={handleNavigate} />
              <CategoryBanners setView={handleNavigate} />
              <section className="max-w-7xl mx-auto px-4 py-16">
                <h2 className="text-3xl font-light tracking-wide text-center mb-12">New Arrivals</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {dbProducts.slice(0, 3).map(product => (
                    <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={wishlist.includes(product.id)} onToggleWishlist={toggleWishlist} />
                  ))}
                </div>
              </section>
            </main>
          )}

          {view === 'skincare' && (
            <main className="pt-16 max-w-7xl mx-auto px-4 pb-16 animate-fadeIn">
              <div className="flex justify-end mb-6 pt-4">
                <button
                  onClick={() => {
                    setUseNewLayout(!useNewLayout);
                    setSkincareSubPage(null);
                    setSortOrder('none');
                  }}
                  className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-black transition border border-gray-200 px-4 py-2 hover:border-black"
                >
                  {useNewLayout ? 'Switch to Classic View' : 'Switch to New View'}
                </button>
              </div>

              {useNewLayout ? renderSkincareNewLayout() : renderSkincareClassicLayout()}
            </main>
          )}

          {view === 'fashion' && (
            <main className="pt-16 max-w-7xl mx-auto px-4 pb-16 animate-fadeIn">
              <div className="flex justify-end mb-6 pt-4">
                <button
                  onClick={() => {
                    setUseNewLayout(!useNewLayout);
                    setFashionSubPage(null);
                    setSortOrder('none');
                  }}
                  className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-black transition border border-gray-200 px-4 py-2 hover:border-black"
                >
                  {useNewLayout ? 'Switch to Classic View' : 'Switch to New View'}
                </button>
              </div>

              {useNewLayout ? renderFashionNewLayout() : renderFashionClassicLayout()}
            </main>
          )}

          {view === 'wishlist' && (
            <main className="pt-16 max-w-7xl mx-auto px-4 pb-16 animate-fadeIn">
              <div className="pt-8 mb-10">
                <h1 className="text-2xl md:text-3xl font-light tracking-[0.15em] uppercase">Wishlist</h1>
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-2">{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}</p>
              </div>

              {wishlist.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-gray-400 text-sm mb-6">Your wishlist is empty.</p>
                  <button
                    onClick={() => handleNavigate('home')}
                    className="text-[10px] uppercase tracking-widest bg-[#2C2A29] text-white px-8 py-3 hover:bg-black transition"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {dbProducts.filter(p => wishlist.includes(p.id)).map(product => (
                    <ProductCard key={product.id} product={product} onAddToCart={addToCart} isWishlisted={true} onToggleWishlist={toggleWishlist} />
                  ))}
                </div>
              )}
            </main>
          )}
        </>
      )}

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <Footer setView={handleNavigate} />
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cart={cart} onUpdateQty={updateQuantity} onPurchaseComplete={handlePurchaseComplete} />
    </div>
  );
}
