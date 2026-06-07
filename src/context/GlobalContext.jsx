import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const GlobalContext = createContext();

export const useGlobalContext = () => useContext(GlobalContext);

export const GlobalProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  
  // Menyimpan hasil analisis sementara
  const [currentAnalysis, setCurrentAnalysis] = useState(null);

  useEffect(() => {
    const processProfile = (metadata) => {
      if (!metadata) return null;
      let age = metadata.age;
      if (metadata.dob) {
        const today = new Date();
        const birthDate = new Date(metadata.dob);
        age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
      }
      return { ...metadata, age };
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user?.user_metadata) {
        setUserProfile(processProfile(session.user.user_metadata));
      }
      setIsLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user?.user_metadata) {
        setUserProfile(processProfile(session.user.user_metadata));
      } else {
        setUserProfile(null);
      }
      setIsLoadingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const saveProfile = async (newProfile) => {
    let age = newProfile.age;
    if (newProfile.dob) {
      const today = new Date();
      const birthDate = new Date(newProfile.dob);
      age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
    }
    const processedProfile = { ...newProfile, age };
    setUserProfile(processedProfile);
    if (session?.user) {
      await supabase.auth.updateUser({ data: newProfile });
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <GlobalContext.Provider value={{ 
      userProfile, session, isLoadingAuth, saveProfile, logout, 
      currentAnalysis, setCurrentAnalysis 
    }}>
      {children}
    </GlobalContext.Provider>
  );
};
