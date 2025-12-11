import React from 'react';
import { Menu } from 'lucide-react';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  return (
    <header className="bg-[#003078] text-white shadow-md relative z-20">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuToggle}
            className="lg:hidden p-2 hover:bg-[#1d70b8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#ffdd00]"
            aria-label="Toggle menu"
          >
            <Menu size={24} />
          </button>
          
          <div className="flex items-center gap-3">
            {/* Logo Placeholder - simplified CSS shape for ACAS feel */}
            <div className="w-10 h-10 bg-white flex items-center justify-center font-bold text-[#003078] text-xl tracking-tighter">
              acas
            </div>
            
            <div className="flex flex-col">
              <h1 className="font-bold text-lg leading-tight">
                Employment Rights Assistant
              </h1>
              <div className="flex items-center gap-2">
                 <span className="text-xs text-gray-200">Advisory, Conciliation and Arbitration Service</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden sm:block">
           <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#1d70b8] text-white border border-[#ffdd00]">
            AI Prototype
          </span>
        </div>
      </div>
      
      {/* Coloured strip at bottom of header typical of UK Gov sites */}
      <div className="h-2 bg-[#1d70b8] w-full"></div>
    </header>
  );
};