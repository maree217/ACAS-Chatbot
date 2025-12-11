import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center px-4 py-2 text-base font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ffdd00] disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-[#00703c] hover:bg-[#005a30] text-white shadow-sm rounded-md", // GOV.UK Green Button
    secondary: "bg-[#f3f2f1] hover:bg-[#e5e5e5] text-[#0b0c0c] border border-[#b1b4b6] rounded-md",
    outline: "bg-transparent border-2 border-[#1d70b8] text-[#1d70b8] hover:bg-[#1d70b8] hover:text-white rounded-md",
    ghost: "bg-transparent text-[#1d70b8] hover:underline hover:bg-blue-50 rounded-md"
  };

  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthStyle} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};