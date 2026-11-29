import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }: ModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalElement = (
    <div 
      id="modal-overlay"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6"
    >
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div 
        id="modal-content"
        className={`relative w-full ${maxWidth} bg-[var(--m3-surface)] border border-[var(--mud)]/10 rounded-3xl shadow-2xl p-6 md:p-8 overflow-hidden transform transition-all duration-300 scale-100 z-10 animate-[fadeIn_0.2s_ease-out] my-auto`}
      >
        {/* Subtle diagonal line decoration inside the modal head */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--grass)] to-[var(--mud)]" />
        
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-2xl font-bold tracking-wider text-[var(--jersey)] font-bebas m-0">{title}</h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[var(--m3-surface-variant)] text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="text-sm text-[var(--text)] font-sans">
          {children}
        </div>
      </div>
    </div>
  );

  return createPortal(modalElement, document.body);
}

