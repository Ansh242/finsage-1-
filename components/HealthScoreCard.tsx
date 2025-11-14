import React from 'react';

interface HealthScoreCardProps {
    score: number;
}

const HealthScoreCard: React.FC<HealthScoreCardProps> = ({ score }) => {
    const circumference = 2 * Math.PI * 45; // r=45
    const offset = circumference - (score / 100) * circumference;

    const getScoreColor = () => {
        if (score >= 80) return 'stroke-emerald-400';
        if (score >= 50) return 'stroke-sky-400';
        return 'stroke-rose-500';
    };
    
    const getScoreTextColor = () => {
        if (score >= 80) return 'text-emerald-400';
        if (score >= 50) return 'text-sky-400';
        return 'text-rose-500';
    }

    const getFeedbackText = () => {
        if (score >= 80) return "Excellent! You're saving a significant portion of your income. Keep building on this fantastic habit.";
        if (score >= 60) return "Great job! You are consistently saving. Look for small ways to optimize and grow your savings.";
        if (score >= 50) return "You're on the right track, breaking even or saving a little. Let's focus on widening the gap between income and spending.";
        return "It looks like spending is higher than income right now. Let's review your transactions and find areas to cut back.";
    }


    return (
        <div className="bg-slate-800 rounded-2xl p-6 shadow-lg h-full flex flex-col items-center justify-center border border-slate-700">
            <h3 className="text-lg font-semibold text-slate-300 mb-4">Financial Health Score</h3>
            <div className="relative w-40 h-40">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                    {/* Background circle */}
                    <circle
                        className="text-slate-700"
                        strokeWidth="10"
                        stroke="currentColor"
                        fill="transparent"
                        r="45"
                        cx="50"
                        cy="50"
                    />
                    {/* Progress circle */}
                    <circle
                        className={`transition-all duration-1000 ease-out ${getScoreColor()}`}
                        strokeWidth="10"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="45"
                        cx="50"
                        cy="50"
                        transform="rotate(-90 50 50)"
                    />
                </svg>
                <div className={`absolute inset-0 flex items-center justify-center text-4xl font-bold ${getScoreTextColor()}`}>
                    {score}
                </div>
            </div>
            <p className="text-center text-slate-400 mt-4 text-sm">{getFeedbackText()}</p>
        </div>
    );
};

export default HealthScoreCard;