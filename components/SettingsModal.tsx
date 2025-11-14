import React from 'react';

interface SettingsModalProps {
    onClose: () => void;
    onConfirmClear: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onConfirmClear }) => {
    const handleConfirm = () => {
        onConfirmClear();
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-slate-800 rounded-2xl p-6 sm:p-8 w-full max-w-md m-4 border border-slate-700 shadow-xl">
                <h2 className="text-2xl font-bold mb-4 text-white">Clear All Data</h2>
                <p className="text-slate-400 mb-6">
                    Are you sure? This will permanently delete all your transactions and documents. This action cannot be undone.
                </p>

                <div className="flex items-center justify-end space-x-4">
                    <button onClick={onClose} type="button" className="text-slate-400 hover:text-white font-bold py-2 px-4 rounded">
                        Cancel
                    </button>
                    <button onClick={handleConfirm} type="button" className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                        Yes, Clear Everything
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;