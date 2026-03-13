import React, { useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';

interface FileUploaderProps {
    onFilesSelected: (files: FileList) => void;
    isLoading: boolean;
    isDragging: boolean;
    onDragEnter: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
    onFilesSelected,
    isLoading,
    isDragging,
    onDragEnter,
    onDragLeave,
    onDrop
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${
                isDragging
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20'
                    : 'border-gray-300 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-800/50'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <motion.div 
                animate={{ y: isDragging ? -5 : 0 }}
                className={`p-4 rounded-full mb-4 transition-colors ${isDragging ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400' : 'bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-500 shadow-sm border border-gray-100 dark:border-gray-700'}`}
            >
                <UploadCloud className="h-8 w-8" />
            </motion.div>
            <p className="text-sm text-center text-gray-600 dark:text-gray-300 font-medium">
                <span className="text-blue-600 dark:text-blue-400 hover:underline">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-center text-gray-400 dark:text-gray-500 mt-2 font-medium">
                PDF, DOCX, TXT, or MD files
            </p>
            <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={(e) => e.target.files && onFilesSelected(e.target.files)}
                accept=".txt,.md,.pdf,.docx"
                className="hidden"
                disabled={isLoading}
            />
        </motion.div>
    );
};

export default React.memo(FileUploader);
