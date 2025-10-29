import React from 'react';
import { ImagePlaceholderIcon, SparklesIcon, DownloadIcon, ZoomInIcon } from './icons';

interface ResultPanelProps {
  resultImage: string | null;
  resultText: string | null;
  isLoading: boolean;
  error: string | null;
  onImageClick: (imageUrl: string) => void;
}

const ResultPanel: React.FC<ResultPanelProps> = ({ resultImage, resultText, isLoading, error, onImageClick }) => {
  return (
    <div className="bg-gray-900/50 w-full h-full p-6 flex flex-col">
      <h3 className="text-xl font-bold text-gray-200 mb-4 self-start">결과물 / Result</h3>
      <div className="w-full flex-grow bg-gray-800/50 rounded-lg flex items-center justify-center relative overflow-hidden group border border-gray-700/50">
        {isLoading && (
          <div className="absolute inset-0 bg-gray-900 bg-opacity-70 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
            <svg className="animate-spin h-10 w-10 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-white mt-4 font-semibold">이미지를 생성하고 있습니다...</p>
            <p className="text-gray-400 text-sm">This may take a moment.</p>
          </div>
        )}
        {error && (
          <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg">
            <h4 className="font-bold text-lg mb-2">Error</h4>
            <p className="text-sm">{error}</p>
          </div>
        )}
        {!isLoading && !error && resultImage && (
          <>
            <img src={resultImage} alt="Generated result" className="max-h-full max-w-full object-contain cursor-pointer" onClick={() => onImageClick(resultImage)} />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-opacity duration-300 flex items-center justify-center gap-4">
              <button 
                onClick={() => onImageClick(resultImage)}
                className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:scale-100 scale-90 duration-300 p-3 bg-black/50 rounded-full text-white hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <ZoomInIcon className="w-7 h-7" />
              </button>
              <a 
                href={resultImage} 
                download={`nano-banana-result-${Date.now()}.png`}
                className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:scale-100 scale-90 delay-75 duration-300 p-3 bg-black/50 rounded-full text-white hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
                title="Download Image"
                aria-label="Download Image"
              >
                <DownloadIcon className="w-7 h-7" />
              </a>
            </div>
          </>
        )}
        {!isLoading && !error && !resultImage && (
          <div className="text-center text-gray-600">
            <ImagePlaceholderIcon className="w-24 h-24 mx-auto" />
            <p className="mt-2 font-medium">결과 이미지가 여기에 표시됩니다.</p>
             <p className="text-sm">The generated image will appear here.</p>
          </div>
        )}
      </div>
      {resultText && !isLoading && !error && (
          <div className="w-full mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <div className="flex items-center text-indigo-400 mb-2">
              <SparklesIcon className="w-5 h-5 mr-2" />
              <h4 className="font-semibold">AI 코멘트 / AI Comment</h4>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{resultText}</p>
          </div>
      )}
    </div>
  );
};

export default ResultPanel;