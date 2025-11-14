import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { ChartData } from '../types';

interface IncomeExpenseChartProps {
    data: ChartData[];
}

const IncomeExpenseChart: React.FC<IncomeExpenseChartProps> = ({ data }) => {
    return (
        <div className="bg-slate-800 rounded-2xl p-4 sm:p-6 shadow-lg border border-slate-700 min-h-[350px] flex flex-col">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Weekly Summary</h3>
            {data.length === 0 ? (
                <div className="flex-grow flex items-center justify-center">
                    <div className="text-center text-slate-500">
                        <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="mt-2">Add a transaction to see your weekly summary.</p>
                    </div>
                </div>
            ) : (
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart
                            data={data}
                            margin={{
                                top: 5,
                                right: 20,
                                left: -10,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                            <XAxis dataKey="name" tick={{ fill: '#94a3b8' }} />
                            <YAxis tick={{ fill: '#94a3b8' }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    color: '#e2e8f0',
                                }}
                            />
                            <Legend wrapperStyle={{ color: '#e2e8f0' }} />
                            <Bar dataKey="income" fill="#34d399" name="Income (₹)" />
                            <Bar dataKey="expenses" fill="#f43f5e" name="Expenses (₹)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default IncomeExpenseChart;