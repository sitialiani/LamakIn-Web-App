import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, FileText, Upload, Sparkles, ArrowRight } from 'lucide-react';

export default function AnalyzeRecipe() {
  const navigate = useNavigate();
  const [inputType, setInputType] = useState('text');
  const [recipeText, setRecipeText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = (e) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      navigate('/result');
    }, 3000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-12 animate-in fade-in duration-500">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Analisis Resep Baru</h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto font-light leading-relaxed">
          Tempel teks resep atau unggah foto catatan resep Anda. AI kami akan membedah nutrisinya dan menyulapnya jadi lebih sehat.
        </p>
      </div>

      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 p-8 md:p-12 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        
        <div className="relative z-10">
          {/* Custom Toggle */}
          <div className="flex p-1.5 space-x-2 bg-gray-50 rounded-2xl mb-8 max-w-md mx-auto border border-gray-100">
            <button
              type="button"
              className={`flex-1 flex items-center justify-center py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                inputType === 'text' 
                ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50 scale-100' 
                : 'text-gray-400 hover:text-gray-600 scale-95 hover:scale-100'
              }`}
              onClick={() => setInputType('text')}
            >
              <FileText className="w-4 h-4 mr-2" />
              Teks Manual
            </button>
            <button
              type="button"
              className={`flex-1 flex items-center justify-center py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                inputType === 'photo' 
                ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50 scale-100' 
                : 'text-gray-400 hover:text-gray-600 scale-95 hover:scale-100'
              }`}
              onClick={() => setInputType('photo')}
            >
              <Camera className="w-4 h-4 mr-2" />
              Unggah Foto
            </button>
          </div>

          <form onSubmit={handleAnalyze} className="max-w-2xl mx-auto">
            <div className="transition-all duration-500">
              {inputType === 'text' ? (
                <div className="mb-8 animate-in slide-in-from-bottom-4 fade-in">
                  <textarea
                    rows={8}
                    className="w-full rounded-2xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary shadow-sm p-6 text-lg outline-none transition-all resize-none placeholder:text-gray-400"
                    placeholder="Tuliskan bahan dan cara membuat di sini...&#10;&#10;Contoh:&#10;500g daging ayam&#10;2 sdt garam&#10;200ml santan kental"
                    value={recipeText}
                    onChange={(e) => setRecipeText(e.target.value)}
                    required
                  />
                </div>
              ) : (
                <div className="mb-8 animate-in slide-in-from-bottom-4 fade-in">
                  <div className="group relative flex justify-center px-6 py-16 border-2 border-dashed border-gray-200 rounded-[2rem] hover:border-primary hover:bg-yellow-50/50 transition-all cursor-pointer overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-50/50 group-hover:to-yellow-50/50 transition-colors"></div>
                    <div className="space-y-4 text-center relative z-10">
                      <div className="mx-auto w-20 h-20 bg-white shadow-sm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Upload className="h-8 w-8 text-gray-400 group-hover:text-primary transition-colors" />
                      </div>
                      <div>
                        <span className="font-bold text-gray-900 text-lg group-hover:text-yellow-600 transition-colors">
                          Pilih foto atau seret ke sini
                        </span>
                        <p className="text-sm text-gray-400 mt-1 font-medium">Mendukung JPG, PNG, WEBP hingga 10MB</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || (inputType === 'text' && !recipeText.trim())}
              className={`group relative w-full flex items-center justify-center py-4 px-8 rounded-2xl text-lg font-black transition-all duration-300 overflow-hidden ${
                isAnalyzing 
                ? 'bg-yellow-200 text-yellow-600 cursor-not-allowed' 
                : 'bg-primary text-yellow-950 hover:bg-yellow-400 hover:-translate-y-1 hover:shadow-[0_10px_20px_rgba(255,213,79,0.3)]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Sparkles className="animate-spin w-6 h-6 mr-3 text-yellow-600" />
                  <span>Sedang meracik keajaiban AI...</span>
                </>
              ) : (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                  <Sparkles className="w-6 h-6 mr-3 text-yellow-800" />
                  <span>Mulai Analisis Cerdas</span>
                  <ArrowRight className="w-5 h-5 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-yellow-900" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
