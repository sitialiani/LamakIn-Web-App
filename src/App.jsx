import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AnalyzeRecipe from './pages/AnalyzeRecipe';
import AnalysisResult from './pages/AnalysisResult';
import Library from './pages/Library';
import Profile from './pages/Profile';
import SetupProfile from './pages/SetupProfile';
import Fridge from './pages/Fridge';
import Auth from './pages/Auth';
import { GlobalProvider, useGlobalContext } from './context/GlobalContext';

// Router Guard Komponen
const PrivateRoute = ({ children }) => {
  const { session, isLoadingAuth } = useGlobalContext();
  
  if (isLoadingAuth) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div></div>;
  }
  
  return session ? children : <Navigate to="/auth" />;
};

function App() {
  return (
    <GlobalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/setup-profile" element={<PrivateRoute><SetupProfile /></PrivateRoute>} />
          
          {/* Protected Routes */}
          <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          <Route path="/analyze" element={<PrivateRoute><Layout><AnalyzeRecipe /></Layout></PrivateRoute>} />
          <Route path="/fridge" element={<PrivateRoute><Layout><Fridge /></Layout></PrivateRoute>} />
          <Route path="/result" element={<PrivateRoute><Layout><AnalysisResult /></Layout></PrivateRoute>} />
          <Route path="/library" element={<PrivateRoute><Layout><Library /></Layout></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Layout><Profile /></Layout></PrivateRoute>} />
          <Route path="/recipe/:id" element={<PrivateRoute><Layout><AnalysisResult /></Layout></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </GlobalProvider>
  );
}

export default App;
