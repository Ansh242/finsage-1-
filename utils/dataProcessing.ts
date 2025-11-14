import type { Transaction, ChartData } from '../types';

/**
 * Gets the date for the start of the week (Sunday) for a given date.
 * This version is timezone-safe.
 */
function getStartOfWeek(date: Date): Date {
    const d = new Date(date);
    const day = d.getUTCDay(); // Use UTC day to be consistent
    const diff = d.getUTCDate() - day;
    const startOfWeek = new Date(d.setUTCDate(diff));
    startOfWeek.setUTCHours(0, 0, 0, 0);
    return startOfWeek;
}


/**
 * Groups transactions by week for the last 4 weeks to generate chart data.
 * This implementation is robust and ensures all recent transactions are correctly bucketed.
 */
export function calculateChartData(transactions: Transaction[]): ChartData[] {
    const weeklyData: { [key: string]: { income: number; expenses: number } } = {};

    const today = new Date();
    const startOfThisWeek = getStartOfWeek(today);

    // Pre-establish the last 4 week buckets
    const weekStarts: Date[] = [];
    for (let i = 3; i >= 0; i--) {
        const weekStartDate = new Date(startOfThisWeek);
        weekStartDate.setDate(weekStartDate.getDate() - i * 7);
        weekStarts.push(weekStartDate);
        const weekKey = weekStartDate.toISOString().split('T')[0];
        weeklyData[weekKey] = { income: 0, expenses: 0 };
    }
    
    const fourWeeksAgo = weekStarts[0];

    for (const t of transactions) {
        const transactionDate = new Date(t.date + 'T00:00:00Z'); // Treat date as UTC

        if (transactionDate >= fourWeeksAgo) {
            const startOfWeekForTx = getStartOfWeek(transactionDate);
            const weekKey = startOfWeekForTx.toISOString().split('T')[0];
            
            if (weeklyData[weekKey]) {
                if (t.type === 'income') {
                    weeklyData[weekKey].income += t.amount;
                } else {
                    weeklyData[weekKey].expenses += Math.abs(t.amount);
                }
            }
        }
    }

    return weekStarts.map((weekStartDate, index) => {
        const weekKey = weekStartDate.toISOString().split('T')[0];
        return {
            name: index === weekStarts.length - 1 ? 'This Week' : `Week ${index + 1}`,
            income: weeklyData[weekKey].income,
            expenses: weeklyData[weekKey].expenses,
        };
    });
}

/**
 * Calculates a financial health score based on savings rate over the last 30 days.
 */
export function calculateHealthScore(transactions: Transaction[]): number {
    if (transactions.length === 0) {
        return 0;
    }

    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const recentTransactions = transactions.filter(t => new Date(t.date) >= thirtyDaysAgo);

    if (recentTransactions.length === 0) {
        return 0;
    }

    const incomeLast30Days = recentTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const expensesLast30Days = recentTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    if (incomeLast30Days === 0) {
        return expensesLast30Days > 0 ? 0 : 25;
    }

    const savingsRate = (incomeLast30Days - expensesLast30Days) / incomeLast30Days;
    
    let score: number;

    if (savingsRate >= 0.3) {
        score = 80 + Math.min((savingsRate - 0.3) / 0.7, 1) * 20;
    } else if (savingsRate >= 0.1) {
        score = 60 + ((savingsRate - 0.1) / 0.2) * 20;
    } else if (savingsRate >= 0) {
        score = 50 + (savingsRate / 0.1) * 10;
    } else {
        score = Math.max(0, 50 * (1 + savingsRate));
    }
    
    return Math.floor(Math.max(0, Math.min(100, score)));
}