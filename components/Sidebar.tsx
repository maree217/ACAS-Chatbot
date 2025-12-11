import React from 'react';
import { 
  BookOpen, 
  Phone, 
  Scale, 
  FileText, 
  AlertCircle, 
  X,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { SidebarMeta } from '../types';
import { Button } from './Button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  meta: SidebarMeta;
  onSuggestionClick: (suggestion: string) => void;
  onClearChat: () => void;
  suggestions: string[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  meta,
  onSuggestionClick,
  onClearChat,
  suggestions
}) => {
  // Determine confidence color
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-[#00703c] bg-green-50 border-green-200';
    if (score >= 50) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-[#d4351c] bg-red-50 border-red-200';
  };

  const confidenceColorClass = getConfidenceColor(meta.confidence);

  return (
    <aside
      className={`fixed inset-y-0 right-0 z-30 w-full sm:w-80 bg-[#f8f8f8] border-l border-gray-200 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      } lg:relative lg:translate-x-0 flex flex-col h-full`}
    >
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
        <h2 className="font-bold text-[#0b0c0c] text-lg">Assistant Info</h2>
        <button 
          onClick={onClose} 
          className="lg:hidden p-2 text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#ffdd00] rounded"
        >
          <X size={24} />
        </button>
      </div>

      <div className="overflow-y-auto flex-1 p-4 space-y-6">
        
        {/* Response Info Card */}
        {meta.confidence > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-[#1d70b8]" />
              Response Insights
            </h3>
            
            <div className="space-y-3">
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Confidence</span>
                <div className={`mt-1 flex items-center justify-between px-3 py-2 rounded-md border ${confidenceColorClass}`}>
                  <span className="font-medium text-sm">{meta.confidence}% Score</span>
                  <div className="h-2 w-24 bg-white/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-current opacity-80" 
                      style={{ width: `${meta.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sources</span>
                {meta.sources.length > 0 ? (
                  <ul className="mt-1 space-y-1">
                    {meta.sources.map((source, idx) => (
                      <li key={idx} className="text-xs text-[#0b0c0c] bg-gray-100 px-2 py-1 rounded border border-gray-200">
                        {source}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-gray-400 italic mt-1">No specific sources cited.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Suggested Questions */}
        <div>
          <h3 className="font-bold text-sm text-gray-900 mb-3">Try asking about</h3>
          <div className="space-y-2">
            {suggestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => onSuggestionClick(q)}
                className="w-full text-left p-3 text-sm text-[#1d70b8] bg-white border border-gray-200 rounded hover:bg-blue-50 hover:border-[#1d70b8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#ffdd00]"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-bold text-sm text-gray-900 mb-3">Quick Links</h3>
          <div className="space-y-2">
            <a href="#" className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors group">
              <div className="bg-[#e5f1fa] p-2 rounded text-[#1d70b8] group-hover:bg-[#1d70b8] group-hover:text-white transition-colors">
                <Phone size={18} />
              </div>
              <span className="text-sm font-medium text-[#0b0c0c]">ACAS Helpline</span>
              <ExternalLink size={14} className="ml-auto text-gray-400" />
            </a>
            <a href="#" className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors group">
              <div className="bg-[#e5f1fa] p-2 rounded text-[#1d70b8] group-hover:bg-[#1d70b8] group-hover:text-white transition-colors">
                <Scale size={18} />
              </div>
              <span className="text-sm font-medium text-[#0b0c0c]">Early Conciliation</span>
              <ExternalLink size={14} className="ml-auto text-gray-400" />
            </a>
             <a href="#" className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors group">
              <div className="bg-[#e5f1fa] p-2 rounded text-[#1d70b8] group-hover:bg-[#1d70b8] group-hover:text-white transition-colors">
                <FileText size={18} />
              </div>
              <span className="text-sm font-medium text-[#0b0c0c]">Employment Rights Bill</span>
              <ExternalLink size={14} className="ml-auto text-gray-400" />
            </a>
          </div>
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="p-4 border-t border-gray-200 bg-white space-y-4">
        <Button 
          variant="secondary" 
          fullWidth 
          onClick={onClearChat}
          className="flex items-center gap-2"
        >
          <Trash2 size={16} />
          Clear Conversation
        </Button>
        
        <div className="bg-yellow-50 border border-[#ffdd00] p-3 rounded text-xs text-[#0b0c0c] flex gap-2">
          <AlertCircle size={32} className="text-amber-600 flex-shrink-0" />
          <p>
            Information provided is for guidance only and is not legal advice. 
            For official advice, contact ACAS directly.
          </p>
        </div>
      </div>
    </aside>
  );
};