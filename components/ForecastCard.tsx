import React, { useState, useEffect } from 'react';
import type { Transaction } from '../types';
import { generateForecast } from '../services/geminiService';

interface ForecastCardProps {
    transactions: Transaction[];
}

const ForecastCard: React.FC<ForecastCardProps> = ({ transactions }) => {
    const [forecast, setForecast] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchForecast = async () => {
            if (transactions.length < 3) {
                setForecast("Add a few more transactions to unlock your personalized forecast.");
                setIsLoading(false);
                return;
            }
            
            setIsLoading(true);
            setError('');
            try {
                const forecastText = await generateForecast(transactions);
                setForecast(forecastText);
            } catch (err) {
                setError("Could not fetch forecast.");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchForecast();
    }, [transactions]);


    return (
        <div className="bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-700 min-h-[140px] flex flex-col justify-center">
            <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-emerald-400 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <h3 className="text-lg font-semibold text-slate-200">Next Week's Forecast</h3>
            </div>
            {isLoading ? (
                 <div className="space-y-2 animate-pulse">
                    <div className="h-2.5 bg-slate-600 rounded-full w-48"></div>
                    <div className="h-2 bg-slate-600 rounded-full w-32"></div>
                </div>
            ) : error ? (
                <p className="text-rose-400">{error}</p>
            ) : (
                <>
                    <p className="text-slate-300">
                        {forecast}
                    </p>
                </>
            )}
        </div>
    );
};

export default ForecastCard;