import React from 'react';
import type { Transaction } from '../types';

interface ConfirmTransactionsModalProps {
    transactions: Omit<Transaction, 'id'>[];
    onClose: () => void;
    onConfirm: () => void;
}

export const ConfirmTransactionsModal: React.FC<ConfirmTransactionsModalProps> = ({ transactions, onClose, onConfirm }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-20">
            <div className="bg-slate-800 rounded-2xl p-6 sm:p-8 w-full max-w-lg m-4 border border-slate-700">
                <h2 className="text-2xl font-bold mb-4 text-white">Review Transactions</h2>
                <p className="text-slate-400 mb-6">The AI found the following transaction(s). Please review before adding them.</p>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 mb-6">
                    {transactions.map((t, index) => (
                        <div key={index} className="bg-slate-700 rounded-lg p-3 flex justify-between items-center">
                            <div>
                                <p className="font-medium text-slate-200">{t.description}</p>
                                <p className="text-sm text-slate-400">{new Date(t.date + 'T00:00:00').toLocaleDateString()}</p>
                            </div>
                            <p className="font-semibold text-rose-500">
                                -₹{Math.abs(t.amount).toLocaleString('en-IN')}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-end space-x-4">
                    <button onClick={onClose} type="button" className="text-slate-400 hover:text-white font-bold py-2 px-4 rounded">
                        Cancel
                    </button>
                    <button onClick={onConfirm} type="button" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                        Confirm & Add {transactions.length} Item(s)
                    </button>
                </div>
            </div>
        </div>
    );
};