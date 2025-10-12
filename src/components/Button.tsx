'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children, 
  ...props 
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    primary: 'text-white hover:opacity-90',
    secondary: 'hover:opacity-90',
    outline: 'border bg-transparent hover:opacity-90',
    ghost: 'hover:opacity-90',
  };
  
  const sizes = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 py-2',
    lg: 'h-12 px-6 text-lg',
  };
  
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: 'var(--primary)', color: 'white' };
      case 'secondary':
        return { backgroundColor: 'var(--surface)', color: 'var(--text-primary)' };
      case 'outline':
        return { 
          backgroundColor: 'transparent', 
          color: 'var(--text-primary)',
          borderColor: 'var(--border)'
        };
      case 'ghost':
        return { 
          backgroundColor: 'transparent', 
          color: 'var(--text-primary)'
        };
      default:
        return { backgroundColor: 'var(--primary)', color: 'white' };
    }
  };
  
  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      style={getVariantStyles()}
      {...props}
    >
      {children}
    </button>
  );
}
