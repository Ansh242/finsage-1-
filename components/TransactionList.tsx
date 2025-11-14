import React, { useState } from 'react';
import type { Transaction } from '../types';
import { AddTransactionModal } from './AddTransactionModal';

interface TransactionListProps {
    transactions: Transaction[];
    onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    onAddMultipleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
}

const TransactionItem: React.FC<{ transaction: Transaction, isBatched?: boolean }> = ({ transaction, isBatched = false }) => {
    const isIncome = transaction.type === 'income';
    const amountColor = isIncome ? 'text-emerald-400' : 'text-rose-400';
    const sign = isIncome ? '+' : '-';

    return (
        <li className={`flex items-center justify-between py-3 ${isBatched ? 'px-0' : 'px-4 bg-slate-800/50 rounded-lg'}`}>
            <div className="flex items-center space-x-4">
                <div className={`w-2 h-10 rounded-full ${isIncome ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                <div>
                    <p className="font-medium text-slate-200">{transaction.description}</p>
                    <p className="text-sm text-slate-400">{transaction.category} &bull; {new Date(transaction.date + 'T00:00:00').toLocaleDateString()}</p>
                </div>
            </div>
            <p className={`font-semibold ${amountColor}`}>{sign}₹{transaction.amount.toLocaleString('en-IN')}</p>
        </li>
    );
};


const TransactionList: React.FC<TransactionListProps> = ({ transactions, onAddTransaction, onAddMultipleTransactions }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const renderTransactions = () => {
        // FIX: Qualify JSX.Element with React to resolve "Cannot find namespace 'JSX'" error.
        const elements: React.JSX.Element[] = [];
        let i = 0;
        while (i < transactions.length) {
            const current = transactions[i];
            if (current.batchId) {
                const batch = transactions.filter(t => t.batchId === current.batchId);
                const batchDate = new Date(batch[0].date + 'T00:00:00').toLocaleDateString();
                elements.push(
                    <li key={current.batchId} className="bg-slate-800/50 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                             <h4 className="font-semibold text-sm text-slate-300">Scanned Items</h4>
                             <p className="text-xs text-slate-400">{batchDate}</p>
                        </div>
                        <ul className="space-y-2">
                           {batch.map(t => <TransactionItem key={t.id} transaction={t} isBatched={true} />)}
                        </ul>
                    </li>
                );
                i += batch.length;
            } else {
                elements.push(<TransactionItem key={current.id} transaction={current} />);
                i++;
            }
        }
        return elements;
    };

    return (
        <>
            <div className="bg-slate-800 rounded-2xl p-4 sm:p-6 shadow-lg border border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-slate-200">All Transactions</h3>
                    <button onClick={() => setIsModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 text-sm">
                        Add Transaction
                    </button>
                </div>
                {transactions.length > 0 ? (
                    <div className="max-h-[600px] overflow-y-auto pr-2">
                        <ul className="space-y-3">
                            {renderTransactions()}
                        </ul>
                    </div>
                ) : (
                    <div className="text-center py-10 text-slate-500">
                        <p>No transactions yet.</p>
                        <p className="text-sm">Click "Add Transaction" to get started.</p>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <AddTransactionModal 
                    onClose={() => setIsModalOpen(false)} 
                    onAddTransaction={onAddTransaction}
                    onAddMultipleTransactions={onAddMultipleTransactions}
                />
            )}
        </>
    );
};

export default TransactionList;
