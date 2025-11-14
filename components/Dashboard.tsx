import React from 'react';
import HealthScoreCard from './HealthScoreCard';
import IncomeExpenseChart from './IncomeExpenseChart';
import ForecastCard from './ForecastCard';
import TransactionList from './TransactionList';

import type { Transaction, ChartData } from '../types';

interface DashboardProps {
    transactions: Transaction[];
    chartData: ChartData[];
    score: number;
    onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    onAddMultipleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, chartData, score, onAddTransaction, onAddMultipleTransactions }) => {
    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Main Column */}
                <div className="lg:col-span-3 space-y-6">
                    <IncomeExpenseChart data={chartData} />
                    <TransactionList transactions={transactions} onAddTransaction={onAddTransaction} onAddMultipleTransactions={onAddMultipleTransactions} />
                </div>

                {/* Sidebar Column */}
                <div className="lg:col-span-2 space-y-6">
                    <HealthScoreCard score={score} />
                    <ForecastCard transactions={transactions} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;