import React from 'react';
import type { Document } from '../types';

interface DocumentViewModalProps {
    document: Document;
    onClose: () => void;
}

const DocumentViewModal: React.FC<DocumentViewModalProps> = ({ document, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-20" onClick={onClose}>
            <div className="bg-slate-800 rounded-2xl p-6 sm:p-8 w-full max-w-2xl m-4 border border-slate-700" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-white truncate pr-4">{document.name}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">&times;</button>
                </div>
                <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
                    <div>
                        <h3 className="text-lg font-semibold text-emerald-400 mb-2">AI Summary</h3>
                        <div className="prose prose-sm prose-invert text-slate-300 whitespace-pre-wrap">{document.summary}</div>
                    </div>
                    <div>
                         <h3 className="text-lg font-semibold text-emerald-400 mb-2">Preview</h3>
                         <div className="bg-slate-900 rounded-lg p-2 border border-slate-700">
                             {document.mimeType.startsWith('image/') ? (
                                <img src={`data:${document.mimeType};base64,${document.base64Data}`} alt={document.name} className="max-w-full max-h-96 object-contain mx-auto rounded" />
                             ) : (
                                <div className="text-center py-10 text-slate-500">
                                    <p>No preview available for this file type ({document.mimeType}).</p>
                                </div>
                             )}
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentViewModal;
