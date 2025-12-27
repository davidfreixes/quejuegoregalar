'use client';

import React, { useState } from 'react';
import { SparklesIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

interface SearchInputProps {
  onSearch?: (query: string) => void;
  onStart?: () => void;
  className?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({
  onSearch,
  onStart,
  className = '',
}) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && onSearch) {
      onSearch(query.trim());
    } else if (onStart) {
      onStart();
    }
  };

  return (
    <div className={`w-full max-w-2xl ${className}`}>
      <form onSubmit={handleSubmit} className="flex gap-2 w-full">
        <div className="flex-1 relative">
          <SparklesIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-orange-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej: Para mi sobrino de 8 años..."
            className="w-full pl-10 pr-3 py-3 rounded-lg border-2 border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-700 placeholder-slate-400 bg-white shadow-sm hover:border-slate-300 transition-colors text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-3 py-3 md:px-5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap text-sm"
        >
          <span className="hidden md:inline">Empezar</span>
          <ArrowRightIcon className="w-4 h-4 md:w-4 md:h-4" />
        </button>
      </form>
    </div>
  );
};

export default SearchInput;
