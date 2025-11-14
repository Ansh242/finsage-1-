import type { Transaction } from '../types';

const TRANSACTIONS_KEY = 'finSageTransactions';

// --- Transactions ---

export function loadTransactions(): Transaction[] {
    try {
        const storedTransactions = localStorage.getItem(TRANSACTIONS_KEY);
        if (storedTransactions) {
            return JSON.parse(storedTransactions);
        }
    } catch (error) {
        console.error("Could not load transactions from localStorage", error);
    }
    return [];
}

export function saveTransactions(transactions: Transaction[]): void {
    try {
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch (error) {
        console.error("Could not save transactions to localStorage", error);
    }
}
