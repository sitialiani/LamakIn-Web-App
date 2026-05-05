import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, HeartPulse, User, ArrowRight, ArrowLeft, Flame, Scale } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    weight: '',
    condition: 'none',
    preference: 'sedang'
  });

  const handleNext = (e) => {
    e.preventDefault();
    if (step < 3) setStep(step + 1);
    else navigate('/');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white">
      {/* Left Panel: Graphic / Brand */}
      <div className="md:w-5/12 bg-primary relative overflow-hidden flex flex-col justify-center p-12 lg:p-20">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 to-yellow-500 opacity-90"></div>
        
        {/* Abstract decorative circles */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-yellow-600/20 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="bg-white/90 w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl mb-8">
            <Activity className="h-8 w-8 text-yellow-600" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-yellow-950 tracking-tight leading-tight mb-6">
            Eat Well, <br/> Stay Healthy.
          </h1>
          <p className="text-lg text-yellow-800 font-medium max-w-sm">
            LamakIn AI is ready to help you adjust your favorite recipes to be safer and suitable for your health profile.
          </p>
        </div>
      </div>

      {/* Right Panel: Onboarding Wizard */}
      <div className="md:w-7/12 flex items-center justify-center p-8 lg:p-20 relative">
        <div className="w-full max-w-md">
          {/* Progress Indicators */}
          <div className="flex space-x-2 mb-12">
            {[1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                  step >= i ? 'bg-primary' : 'bg-gray-100'
                }`}
              />
            ))}
          </div>

          <form onSubmit={handleNext}>
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">What is your name?</h2>
                <p className="text-gray-500 mb-8">Let's get to know each other before we start analyzing recipes.</p>
                
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-6 w-6 text-gray-400 group-focus-within:text-yellow-600 transition-colors" />
                  </div>
                  <input
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full pl-12 py-4 text-lg bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary rounded-2xl transition-all outline-none"
                    placeholder="Example: Budi Santoso"
                    autoFocus
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Physical Data</h2>
                <p className="text-gray-500 mb-8">This information helps our AI calculate nutritional estimates accurately.</p>
                
                <div className="space-y-5">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Scale className="h-6 w-6 text-gray-400 group-focus-within:text-yellow-600 transition-colors" />
                    </div>
                    <input
                      type="number"
                      name="age"
                      required
                      value={formData.age}
                      onChange={handleChange}
                      className="block w-full pl-12 pr-16 py-4 text-lg bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary rounded-2xl transition-all outline-none"
                      placeholder="Your Age"
                      autoFocus
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <span className="text-gray-400 font-medium">Years</span>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Activity className="h-6 w-6 text-gray-400 group-focus-within:text-yellow-600 transition-colors" />
                    </div>
                    <input
                      type="number"
                      name="weight"
                      required
                      value={formData.weight}
                      onChange={handleChange}
                      className="block w-full pl-12 pr-16 py-4 text-lg bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary rounded-2xl transition-all outline-none"
                      placeholder="Weight"
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <span className="text-gray-400 font-medium">Kg</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Conditions & Preferences</h2>
                <p className="text-gray-500 mb-8">Customize recipe modifications according to your taste and health needs.</p>
                
                <div className="space-y-6">
                  <div>
                    <label className="flex items-center text-sm font-bold text-gray-700 mb-3">
                      <HeartPulse className="w-5 h-5 mr-2 text-red-500" />
                      Special Health Conditions
                    </label>
                    <select
                      name="condition"
                      value={formData.condition}
                      onChange={handleChange}
                      className="block w-full px-4 py-4 text-base bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary rounded-2xl transition-all outline-none cursor-pointer appearance-none"
                    >
                      <option value="none">None / Healthy</option>
                      <option value="hipertensi">Hypertension (High Blood Pressure)</option>
                      <option value="diabetes">Diabetes</option>
                      <option value="kolesterol">High Cholesterol</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center text-sm font-bold text-gray-700 mb-3">
                      <Flame className="w-5 h-5 mr-2 text-orange-500" />
                      Spiciness Level
                    </label>
                    <div className="flex gap-3">
                      {['tidak_pedas', 'sedang', 'pedas'].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setFormData({...formData, preference: level})}
                          className={`flex-1 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                            formData.preference === level 
                            ? 'border-primary bg-yellow-50 text-yellow-800' 
                            : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                          }`}
                        >
                          {level === 'tidak_pedas' ? 'Not Spicy' : level === 'sedang' ? 'Medium' : 'Spicy🔥'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-12 flex items-center justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex items-center justify-center p-4 rounded-2xl text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
              ) : <div></div>}
              
              <button
                type="submit"
                className="flex items-center justify-center px-8 py-4 rounded-2xl bg-gray-900 text-white font-bold hover:bg-black hover:shadow-lg hover:-translate-y-1 transition-all"
              >
                {step === 3 ? 'Start Exploring' : 'Continue'}
                {step < 3 && <ArrowRight className="w-5 h-5 ml-2" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
