import React, { useState, useCallback } from 'react';
import { Case, GeminiResponse } from './types';
import { CASES_DATA } from './data/cases';
import { editImageWithGemini, suggestPromptWithGemini } from './services/geminiService';

import CaseList from './components/CaseList';
import EditorPanel from './components/EditorPanel';
import ResultPanel from './components/ResultPanel';
import { LogoIcon, CloseIcon } from './components/icons';

const App: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceImageType, setSourceImageType] = useState<string | null>(null);
  
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState('');

  const clearResults = () => {
    setResultImage(null);
    setResultText(null);
    setError(null);
  };
  
  const handleSelectCase = useCallback((caseItem: Case) => {
    setSelectedCase(caseItem);
    setPrompt(caseItem.prompt_ko || caseItem.prompt_en); // Default to Korean prompt
    if (!caseItem.requires_image) {
      setSourceImage(null);
      setSourceImageType(null);
    }
    clearResults();
  }, []);

  const handleImageUpload = useCallback((imageBase64: string | null, imageType: string | null) => {
    setSourceImage(imageBase64 ? `data:${imageType};base64,${imageBase64}` : null);
    setSourceImageType(imageType);
    clearResults();
  }, []);
  
  const handleSubmit = async () => {
    if (!selectedCase || isSubmitting) return;
    if (selectedCase.requires_image && (!sourceImage || !sourceImageType)) {
        setError("Please upload an image for this case.");
        return;
    }

    setIsSubmitting(true);
    clearResults();

    try {
      const base64 = sourceImage ? sourceImage.split(',')[1] : '';
      const response: GeminiResponse = await editImageWithGemini(prompt, base64, sourceImageType || '');
      setResultImage(response.imageUrl);
      setResultText(response.text);
    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuggestPrompt = async (userInstruction: string) => {
    if (!selectedCase || isSuggesting) return;
    
    setIsSuggesting(true);
    setError(null);
    
    try {
        const base64 = sourceImage ? sourceImage.split(',')[1] : undefined;
        const mimeType = sourceImageType || undefined;
        
        const suggestedPrompt = await suggestPromptWithGemini(
            selectedCase.prompt_ko, 
            userInstruction, 
            base64, 
            mimeType
        );
        setPrompt(suggestedPrompt);
    } catch (e: any) {
        setError(e.message || 'Failed to get prompt suggestion.');
    } finally {
        setIsSuggesting(false);
    }
  };

  const openModal = (imageUrl: string) => {
    setModalImageUrl(imageUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="bg-[#111827] h-screen w-screen text-white flex flex-col font-sans overflow-hidden">
        {/* Header */}
        <header className="flex items-center p-4 border-b border-gray-700/50 bg-gray-900/30 z-10">
            <LogoIcon className="w-8 h-8 mr-3 text-indigo-400" />
            <h1 className="text-2xl font-bold text-gray-200">
                Nano-Banana Image Playground
            </h1>
        </header>

        {/* Main Content */}
        <main className="flex-grow grid grid-cols-1 md:grid-cols-10 lg:grid-cols-12 gap-px overflow-hidden">
            <div className="col-span-1 md:col-span-3 lg:col-span-3 h-full overflow-y-auto">
                <CaseList cases={CASES_DATA} onSelectCase={handleSelectCase} selectedCaseId={selectedCase?.id || null} />
            </div>
            <div className="col-span-1 md:col-span-4 lg:col-span-5 h-full overflow-y-auto">
                 <EditorPanel 
                    selectedCase={selectedCase}
                    prompt={prompt}
                    onPromptChange={setPrompt}
                    sourceImage={sourceImage}
                    onImageUpload={handleImageUpload}
                    onSubmit={handleSubmit}
                    onSuggestPrompt={handleSuggestPrompt}
                    isSubmitting={isSubmitting}
                    isSuggesting={isSuggesting}
                />
            </div>
            <div className="col-span-1 md:col-span-3 lg:col-span-4 h-full overflow-y-auto">
                <ResultPanel 
                    resultImage={resultImage}
                    resultText={resultText}
                    isLoading={isSubmitting}
                    error={error}
                    onImageClick={openModal}
                />
            </div>
        </main>
        
        {/* Image Modal */}
        {isModalOpen && (
            <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={closeModal}>
                <button onClick={closeModal} className="absolute top-4 right-4 p-2 text-white bg-black/50 rounded-full hover:bg-red-600 z-50">
                    <CloseIcon className="w-7 h-7" />
                </button>
                <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
                    <img src={modalImageUrl} alt="Result zoomed in" className="max-w-full max-h-[90vh] object-contain" />
                </div>
            </div>
        )}
    </div>
  );
};

export default App;
