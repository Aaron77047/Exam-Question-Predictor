
import React, { useState, useEffect, useRef } from 'react';
import { BrainCircuit, User, History, BarChart2, Sun, Moon, Archive, Palette, LogOut } from 'lucide-react';
import { useTheme, useAuth, useAppView, AppView } from '../contexts/AppContext';
import { motion } from 'framer-motion';

interface ViewTabProps {
    view: AppView;
    children: React.ReactNode;
}

const ViewTab: React.FC<ViewTabProps> = ({ view, children }) => {
    const { activeView, setActiveView } = useAppView();
    const isActive = activeView === view;
    
    return (
        <button
            onClick={() => setActiveView(view)}
            className={`relative flex items-center px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200 ${
                isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
        >
            {isActive && (
                <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-blue-50 dark:bg-blue-900/20 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
            )}
            <span className="relative z-10 flex items-center">
                {children}
            </span>
        </button>
    );
};

export const Header: React.FC = () => {
  const { theme, toggleTheme, fontColor, setFontColor } = useTheme();
  const { currentUser, openAuthModal, logout } = useAuth();
  
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setIsColorPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const presetColors = [
    { name: 'Default', value: theme === 'light' ? '#000000' : '#ffffff' },
    { name: 'Blue', value: '#2563eb' },
    { name: 'Green', value: '#16a34a' },
    { name: 'Red', value: '#dc2626' },
    { name: 'Purple', value: '#9333ea' },
    { name: 'Orange', value: '#ea580c' },
  ];

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
                  <BrainCircuit className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 hidden sm:block">
                  ExamPredictor
                </h1>
            </div>
            
            <nav className="hidden md:flex items-center space-x-1 p-1 bg-gray-50 dark:bg-gray-800/50 rounded-full border border-gray-200/50 dark:border-gray-700/50">
                <ViewTab view="analysis">
                    <BarChart2 className="h-4 w-4 mr-2" /> Analyze
                </ViewTab>
                <ViewTab view="papers">
                    <Archive className="h-4 w-4 mr-2" /> Papers
                </ViewTab>
                <ViewTab view="history">
                    <History className="h-4 w-4 mr-2" /> History
                </ViewTab>
            </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile View Tabs */}
            <div className="md:hidden flex items-center space-x-1 p-1 bg-gray-50 dark:bg-gray-800/50 rounded-full border border-gray-200/50 dark:border-gray-700/50">
                <ViewTab view="analysis">
                    <BarChart2 className="h-4 w-4" />
                </ViewTab>
                <ViewTab view="papers">
                    <Archive className="h-4 w-4" />
                </ViewTab>
                <ViewTab view="history">
                    <History className="h-4 w-4" />
                </ViewTab>
            </div>

            <div className="flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 pr-2 sm:pr-3">
                <button 
                  onClick={toggleTheme} 
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 focus:outline-none transition-colors"
                  aria-label="Toggle theme"
                  title="Toggle Theme"
                >
                    {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </button>

                <div className="relative" ref={colorPickerRef}>
                    <button 
                      onClick={() => setIsColorPickerOpen(!isColorPickerOpen)}
                      className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 focus:outline-none transition-colors"
                      aria-label="Select font color"
                      title="Font Color"
                    >
                        <Palette className="h-5 w-5" />
                    </button>
                    {isColorPickerOpen && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-2 p-4 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-xl ring-1 ring-black/5 dark:ring-white/10 z-50"
                        >
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">Theme Color</p>
                            <div className="grid grid-cols-3 gap-3 mb-4">
                                {presetColors.map((color) => (
                                    <button
                                        key={color.value}
                                        onClick={() => setFontColor(color.value)}
                                        className={`w-10 h-10 rounded-full border-2 transition-all ${fontColor === color.value ? 'border-blue-500 scale-110 shadow-md' : 'border-transparent hover:scale-110'}`}
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                            <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                                <span className="text-sm text-gray-500 dark:text-gray-400">Custom</span>
                                <input 
                                    type="color" 
                                    value={fontColor} 
                                    onChange={(e) => setFontColor(e.target.value)}
                                    className="w-full h-8 cursor-pointer rounded-lg border-none bg-transparent"
                                />
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            <div className="relative" ref={userMenuRef}>
                {currentUser ? (
                    <>
                        <button 
                            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} 
                            className="flex items-center gap-2 p-1 pr-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                        >
                            {currentUser.photoURL ? (
                                <img src={currentUser.photoURL} alt={currentUser.username} className="h-8 w-8 rounded-full object-cover ring-2 ring-white dark:ring-gray-800" referrerPolicy="no-referrer" />
                            ) : (
                                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 flex items-center justify-center ring-2 ring-white dark:ring-gray-800">
                                  <User className="h-4 w-4 text-blue-600 dark:text-blue-300"/>
                                </div>
                            )}
                            <span className="font-medium text-sm text-gray-700 dark:text-gray-200 hidden sm:block">{currentUser.username}</span>
                        </button>
                        {isUserMenuOpen && (
                             <motion.div 
                                 initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                 animate={{ opacity: 1, y: 0, scale: 1 }}
                                 className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-xl ring-1 ring-black/5 dark:ring-white/10 py-2 z-50"
                             >
                                 <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 mb-1">
                                   <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{currentUser.username}</p>
                                   <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{currentUser.email}</p>
                                 </div>
                                 <button onClick={logout} className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                     <LogOut className="h-4 w-4 mr-2" />
                                     Sign Out
                                 </button>
                             </motion.div>
                        )}
                    </>
                ) : (
                    <button 
                        onClick={openAuthModal} 
                        className="px-5 py-2 text-sm font-medium bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 dark:focus:ring-offset-gray-900 transition-all shadow-sm hover:shadow-md"
                    >
                        Sign In
                    </button>
                )}
            </div>
        </div>
      </div>
    </header>
  );
};