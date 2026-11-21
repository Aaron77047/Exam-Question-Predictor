import React, { useRef, useState } from 'react';
import { UploadCloud, FileUp } from 'lucide-react';

interface FileUploaderProps {
  onFilesSelected: (files: FileList) => void;
  isLoading: boolean;
  isDragging: boolean;
  onDragEnter: (e: React.DragEvent<HTMLElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLElement>) => void;
  onDrop: (e: React.DragEvent<HTMLElement>) => void;
  hasError?: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFilesSelected,
  isLoading,
  isDragging,
  onDragEnter,
  onDragLeave,
  onDrop,
  hasError = false
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [internalDrag, setInternalDrag] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!internalDrag) setInternalDrag(true);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setInternalDrag(true);
    onDragEnter(e);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Only reset if leaving the label container itself
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setInternalDrag(false);
    onDragLeave(e);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setInternalDrag(false);
    onDrop(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
    }
    // Reset so the user can select the same file again if desired
    e.target.value = '';
  };

  const isDragActive = isDragging || internalDrag;

  return (
    <label
      htmlFor="exam-paper-file-input"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInputRef.current?.click();
        }
      }}
      className={`group relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        isDragActive
          ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 scale-[1.01]'
          : hasError
          ? 'border-rose-300 dark:border-rose-800 bg-rose-50/30 dark:bg-rose-950/20 hover:border-rose-400'
          : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/10'
      } ${isLoading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
    >
      <div className={`p-2.5 rounded-lg mb-2 transition-colors ${
        isDragActive 
          ? 'bg-indigo-600 text-white shadow-sm' 
          : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700'
      }`}>
        {isDragActive ? <FileUp className="h-5 w-5 animate-bounce" /> : <UploadCloud className="h-5 w-5" />}
      </div>

      <div className="text-center">
        <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
          <span className="text-indigo-600 dark:text-indigo-400 font-semibold underline underline-offset-2">
            Choose files
          </span>{' '}
          or drag and drop
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          PDF, DOCX, TXT, or Markdown question papers
        </p>
      </div>

      <input
        ref={fileInputRef}
        id="exam-paper-file-input"
        type="file"
        multiple
        onChange={handleChange}
        accept=".txt,.md,.pdf,.docx,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="sr-only"
        disabled={isLoading}
      />
    </label>
  );
};

export default React.memo(FileUploader);
