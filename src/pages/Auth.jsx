import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { HeartPulse, Loader2, Mail, Lock, User, AlertCircle, Activity, Scale, Globe } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { t, currentLang, setLanguage } = useTranslation();

  const handleLangToggle = () => {
    setLanguage(currentLang === 'id' ? 'en' : 'id');
    window.location.reload();
  };

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              isProfileSetup: false
            }
          }
        });
        if (error) throw error;
        navigate('/setup-profile');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message === "Invalid login credentials" ? t('auth_err_invalid') : error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 animate-fade-in relative">
      <button 
        onClick={handleLangToggle}
        className="absolute top-4 right-4 bg-white/80 backdrop-blur-md px-3 py-2 rounded-xl flex items-center gap-2 text-sm font-bold text-yellow-900 border border-yellow-200 shadow-sm hover:bg-yellow-50 transition-colors z-20"
      >
        <Globe className="w-4 h-4" />
        {currentLang === 'id' ? 'EN' : 'ID'}
      </button>
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400 opacity-20 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-orange-400 opacity-10 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2"></div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <HeartPulse className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">{isLogin ? t('auth_welcome') : t('auth_create')}</h2>
          <p className="text-gray-500 font-medium text-center mt-2">
            {isLogin ? t('auth_desc_login') : t('auth_desc_register')}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl flex items-center text-sm font-bold mb-6">
            <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="space-y-4 animate-fade-in">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-gray-400" />
                </div>
                <input 
                  type="text" required value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all font-medium text-gray-900"
                  placeholder={t('auth_placeholder_name')} 
                />
              </div>
              <div className="h-px bg-gray-100 my-4"></div>
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="w-5 h-5 text-gray-400" />
            </div>
            <input 
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-900"
              placeholder={t('auth_placeholder_email')} 
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="w-5 h-5 text-gray-400" />
            </div>
            <input 
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-900"
              placeholder={t('auth_placeholder_pwd')} 
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-orange-500 text-yellow-950 font-black rounded-xl shadow-[0_8px_20px_rgb(250,204,21,0.3)] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center mt-6"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin text-yellow-900" /> : (isLogin ? t('auth_btn_login') : t('auth_btn_register'))}
          </button>
        </form>

        <p className="text-center mt-8 text-gray-500 font-medium">
          {isLogin ? t('auth_ask_register') : t('auth_ask_login')}{" "}
          <button 
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-yellow-600 font-bold hover:underline"
          >
            {isLogin ? t('auth_link_register') : t('auth_link_login')}
          </button>
        </p>
      </div>
    </div>
  );
}
