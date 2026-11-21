import React from 'react';
import { ThemeProvider } from './ThemeContext';
import { AppViewProvider } from './AppViewContext';
import { PapersProvider } from './PapersContext';
import { AnalysisProvider } from './AnalysisContext';
import { AuthProvider } from './AuthContext';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider>
        <AuthProvider>
            <AppViewProvider>
                <PapersProvider>
                    <AnalysisProvider>
                        {children}
                    </AnalysisProvider>
                </PapersProvider>
            </AppViewProvider>
        </AuthProvider>
    </ThemeProvider>
);

export * from './ThemeContext';
export * from './AppViewContext';
export * from './PapersContext';
export * from './AnalysisContext';
export * from './AuthContext';

