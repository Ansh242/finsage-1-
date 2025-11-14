import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { Transaction, Part } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Chat session instance - keep it in memory
let chat: Chat | null = null;

function getChatSession(transactions: Transaction[]): Chat {
    // By re-creating the chat with the latest context in the system instruction,
    // we ensure the AI is always grounded on the most recent data without relying on chat history.
    const context = `
        Here is the user's recent financial data for context. 
        Analyze it to provide clear, actionable advice. 
        Be encouraging and focus on helping the user improve their financial habits.
        Use Indian Rupees (₹) as the currency. Keep your answers concise.

        DATA:
        ${transactionsToContext(transactions)}
    `;

    chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
             systemInstruction: context,
        }
    });
    return chat;
}

const transactionToText = (t: Transaction) => `- ${t.date}: ${t.description} (${t.category}) - ${t.type === 'income' ? '+' : '-'}₹${t.amount}`;

const transactionsToContext = (transactions: Transaction[]) => {
    if (transactions.length === 0) return "The user has no transactions yet.";
    // Get the most recent 25 transactions
    const recentTransactions = transactions.slice(0, 25);
    return `Here are the user's recent transactions (most recent first):\n${recentTransactions.map(transactionToText).join('\n')}`;
};

export async function generateForecast(transactions: Transaction[]): Promise<string> {
    const prompt = `
        Based on these recent transactions, provide a brief (2-3 sentences) financial forecast for the next week. 
        Focus on potential spending patterns and savings opportunities.
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: `You are a financial analyst. The user's data is provided below.\n\n${transactionsToContext(transactions)}`
        }
    });

    return response.text;
}

export async function getAdvice(transactions: Transaction[], score: number): Promise<string> {
    const prompt = `
        The user's current financial health score is ${score}/100.
        Based on their transactions and score, provide one specific, actionable piece of advice to help them improve their financial health. 
        Keep it friendly and encouraging, and under 50 words.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
         config: {
            systemInstruction: `You are FinSage, an expert financial coach. The user's data is provided below.\n\n${transactionsToContext(transactions)}`
        }
    });
    
    return response.text;
}

export async function getChatResponse(
    history: { role: string; parts: { text: string }[] }[],
    newMessage: string,
    transactions: Transaction[]
) {
    const chatSession = getChatSession(transactions); // This grounds the AI with the latest data
    const result = await chatSession.sendMessageStream({ message: newMessage, history });
    return result;
}

export async function extractTransactionsFromDocument(document: Part): Promise<Omit<Transaction, 'id'>[]> {
    const prompt = `
        Analyze this document (receipt or bank statement) and extract all expense transactions.
        For each transaction, provide the date (in YYYY-MM-DD format), a description, and the amount (as a positive number).
        If the date is not present, use today's date: ${new Date().toISOString().split('T')[0]}.
        Categorize each expense into one of the following: 'Food', 'Bills', 'Transport', 'Shopping', 'Entertainment', 'Other'.
        Return the data as a JSON array of objects. Each object should have keys: "date", "description", "amount", "type" (always "expense"), and "category".
        If no transactions are found, return an empty array.
    `;
    
    const documentPart = {
        inlineData: {
            data: document.inlineData.data,
            mimeType: document.inlineData.mimeType,
        },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [textPart, documentPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        date: { type: Type.STRING },
                        description: { type: Type.STRING },
                        amount: { type: Type.NUMBER },
                        type: { type: Type.STRING },
                        category: { type: Type.STRING },
                    },
                    required: ["date", "description", "amount", "type", "category"],
                },
            },
        },
    });

    const jsonString = response.text.trim();
    if (!jsonString) {
        return [];
    }
    try {
        const parsed = JSON.parse(jsonString);
        // Add a batchId to group these transactions
        const batchId = `scan-${Date.now()}`;
        return parsed.map((t: Omit<Transaction, 'id'>) => ({ ...t, batchId }));
    } catch (e) {
        console.error("Failed to parse JSON from Gemini:", jsonString);
        throw new Error("Could not extract transactions from the document.");
    }
}