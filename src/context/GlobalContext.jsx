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
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user?.user_metadata) {
        setUserProfile(session.user.user_metadata);
      }
      setIsLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user?.user_metadata) {
        setUserProfile(session.user.user_metadata);
      } else {
        setUserProfile(null);
      }
      setIsLoadingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const saveProfile = async (newProfile) => {
    setUserProfile(newProfile);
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
