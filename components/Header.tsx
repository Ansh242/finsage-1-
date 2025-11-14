import React, { useState } from 'react';
import SettingsModal from './SettingsModal';

interface HeaderProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    onClearAllData: () => void;
}

const NavItem: React.FC<{ tabName: string; activeTab: string; setActiveTab: (tab: string) => void; children: React.ReactNode }> = ({ tabName, activeTab, setActiveTab, children }) => {
    const isActive = activeTab === tabName;
    return (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300 ${
                isActive ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
            }`}
        >
            {children}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onClearAllData }) => {
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

    return (
        <>
            <header className="bg-slate-800/60 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-700/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <svg className="h-8 w-8 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 8l3 5m0 0l3-5m-3 5v4m-3-5h6m-6 3h6m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="ml-3 text-2xl font-bold text-white">FinSage</span>
                        </div>
                        <div className="flex items-center">
                            <nav className="flex space-x-4">
                                <NavItem tabName="dashboard" activeTab={activeTab} setActiveTab={setActiveTab}>Dashboard</NavItem>
                                <NavItem tabName="coach" activeTab={activeTab} setActiveTab={setActiveTab}>AI Coach</NavItem>
                                <NavItem tabName="conversational" activeTab={activeTab} setActiveTab={setActiveTab}>Conversational</NavItem>
                            </nav>
                             <button
                                onClick={() => setIsSettingsModalOpen(true)}
                                className="ml-6 text-slate-400 hover:text-white transition-colors duration-300 p-2 rounded-full hover:bg-slate-700"
                                aria-label="Settings"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </header>
            {isSettingsModalOpen && <SettingsModal onClose={() => setIsSettingsModalOpen(false)} onConfirmClear={onClearAllData} />}
        </>
    );
};

export default Header;