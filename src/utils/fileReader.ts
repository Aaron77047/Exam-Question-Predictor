import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Configure the worker for pdf.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@5.5.207/build/pdf.worker.mjs`;

const getFileExtension = (filename: string) => {
    return filename.slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
}

export const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        const extension = getFileExtension(file.name);

        const handleParseError = (type: string, error: any) => {
            console.error(`Error parsing ${type} file ${file.name}:`, error);
            reject(new Error(`Failed to parse ${type} (check if encrypted)`));
        };

        if (extension === 'pdf') {
            reader.onload = async (event) => {
                try {
                    const arrayBuffer = event.target?.result as ArrayBuffer;
                    if (!arrayBuffer) return reject(new Error("Failed to read PDF file."));
                    const pdf = await pdfjsLib.getDocument(new Uint8Array(arrayBuffer)).promise;
                    const textContents = await Promise.all(
                        Array.from({ length: pdf.numPages }, (_, i) => i + 1).map(async pageNumber => {
                            const page = await pdf.getPage(pageNumber);
                            const textContent = await page.getTextContent();
                            return textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
                        })
                    );
                    resolve(textContents.join('\n\n'));
                } catch (error) {
                    handleParseError('PDF', error);
                }
            };
            reader.onerror = () => reject(new Error(`File reader error for ${file.name}`));
            reader.readAsArrayBuffer(file);
        } else if (extension === 'docx') {
            reader.onload = async (event) => {
                 try {
                    const arrayBuffer = event.target?.result as ArrayBuffer;
                    if (!arrayBuffer) return reject(new Error("Failed to read DOCX file."));
                    const result = await mammoth.extractRawText({ arrayBuffer });
                    resolve(result.value);
                } catch (error) {
                    handleParseError('DOCX', error);
                }
            };
            reader.onerror = () => reject(new Error(`File reader error for ${file.name}`));
            reader.readAsArrayBuffer(file);
        } else if (extension === 'txt' || extension === 'md') {
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error(`Failed to read text file: ${file.name}`));
            reader.readAsText(file);
        } else {
            reject(new Error(`Unsupported file type: .${extension}`));
        }
    });
};
