import React, { useState, useMemo } from 'react';
import { Case } from '../types';
import { ChevronDownIcon } from './icons';

interface CaseListProps {
  cases: Case[];
  onSelectCase: (caseItem: Case) => void;
  selectedCaseId: string | null;
}

// List of emojis to be used for case items
const EMOJIS = [
  '🎨', '✨', '📸', '🚀', '💡', '🤖', '🖌️', '🖼️', '🌟', '🎭', '🎬', '🏞️',
  '🏛️', '✏️', '👗', '🍔', '🧪', '👾', '🧩', '🗺️', '🏰', '🗿', '🧥', '🖍️'
];

// A simple hashing function to get a stable pseudo-random index for an emoji
const hashCode = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

const getEmojiForCase = (caseId: string) => {
  const index = hashCode(caseId) % EMOJIS.length;
  return EMOJIS[index];
};

const CaseList: React.FC<CaseListProps> = ({ cases, onSelectCase, selectedCaseId }) => {
  const categorizedCases = useMemo(() => {
    return cases.reduce<Record<string, Case[]>>((acc, currentCase) => {
      const categoryKey = `${currentCase.category_ko} / ${currentCase.category_en}`;
      if (!acc[categoryKey]) {
        acc[categoryKey] = [];
      }
      acc[categoryKey].push(currentCase);
      return acc;
    }, {});
  }, [cases]);

  const [openCategories, setOpenCategories] = useState<{ [key: string]: boolean }>(() =>
    Object.keys(categorizedCases).reduce(
      (acc, category) => ({ ...acc, [category]: true }),
      {}
    )
  );

  const toggleCategory = (category: string) => {
    setOpenCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  return (
    <div className="bg-gray-800/50 text-white w-full h-full p-4 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4 text-gray-200 px-2">케이스 목록 / Case List</h2>
      <div className="space-y-2">
        {Object.entries(categorizedCases).map(([category, caseItems]) => (
          <div key={category}>
            <button
              onClick={() => toggleCategory(category)}
              className="w-full text-left flex justify-between items-center p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <span className="font-semibold text-gray-200">{category}</span>
              <ChevronDownIcon
                className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${
                  openCategories[category] ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openCategories[category] && (
              <ul className="mt-2 space-y-1 pl-2 border-l-2 border-gray-700">
                {caseItems.map((caseItem) => (
                  <li key={caseItem.id}>
                    <button
                      onClick={() => onSelectCase(caseItem)}
                      className={`w-full text-left p-2.5 rounded-md transition-colors text-sm flex items-center ${
                        selectedCaseId === caseItem.id
                          ? 'bg-indigo-600 text-white font-semibold'
                          : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                      }`}
                    >
                      <span className="text-xs mr-2">{getEmojiForCase(caseItem.id)}</span>
                      <div>
                        {caseItem.name_ko}
                        <br />
                        <span className="text-xs opacity-70">{caseItem.name_en}</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CaseList;