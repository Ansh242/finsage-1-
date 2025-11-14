import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import type { Document, Transaction } from '../types';
import { extractTransactionsFromDocument } from '../services/geminiService';
import { ConfirmTransactionsModal } from './ConfirmTransactionsModal';
import DocumentViewModal from './DocumentViewModal';

interface DocumentsPageProps {
    documents: Document[];
    onAddDocument: (document: Omit<Document, 'id' | 'uploadDate'>) => void;
    onAddTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
}

const DocumentsPage: React.FC<DocumentsPageProps> = ({ documents, onAddDocument, onAddTransactions }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [extractedTransactions, setExtractedTransactions] = useState<Omit<Transaction, 'id'>[]>([]);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        setIsLoading(true);
        setError('');

        try {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onloadend = async () => {
                try {
                    const base64Data = (reader.result as string).split(',')[1];
                    const transactions = await extractTransactionsFromDocument({
                        inlineData: { data: base64Data, mimeType: file.type }
                    });

                    if (transactions.length > 0) {
                        setExtractedTransactions(transactions);
                        setIsConfirmModalOpen(true);
                    } else {
                         setError("No transactions could be extracted from this document.");
                    }
                    // For simplicity, we're not creating a document summary here. 
                    // That would require another API call. Let's just focus on transaction extraction.
                } catch (err: any) {
                    setError(err.message || 'Failed to process the document.');
                } finally {
                    setIsLoading(false);
                }
            };
            reader.onerror = () => {
                setError('Failed to read the file.');
                setIsLoading(false);
            };
        } catch (err) {
            setError('An unexpected error occurred.');
            setIsLoading(false);
        }
    }, [onAddDocument]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.jpeg', '.png'], 'application/pdf': ['.pdf'] },
        multiple: false,
    });

    const handleConfirmTransactions = () => {
        onAddTransactions(extractedTransactions);
        setExtractedTransactions([]);
        setIsConfirmModalOpen(false);
    };
    
    // NOTE: This component doesn't implement storing/displaying documents,
    // only processing them for transactions as per the existing service functions.
    // The `documents` prop is unused for now but kept for future extension.

    return (
        <>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-6">Process Documents</h1>
                
                <div {...getRootProps()} className={`p-10 border-2 border-dashed rounded-2xl cursor-pointer transition-colors ${isDragActive ? 'border-emerald-500 bg-slate-700/50' : 'border-slate-600 hover:border-slate-500'}`}>
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center text-center">
                        <svg className="w-16 h-16 text-slate-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        {isLoading ? (
                            <p className="text-slate-300">Analyzing your document with AI...</p>
                        ) : isDragActive ? (
                            <p className="text-slate-300">Drop the file here!</p>
                        ) : (
                            <p className="text-slate-300">Drag & drop a receipt or bank statement, or click to select a file.</p>
                        )}
                        <p className="text-xs text-slate-500 mt-2">Supports images (PNG, JPG) and PDF files.</p>
                    </div>
                </div>

                {error && <p className="text-center text-rose-400 mt-4">{error}</p>}
            </div>

            {isConfirmModalOpen && (
                <ConfirmTransactionsModal
                    transactions={extractedTransactions}
                    onClose={() => setIsConfirmModalOpen(false)}
                    onConfirm={handleConfirmTransactions}
                />
            )}
             {selectedDocument && <DocumentViewModal document={selectedDocument} onClose={() => setSelectedDocument(null)} />}
        </>
    );
};

export default DocumentsPage;
