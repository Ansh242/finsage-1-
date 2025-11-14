import React from 'react';
import AdviceFeed from './AdviceFeed';
import type { ChartData, Transaction } from '../types';

interface CoachPageProps {
    chartData: ChartData[];
    transactions: Transaction[];
    score: number;
}

const CoachPage: React.FC<CoachPageProps> = ({ chartData, transactions, score }) => {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-6">AI Coach</h1>
            <div className="h-[calc(100vh-150px)]">
                 <AdviceFeed chartData={chartData} transactions={transactions} score={score} />
            </div>
        </div>
    );
};

export default CoachPage;