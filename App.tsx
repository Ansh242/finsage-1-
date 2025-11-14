import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import CoachPage from './components/CoachPage';
import ConversationalPage from './components/ConversationalPage';
import { loadTransactions, saveTransactions } from './utils/storage';
import { calculateChartData, calculateHealthScore } from './utils/dataProcessing';
import type { Transaction } from './types';

function App() {
    const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);
    const [activeTab, setActiveTab] = useState('dashboard');

    // Save transactions to local storage whenever they change
    useEffect(() => {
        saveTransactions(transactions);
    }, [transactions]);

    // Centralize sorting so all components get the same sorted list
    const sortedTransactions = useMemo(() => 
        [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [transactions]
    );

    // Derived state using useMemo for performance
    const chartData = useMemo(() => calculateChartData(transactions), [transactions]);
    const score = useMemo(() => calculateHealthScore(transactions), [transactions]);

    const handleAddTransaction = (newTransaction: Omit<Transaction, 'id'>) => {
        setTransactions(prev => [
            ...prev,
            { ...newTransaction, id: new Date().toISOString() + Math.random() },
        ]);
    };

    const handleAddMultipleTransactions = (newTransactions: Omit<Transaction, 'id'>[]) => {
        const transactionsToAdd = newTransactions.map(t => ({
            ...t,
            id: new Date().toISOString() + Math.random() + t.description,
        }));
        setTransactions(prev => [...prev, ...transactionsToAdd]);
    };

    const handleClearAllData = () => {
        setTransactions([]);
        // This will trigger the useEffect to save an empty array to localStorage
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'coach':
                return <CoachPage chartData={chartData} transactions={sortedTransactions} score={score} />;
            case 'conversational':
                return <ConversationalPage transactions={sortedTransactions} />;
            case 'dashboard':
            default:
                return <Dashboard transactions={sortedTransactions} chartData={chartData} score={score} onAddTransaction={handleAddTransaction} onAddMultipleTransactions={handleAddMultipleTransactions} />;
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
            <Header activeTab={activeTab} setActiveTab={setActiveTab} onClearAllData={handleClearAllData} />
            <main className="p-4 sm:p-6 lg:p-8">
                {renderContent()}
            </main>
        </div>
    );
}

export default App;