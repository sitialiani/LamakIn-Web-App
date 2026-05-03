import React from 'react';
import { User, Activity, Scale, LogOut, HeartPulse, Flame, Settings, Edit3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-8 animate-in fade-in duration-500">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Profil Pengguna</h1>
        <button 
          onClick={handleLogout}
          className="flex items-center px-4 py-2 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Keluar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: User Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-yellow-200 to-white/0"></div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-white rounded-full p-2 shadow-md mb-4 flex items-center justify-center border border-gray-100">
                <User className="w-12 h-12 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">Budi Santoso</h2>
              <p className="text-gray-500 font-medium mt-1">budi@example.com</p>
              
              <button className="mt-6 w-full flex items-center justify-center px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl border border-gray-200 transition-colors">
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Profil
              </button>
            </div>
          </div>
          
          {/* Settings links */}
          <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm">
            <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group">
              <div className="flex items-center text-gray-700 font-bold">
                <Settings className="w-5 h-5 mr-3 text-gray-400 group-hover:text-gray-900" />
                Pengaturan Akun
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group">
              <div className="flex items-center text-gray-700 font-bold">
                <Activity className="w-5 h-5 mr-3 text-gray-400 group-hover:text-gray-900" />
                Riwayat Analisis
              </div>
            </button>
          </div>
        </div>

        {/* Right Column: Health Profile */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm h-full">
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Data Kesehatan & Preferensi</h3>
              <button className="text-sm font-bold text-primary hover:text-yellow-600 transition-colors">Edit Data</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center text-sm font-bold text-gray-500 mb-2">
                    <User className="w-4 h-4 mr-2" />
                    Usia
                  </div>
                  <p className="text-2xl font-black text-gray-900">45 <span className="text-base font-normal text-gray-500">Tahun</span></p>
                </div>
                
                <div>
                  <div className="flex items-center text-sm font-bold text-gray-500 mb-2">
                    <Scale className="w-4 h-4 mr-2" />
                    Berat Badan
                  </div>
                  <p className="text-2xl font-black text-gray-900">72 <span className="text-base font-normal text-gray-500">kg</span></p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center text-sm font-bold text-gray-500 mb-2">
                    <HeartPulse className="w-4 h-4 mr-2 text-red-400" />
                    Kondisi Khusus
                  </div>
                  <div className="inline-flex items-center px-4 py-2 bg-red-50 text-red-700 rounded-xl font-bold border border-red-100">
                    Hipertensi
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center text-sm font-bold text-gray-500 mb-2">
                    <Flame className="w-4 h-4 mr-2 text-orange-400" />
                    Preferensi Rasa
                  </div>
                  <div className="inline-flex items-center px-4 py-2 bg-orange-50 text-orange-700 rounded-xl font-bold border border-orange-100">
                    Sedang
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 p-5 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl border border-yellow-100">
              <h4 className="font-bold text-yellow-900 mb-2 flex items-center">
                <SparklesIcon />
                Fokus Analisis AI Anda
              </h4>
              <p className="text-yellow-800/80 text-sm leading-relaxed font-medium">
                Berdasarkan profil Anda, LamakIn akan selalu memprioritaskan rekomendasi resep dengan <strong>rendah natrium/garam</strong>, merekomendasikan substitusi penyedap alami, dan menjaga tingkat kepedasan di level sedang agar tekanan darah tetap stabil.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SparklesIcon() {
  return (
    <svg className="w-5 h-5 mr-2 text-yellow-600" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  );
}
