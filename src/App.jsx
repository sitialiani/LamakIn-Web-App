import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AnalyzeRecipe from './pages/AnalyzeRecipe';
import AnalysisResult from './pages/AnalysisResult';
import Library from './pages/Library';
import Profile from './pages/Profile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes (mocked) */}
        <Route path="/" element={<Layout><Dashboard /></Layout>} />
        <Route path="/analyze" element={<Layout><AnalyzeRecipe /></Layout>} />
        <Route path="/result" element={<Layout><AnalysisResult /></Layout>} />
        <Route path="/library" element={<Layout><Library /></Layout>} />
        <Route path="/profile" element={<Layout><Profile /></Layout>} />
        <Route path="/recipe/:id" element={<Layout><AnalysisResult /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
