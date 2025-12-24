'use client';

import React, { useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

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
    <form
      onSubmit={handleSubmit}
      className={`flex gap-3 w-full max-w-2xl ${className}`}
    >
      <div className="flex-1 relative">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Para quién es el regalo?"
          className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-slate-700 placeholder-slate-400 bg-white shadow-sm"
        />
      </div>
      <button
        type="submit"
        className="px-8 py-4 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all duration-200 uppercase tracking-wide shadow-md hover:shadow-lg cursor-pointer"
      >
        EMPEZAR
      </button>
    </form>
  );
};

export default SearchInput;
