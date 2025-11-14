import React, { useState } from 'react';
import type { Transaction } from '../types';
import { extractTransactionsFromDocument } from '../services/geminiService';

interface AddTransactionModalProps {
    onClose: () => void;
    onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    onAddMultipleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
}

const CATEGORIES = {
    income: ['Gig Work', 'Freelance', 'Other'],
    expense: ['Food', 'Bills', 'Transport', 'Shopping', 'Entertainment', 'Other']
};

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ onClose, onAddTransaction, onAddMultipleTransactions }) => {
    const [view, setView] = useState<'manual' | 'loading' | 'confirm'>('manual');
    const [extractedTransactions, setExtractedTransactions] = useState<Omit<Transaction, 'id'>[]>([]);
    
    // Manual form state
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [category, setCategory] = useState(CATEGORIES.expense[0]);
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setFileName(file.name);
        setView('loading');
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
                        setView('confirm');
                    } else {
                        setError("No transactions could be extracted. Please add manually.");
                        setView('manual');
                    }
                } catch (err: any) {
                    setError(err.message || 'Failed to process document.');
                    setView('manual');
                }
            };
        } catch (err) {
            setError('An unexpected error occurred.');
            setView('manual');
        }
    };
    
    const handleSubmitManual = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !description || !date || !category) {
            setError('Please fill out all fields.');
            return;
        }
        onAddTransaction({
            amount: Math.abs(parseFloat(amount)),
            description,
            date,
            type,
            category,
        });
        onClose();
    };

    const handleConfirmScanned = () => {
        onAddMultipleTransactions(extractedTransactions);
        onClose();
    };

    const renderManualView = () => (
        <form onSubmit={handleSubmitManual} noValidate>
            <div className="mb-4">
                <div className="flex rounded-md shadow-sm bg-slate-700 p-1">
                    <button type="button" onClick={() => { setType('income'); setCategory(CATEGORIES.income[0]); }} className={`w-full py-2 rounded ${type === 'income' ? 'bg-emerald-600' : 'hover:bg-slate-600'}`}>Income</button>
                    <button type="button" onClick={() => { setType('expense'); setCategory(CATEGORIES.expense[0]); }} className={`w-full py-2 rounded ${type === 'expense' ? 'bg-rose-600' : 'hover:bg-slate-600'}`}>Expense</button>
                </div>
            </div>
            <div className="mb-4">
                <label htmlFor="description" className="block text-slate-300 text-sm font-bold mb-2">Description</label>
                <input type="text" id="description" value={description} onChange={e => setDescription(e.target.value)} className="shadow appearance-none border border-slate-600 rounded w-full py-2 px-3 bg-slate-700 text-slate-200 leading-tight focus:outline-none focus:shadow-outline focus:border-emerald-500" placeholder="e.g., Coffee with client" required />
            </div>
            <div className="mb-4">
                <label htmlFor="amount" className="block text-slate-300 text-sm font-bold mb-2">Amount (₹)</label>
                <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)} className="shadow appearance-none border border-slate-600 rounded w-full py-2 px-3 bg-slate-700 text-slate-200 leading-tight focus:outline-none focus:shadow-outline focus:border-emerald-500" placeholder="e.g., 150" required />
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                    <label htmlFor="date" className="block text-slate-300 text-sm font-bold mb-2">Date</label>
                    <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className="shadow appearance-none border border-slate-600 rounded w-full py-2 px-3 bg-slate-700 text-slate-200 leading-tight focus:outline-none focus:shadow-outline focus:border-emerald-500" required />
                </div>
                <div>
                    <label htmlFor="category" className="block text-slate-300 text-sm font-bold mb-2">Category</label>
                    <select id="category" value={category} onChange={e => setCategory(e.target.value)} className="shadow appearance-none border border-slate-600 rounded w-full py-2 px-3 bg-slate-700 text-slate-200 leading-tight focus:outline-none focus:shadow-outline focus:border-emerald-500">
                        {CATEGORIES[type].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>
             <div className="mb-4">
                <label className="block text-slate-300 text-sm font-bold mb-2">Or Scan a Document</label>
                 <label className="w-full flex items-center px-4 py-2 bg-slate-700 text-slate-300 rounded-lg border border-slate-600 cursor-pointer hover:bg-slate-600">
                    <svg className="w-6 h-6 mr-2" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" /></svg>
                    <span className="truncate">{fileName || 'Upload PDF or Image'}</span>
                    <input type='file' className="hidden" onChange={handleFileChange} accept="image/*,application/pdf" />
                </label>
            </div>
            {error && <p className="text-rose-500 text-sm mb-4 text-center">{error}</p>}
            <div className="flex items-center justify-between">
                <button onClick={onClose} type="button" className="text-slate-400 hover:text-white font-bold py-2 px-4 rounded">Cancel</button>
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Add Transaction</button>
            </div>
        </form>
    );

    const renderConfirmView = () => (
        <div>
            <p className="text-slate-400 mb-6">The AI found the following transaction(s). Please review before adding them.</p>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 mb-6">
                {extractedTransactions.map((t, index) => (
                    <div key={index} className="bg-slate-700 rounded-lg p-3 flex justify-between items-center">
                        <div>
                            <p className="font-medium text-slate-200">{t.description}</p>
                            <p className="text-sm text-slate-400">{new Date(t.date + 'T00:00:00').toLocaleDateString()}</p>
                        </div>
                        <p className="font-semibold text-rose-500">-₹{Math.abs(t.amount).toLocaleString('en-IN')}</p>
                    </div>
                ))}
            </div>
            <div className="flex items-center justify-end space-x-4">
                <button onClick={onClose} type="button" className="text-slate-400 hover:text-white font-bold py-2 px-4 rounded">Cancel</button>
                <button onClick={handleConfirmScanned} type="button" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Confirm & Add {extractedTransactions.length} Item(s)</button>
            </div>
        </div>
    );
    
    const renderLoadingView = () => (
        <div className="flex flex-col items-center justify-center h-48">
            <svg className="animate-spin h-8 w-8 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <p className="mt-4 text-slate-300">Analyzing document...</p>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-20">
            <div className="bg-slate-800 rounded-2xl p-6 sm:p-8 w-full max-w-md m-4 border border-slate-700">
                <h2 className="text-2xl font-bold mb-4 text-white">
                    {view === 'manual' && 'Add Transaction'}
                    {view === 'loading' && 'Analyzing Document'}
                    {view === 'confirm' && 'Review Transactions'}
                </h2>
                {view === 'manual' && renderManualView()}
                {view === 'loading' && renderLoadingView()}
                {view === 'confirm' && renderConfirmView()}
            </div>
        </div>
    );
};
