import React from 'react';
import Navbar from './Navbar';

export default function Layout({ children, hideNavbar = false }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-primary/30">
      {!hideNavbar && <Navbar />}
      <main className="flex-grow w-full flex flex-col">
        {children}
      </main>
      {!hideNavbar && (
        <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
          <div className="w-full px-6 lg:px-12 text-center text-sm text-gray-500">
            <p>© 2026 LamakIn - AI-Powered Recipe Health Assistant</p>
          </div>
        </footer>
      )}
    </div>
  );
}
