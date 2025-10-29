import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Case } from '../types';
import { UploadIcon, SparklesIcon, CloseIcon } from './icons';

interface EditorPanelProps {
  selectedCase: Case | null;
  prompt: string;
  onPromptChange: (newPrompt: string) => void;
  sourceImage: string | null;
  onImageUpload: (imageBase64: string | null, imageType: string | null) => void;
  onSubmit: () => void;
  onSuggestPrompt: (userInstruction: string) => Promise<void>;
  isSubmitting: boolean;
  isSuggesting: boolean;
}

const EditorPanel: React.FC<EditorPanelProps> = ({
  selectedCase,
  prompt,
  onPromptChange,
  sourceImage,
  onImageUpload,
  onSubmit,
  onSuggestPrompt,
  isSubmitting,
  isSuggesting,
}) => {
  const [userInstruction, setUserInstruction] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUserInstruction('');
  }, [selectedCase]);
  
  const handleFileSelect = (file: File | null) => {
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        onImageUpload(base64, file.type);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please select a valid image file (JPEG, PNG, or WebP).');
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(event.target.files ? event.target.files[0] : null);
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      handleFileSelect(event.dataTransfer.files[0]);
    }
  }, [onImageUpload]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleImageRemove = () => {
    onImageUpload(null, null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
  const handlePromptSuggestion = async () => {
    if (isSuggesting || !selectedCase) return;
    await onSuggestPrompt(userInstruction);
  };

  const isLoading = isSubmitting || isSuggesting;
  const isSubmitDisabled = isLoading || (selectedCase?.requires_image && !sourceImage);

  return (
    <div className="bg-gray-900/50 w-full h-full p-6 flex flex-col text-gray-300">
      <h3 className="text-xl font-bold text-gray-200 mb-4 self-start">편집기 / Editor</h3>
      
      {!selectedCase ? (
        <div className="flex-grow flex items-center justify-center text-center text-gray-500">
          <p>← 왼쪽 목록에서 케이스를 선택하세요.<br/>Please select a case from the list on the left.</p>
        </div>
      ) : (
        <div className="flex-grow flex flex-col space-y-4 overflow-y-auto pr-2 -mr-2">
          {/* Case Details */}
          <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <h4 className="font-semibold text-white">{selectedCase.name_ko}</h4>
            <p className="text-sm opacity-80 mb-2">{selectedCase.name_en}</p>
            <p className="text-xs text-gray-400">{selectedCase.description_ko}</p>
            <p className="text-xs text-gray-400 opacity-80">{selectedCase.description_en}</p>
          </div>

          {/* Image Uploader */}
          {selectedCase.requires_image && (
             <div className="flex flex-col space-y-2">
                <label className="text-sm font-medium text-gray-300">이미지 / Image</label>
                <div 
                    className={`relative w-full h-48 bg-gray-800/50 rounded-lg border-2 ${isDragOver ? 'border-indigo-500' : 'border-dashed border-gray-600'} flex items-center justify-center text-center transition-colors`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/png, image/jpeg, image/webp"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={isLoading}
                    />
                    {sourceImage ? (
                        <>
                            <img src={sourceImage} alt="Uploaded preview" className="max-h-full max-w-full object-contain rounded-md" />
                             <button onClick={handleImageRemove} disabled={isLoading} className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors" title="Remove Image" aria-label="Remove Image">
                                <CloseIcon className="w-4 h-4" />
                            </button>
                        </>
                    ) : (
                        <div className="flex flex-col items-center text-gray-500 pointer-events-none">
                            <UploadIcon className="w-10 h-10 mb-2" />
                            <p className="font-semibold">이미지를 드래그하거나 클릭하여 업로드</p>
                            <p className="text-xs">Drag & drop or click to upload an image</p>
                        </div>
                    )}
                </div>
            </div>
          )}

          {/* Prompt */}
          <div className="flex flex-col space-y-2">
            <label htmlFor="prompt-input" className="text-sm font-medium text-gray-300">프롬프트 / Prompt</label>
            <textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              disabled={isLoading}
              rows={selectedCase.requires_image ? 4 : 8}
              className="w-full p-3 bg-gray-800 rounded-md border border-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors text-sm"
              placeholder="Enter your prompt here..."
            />
          </div>

          {/* Suggest Prompt */}
          <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <h4 className="font-semibold text-white text-sm mb-2 flex items-center">
                <SparklesIcon className="w-4 h-4 mr-2 text-indigo-400" />
                프롬프트 개선하기 / Suggest a Better Prompt
            </h4>
            <textarea
                value={userInstruction}
                onChange={(e) => setUserInstruction(e.target.value)}
                disabled={isLoading}
                rows={2}
                className="w-full p-2 bg-gray-900/50 rounded-md border border-gray-700 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors text-xs mb-3"
                placeholder="e.g., 'Make it more futuristic' or 'Change the background to a beach at sunset'"
            />
            <button onClick={handlePromptSuggestion} disabled={isLoading || isSubmitting} className="w-full py-2 px-4 bg-indigo-600/80 hover:bg-indigo-600 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold rounded-md transition-colors text-sm">
                {isSuggesting ? '제안 중... / Suggesting...' : 'AI 제안 / AI Suggestion'}
            </button>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button onClick={onSubmit} disabled={isSubmitDisabled} className="w-full py-3 px-4 bg-green-600 hover:bg-green-500 disabled:bg-green-800/50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors text-base">
                {isSubmitting ? 'Generating...' : '결과물 생성 / Generate'}
            </button>
             {selectedCase.requires_image && !sourceImage && (
                <p className="text-xs text-red-400 text-center mt-2">이미지를 업로드해야 합니다. / An image is required to generate.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorPanel;