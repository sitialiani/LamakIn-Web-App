import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import BottomNav from './BottomNav';
import AccessibilityWidget from './AccessibilityWidget';
import { useGlobalContext } from '../context/GlobalContext';

export default function Layout({ children, hideNavbar = false }) {
  const { userProfile } = useGlobalContext();
  const [mouseY, setMouseY] = useState(0);
  
  const a11y = userProfile?.a11y || {};

  useEffect(() => {
    if (!a11y.readingGuide) return;
    const handleMouseMove = (e) => setMouseY(e.clientY);
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [a11y.readingGuide]);

  useEffect(() => {
    if (a11y.textZoom && a11y.textZoom !== 100) {
      document.documentElement.style.fontSize = `${a11y.textZoom}%`;
    } else {
      document.documentElement.style.fontSize = '';
    }
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [a11y.textZoom]);

  const rootClasses = [
    'min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-primary/30 pb-16 md:pb-0 transition-colors',
    a11y.highContrast ? 'a11y-high-contrast' : '',
    a11y.dyslexia ? 'a11y-dyslexia' : '',
    a11y.noAnimations || a11y.stopAnimations ? 'a11y-no-animations' : '',
    a11y.highlightLinks ? 'a11y-highlight-links' : '',
    a11y.bigCursor ? 'a11y-big-cursor' : '',
    a11y.textSpacing ? 'a11y-text-spacing' : '',
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={rootClasses}
      style={{ fontSize: a11y.textZoom && a11y.textZoom !== 100 ? `${a11y.textZoom}%` : undefined }}
    >
      {!hideNavbar && <Navbar />}
      
      <main className="flex-grow w-full flex flex-col max-w-7xl mx-auto px-4 md:px-8 lg:px-12 relative">
        {children}
      </main>

      {!hideNavbar && (
        <>
          <BottomNav />
          <footer className="hidden md:block bg-white border-t border-gray-100 py-8 mt-auto">
            <div className="w-full px-6 lg:px-12 text-center text-sm text-gray-500">
              <p>© 2026 LamakIn - AI-Powered Recipe Health Assistant</p>
            </div>
          </footer>
        </>
      )}

      {/* Widget Aksesibilitas */}
      <AccessibilityWidget />

      {/* Garis Pandu Baca (Reading Guide) */}
      {a11y.readingGuide && (
        <div 
          className="fixed left-0 right-0 h-16 pointer-events-none z-40 flex flex-col justify-center"
          style={{ top: `${mouseY - 32}px`, transition: 'top 0.05s ease-out' }}
        >
          <div className="w-full h-full bg-amber-400/20 border-y-2 border-amber-500/40 pointer-events-none" />
        </div>
      )}
    </div>
  );
}
