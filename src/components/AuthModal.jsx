import React, { useState } from 'react';
import { supabase } from '../data/supabaseClient';
import { X } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Check your email for a confirmation link!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const { data: emailExists, error: rpcError } = await supabase.rpc('check_email_exists', { check_email: email });

      if (!rpcError && emailExists === false) {
        setErrorMsg('No account with this email address');
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setSuccessMsg('Password reset link sent. Check your email.');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIsSignUp(false);
    setIsResetting(false);
    setErrorMsg('');
    setSuccessMsg('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white max-w-sm w-full border border-gray-100 p-8 relative rounded-sm shadow-xl">
        <button onClick={() => { resetForm(); onClose(); }} className="absolute top-4 right-4 text-gray-400 hover:text-black">
          <X size={16} />
        </button>
        
        <h2 className="text-xl font-light tracking-widest text-center uppercase mb-6">
          {isResetting ? 'Reset Password' : isSignUp ? 'Create Account' : 'Sign In'}
        </h2>

        {errorMsg && <p className="text-xs text-red-600 bg-red-50 p-2 text-center mb-4 uppercase tracking-wider">{errorMsg}</p>}
        {successMsg && <p className="text-xs text-green-700 bg-green-50 p-2 text-center mb-4 uppercase tracking-wider">{successMsg}</p>}

        {isResetting ? (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <p className="text-[10px] text-gray-400 text-center uppercase tracking-wider">
              Enter your email and we'll send you a reset link.
            </p>
            <input 
              type="email" placeholder="EMAIL" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 text-xs tracking-wider p-3 bg-gray-50 focus:outline-none focus:border-black"
            />
            <button type="submit" disabled={loading} className="w-full bg-[#2C2A29] text-white text-xs uppercase tracking-widest py-3 hover:bg-black font-medium">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAuth} className="space-y-4">
            <input 
              type="email" placeholder="EMAIL" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 text-xs tracking-wider p-3 bg-gray-50 focus:outline-none focus:border-black"
            />
            <input 
              type="password" placeholder="PASSWORD" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 text-xs tracking-wider p-3 bg-gray-50 focus:outline-none focus:border-black"
            />
            {!isSignUp && (
              <div className="text-right">
                <button type="button" onClick={() => { setErrorMsg(''); setSuccessMsg(''); setIsResetting(true); }} className="text-[10px] tracking-widest text-gray-400 hover:text-black uppercase underline">
                  Forgot Password?
                </button>
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full bg-[#2C2A29] text-white text-xs uppercase tracking-widest py-3 hover:bg-black font-medium">
              {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Log In'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <button onClick={() => { setIsResetting(false); setIsSignUp(!isSignUp); setErrorMsg(''); setSuccessMsg(''); }} className="text-[10px] tracking-widest text-gray-400 hover:text-black uppercase underline">
            {isResetting ? '← Back to Sign In' : isSignUp ? 'Already have an account? Sign In' : 'New here? Create an account'}
          </button>
        </div>
      </div>
    </div>
  );
}