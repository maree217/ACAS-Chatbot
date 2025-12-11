import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#f3f2f1] border-t border-gray-200 py-4 px-6">
      <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center text-sm text-gray-600 gap-2">
        <div className="flex items-center gap-2">
           <span className="font-bold text-[#0b0c0c]">OGL</span>
           <span>All content is available under the Open Government Licence v3.0</span>
        </div>
        <div>
          <span className="bg-[#0b0c0c] text-white px-2 py-0.5 rounded text-xs font-bold mr-2">PROTOTYPE</span>
          <span>Not an official ACAS service</span>
        </div>
      </div>
    </footer>
  );
};