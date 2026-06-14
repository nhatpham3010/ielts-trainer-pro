// src/features/vocabulary/components/VocabularySearch.tsx
import React from 'react';
import { Search, RotateCcw, Filter, Tag, Award } from 'lucide-react';
import { useVocabularyStore } from '../../../store/useVocabularyStore';

interface VocabularySearchProps {
  categories: string[];
  bands: number[];
}

const safeText = (val: any): string => {
  if (val === undefined || val === null) return '';
  if (val instanceof RegExp) return val.source;
  if (typeof val === 'object') {
    return val.message || JSON.stringify(val);
  }
  return String(val);
};

export const VocabularySearch: React.FC<VocabularySearchProps> = ({ categories, bands }) => {
  const {
    searchQuery,
    selectedCategory,
    selectedBand,
    setSearchQuery,
    setSelectedCategory,
    setSelectedBand
  } = useVocabularyStore();

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedBand(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Filter className="h-4 w-4 text-primary" />
          <span>Search & Filters</span>
        </h3>
        <button
          onClick={handleReset}
          className="text-xs font-semibold text-primary dark:text-blue-400 hover:text-primary-hover flex items-center space-x-1 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset Filters</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {/* Keyword Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-900 dark:text-white" />
          </span>
          <input
            type="text"
            placeholder="Search word or meaning..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-blue-500 focus:outline-none text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 font-medium"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Tag className="h-4 w-4 text-slate-900 dark:text-white" />
          </span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none text-slate-900 dark:text-white font-medium"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={safeText(cat)} value={safeText(cat)}>
                {safeText(cat)}
              </option>
            ))}
          </select>
        </div>

        {/* Band Level Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Award className="h-4 w-4 text-slate-900 dark:text-white" />
          </span>
          <select
            value={selectedBand === null ? 'ALL' : selectedBand.toString()}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedBand(val === 'ALL' ? null : parseFloat(val));
            }}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none text-slate-900 dark:text-white font-medium"
          >
            <option value="ALL">All IELTS Bands</option>
            {bands.map((band) => {
              const bStr = safeText(band);
              const bNum = typeof band === 'number' ? band : parseFloat(bStr) || 0;
              return (
                <option key={bStr} value={bStr}>
                  IELTS Band {bNum.toFixed(1)}
                </option>
              );
            })}
          </select>
        </div>
      </div>
    </div>
  );
};
