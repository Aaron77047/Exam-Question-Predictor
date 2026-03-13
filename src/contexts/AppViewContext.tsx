import React, { createContext, useState, useContext } from 'react';

export type AppView = 'analysis' | 'history' | 'papers';

interface AppViewContextType {
    activeView: AppView;
    setActiveView: (view: AppView) => void;
}

const AppViewContext = createContext<AppViewContextType | undefined>(undefined);

export const AppViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [activeView, setActiveView] = useState<AppView>('analysis');
    return (
        <AppViewContext.Provider value={{ activeView, setActiveView }}>
            {children}
        </AppViewContext.Provider>
    );
};

export const useAppView = () => {
    const context = useContext(AppViewContext);
    if (!context) throw new Error('useAppView must be used within an AppViewProvider');
    return context;
};
