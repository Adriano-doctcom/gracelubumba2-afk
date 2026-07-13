import React, { useState, useEffect, useRef } from 'react';
import { School } from '../types';
import { Search, ChevronDown, Check, X } from 'lucide-react';

interface SearchableSchoolSelectProps {
  schools: School[];
  selectedSchoolId: string;
  onSelectSchool: (schoolId: string) => void;
  required?: boolean;
}

export default function SearchableSchoolSelect({
  schools,
  selectedSchoolId,
  onSelectSchool,
  required = false
}: SearchableSchoolSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Find the currently selected school
  const selectedSchool = schools.find(s => s.id === selectedSchoolId);

  // Filter schools based on search query
  const filteredSchools = schools.filter(school => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      school.name.toLowerCase().includes(query) ||
      school.abbreviation.toLowerCase().includes(query) ||
      school.id.toLowerCase().includes(query)
    );
  });

  // Handle clicking outside to close the dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative w-full" ref={containerRef} id="searchable-school-select-container">
      {/* Hidden input to hold value for non-native state reference */}
      <input
        type="hidden"
        value={selectedSchoolId}
      />

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          // Focus the search input shortly after opening
          if (!isOpen) {
            setSearchQuery('');
          }
        }}
        className={`w-full bg-gray-50 border p-2.5 text-xs rounded-lg flex items-center justify-between text-left transition duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium ${
          isOpen ? 'border-blue-500 bg-white ring-1 ring-blue-500' : 'border-gray-200 hover:border-gray-300'
        } ${selectedSchool ? 'text-gray-900' : 'text-gray-400'}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">
          {selectedSchool 
            ? `${selectedSchool.name} (${selectedSchool.abbreviation})` 
            : "Sélectionnez l'établissement scolaire..."
          }
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-blue-500' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1.5 bg-white border border-gray-150 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-1.5 duration-150">
          {/* Search Box */}
          <div className="p-2 border-b border-gray-100 bg-slate-50 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-gray-400 shrink-0 ml-1.5" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Saisir le nom ou sigle de l'école..."
              className="w-full bg-transparent border-0 p-1 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
              onClick={(e) => e.stopPropagation()}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchQuery('');
                }}
                className="p-1 hover:bg-gray-200 rounded-full text-gray-400 hover:text-gray-600 transition shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* School Options List */}
          <ul className="max-h-56 overflow-y-auto divide-y divide-gray-50 text-xs py-1" role="listbox">
            {filteredSchools.length === 0 ? (
              <li className="p-4 text-center text-gray-450 font-medium font-mono text-[11px]">
                🔍 Aucun établissement trouvé pour "{searchQuery}"
              </li>
            ) : (
              filteredSchools.map((school) => {
                const isSelected = school.id === selectedSchoolId;
                return (
                  <li
                    key={school.id}
                    onClick={() => {
                      onSelectSchool(school.id);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={`px-3 py-2.5 flex items-center justify-between cursor-pointer transition-colors duration-100 ${
                      isSelected 
                        ? 'bg-blue-50 text-blue-800 font-semibold' 
                        : 'hover:bg-slate-50 text-gray-700'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="min-w-0 pr-2">
                      <div className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                        {school.name}
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                        Sigle: {school.abbreviation} • Réf: {school.id}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
