export interface Transaction {
    id: string;
    date: string; // YYYY-MM-DD
    description: string;
    amount: number; // Always positive
    type: 'income' | 'expense';
    category: string;
    batchId?: string; // Used to group transactions from a single document scan
}

export interface ChartData {
    name: string;
    income: number;
    expenses: number;
}

// FIX: Define Document type for use in DocumentsPage and DocumentViewModal.
export interface Document {
    id: string;
    name: string;
    uploadDate: string;
    summary: string;
    mimeType: string;
    base64Data: string;
}

// For Gemini API content parts
export interface Part {
    inlineData: {
        data: string; // base64 encoded string
        mimeType: string;
    };
}
