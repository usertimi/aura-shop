import React, { useState } from 'react';
import { supabase } from '../data/supabaseClient'; // Ensure this path correctly references your client file

export default function Footer({ setView }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const { error } = await supabase
        .from('newsletter')
        .insert([{ email: email.trim().toLowerCase() }]);

      if (error) {
        // Handle unique constraint error if user is already subscribed
        if (error.code === '23505') {
          setStatus({ type: 'info', message: 'You are already on our list!' });
        } else {
          throw error;
        }
      } else {
        setStatus({ type: 'success', message: 'Thank you for subscribing to USER updates.' });
        setEmail('');
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Something went wrong. Please try again.' });
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#2C2A29] text-[#EAE6DF] py-16 px-4 border-t border-gray-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-10 text-xs tracking-wider">
        
        {/* Brand Curation Message */}
        <div className="space-y-4">
          <h4 className="text-white text-sm font-medium tracking-[0.2em] uppercase">USER</h4>
          <p className="text-gray-400 leading-relaxed">Consciously curated skincare systems and luxury pieces created for intentional lifestyles.</p>
        </div>

        {/* Categories Directory Links */}
        <div>
          <h5 className="text-white font-medium uppercase mb-4 tracking-widest">Collections</h5>
          <ul className="space-y-2 text-gray-400">
            <li><button onClick={() => setView('skincare')} className="hover:text-white transition">Skincare Store</button></li>
            <li><button onClick={() => setView('fashion')} className="hover:text-white transition">Apparel Atelier</button></li>
          </ul>
        </div>

        {/* Customer Care Protocols */}
        <div>
          <h5 className="text-white font-medium uppercase mb-4 tracking-widest">Customer Support</h5>
          <ul className="space-y-2 text-gray-400">
            <li><a href="#" className="hover:text-white transition">Shipping & Customs</a></li>
            <li><a href="#" className="hover:text-white transition">Returns Protocol</a></li>
            <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
          </ul>
        </div>

        {/* Wired Interactive Newsletter Form Container */}
        <div className="space-y-4">
          <h5 className="text-white font-medium uppercase tracking-widest">Newsletter</h5>
          <p className="text-gray-400">Subscribe for clean collection arrivals.</p>
          
          <form onSubmit={handleSubscribe} className="flex border-b border-gray-600 pb-1">
            <input 
              type="email" 
              placeholder="YOUR EMAIL" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="bg-transparent text-white placeholder-gray-500 focus:outline-none w-full lowercase text-[10px]" 
            />
            <button 
              type="submit"
              disabled={loading}
              className="text-[10px] text-white hover:text-amber-400 font-bold tracking-widest uppercase ml-2 transition disabled:opacity-50"
            >
              {loading ? '...' : 'JOIN'}
            </button>
          </form>

          {/* Dynamic Event Messaging Status Feed */}
          {status.message && (
            <p className={`text-[10px] uppercase tracking-wider font-medium ${
              status.type === 'success' ? 'text-green-400' : status.type === 'info' ? 'text-blue-400' : 'text-red-400'
            }`}>
              {status.message}
            </p>
          )}
        </div>

        {/* Brand Social Ecosystem Outlets */}
        <div>
          <h5 className="text-white font-medium uppercase mb-4 tracking-widest">Social Media</h5>
          <ul className="space-y-2 text-gray-400">
            <li><a href="https://instagram.com/user_.dara" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Instagram</a></li>
            <li><a href="https://tiktok.com/@user_.dara" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">TikTok</a></li>
            <li><a href="https://wa.me/2348128895248" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">WhatsApp</a></li>
          </ul>
        </div>

      </div>
    </footer>
  );
}