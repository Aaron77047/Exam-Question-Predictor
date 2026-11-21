import React, { useState, useEffect, useRef } from 'react';
import { 
  BrainCircuit, History, BarChart2, Sun, Moon, Archive, 
  User, ChevronDown, LogOut, Trash2, Check
} from 'lucide-react';
import { useTheme, useAppView, AppView, useAuth, useAnalysis } from '../contexts/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { clearAllDatabaseData } from '../data/sampleExams';

interface ViewTabProps {
  view: AppView;
  icon: React.ReactNode;
  label: string;
}

const ViewTab: React.FC<ViewTabProps> = ({ view, icon, label }) => {
  const { activeView, setActiveView } = useAppView();
  const isActive = activeView === view;

  return (
    <button
      type="button"
      onClick={() => setActiveView(view)}
      className={`relative flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap ${
        isActive
          ? 'text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-800 shadow-xs'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, openAuthModal, logout, deleteProfile } = useAuth();
  const { setHistory, setSelectedHistoryEntry } = useAnalysis();
  
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [showDeleteProfileConfirm, setShowDeleteProfileConfirm] = useState(false);
  const [profileDeletedNotice, setProfileDeletedNotice] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleWipeDatabase = () => {
    clearAllDatabaseData();
    setHistory([]);
    setSelectedHistoryEntry(null);
    setShowClearConfirm(false);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  const handleDeleteProfile = async () => {
    await deleteProfile();
    setHistory([]);
    setSelectedHistoryEntry(null);
    setShowDeleteProfileConfirm(false);
    setProfileDeletedNotice(true);
    setTimeout(() => setProfileDeletedNotice(false), 3000);
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 transition-colors duration-200">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg group"
              aria-label="Exam Question Predictor Home"
            >
              <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Exam<span className="text-indigo-600 dark:text-indigo-400">Predictor</span>
              </span>
            </button>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav 
            className="flex items-center p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-xs sm:text-sm"
            aria-label="Main Navigation"
          >
            <ViewTab 
              view="analysis" 
              icon={<BarChart2 className="h-4 w-4 shrink-0" />} 
              label="Analyze" 
            />
            <ViewTab 
              view="papers" 
              icon={<Archive className="h-4 w-4 shrink-0" />} 
              label="Papers" 
            />
            <ViewTab 
              view="history" 
              icon={<History className="h-4 w-4 shrink-0" />} 
              label="History" 
            />
          </nav>

          {/* Zone 3: Actions, User Profile & Top-Right Theme Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Clear All Stored Data Action */}
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="px-2.5 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50 transition-colors text-xs font-medium flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              title="Clear stored database and cached papers"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Clear Data</span>
            </button>

            {/* User Profile / Sign In */}
            {currentUser ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  aria-label="User profile menu"
                >
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.username}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center text-[10px] font-bold">
                      {getInitials(currentUser.username)}
                    </div>
                  )}
                  <span className="hidden sm:inline-block text-slate-800 dark:text-slate-200 max-w-[90px] truncate">
                    {currentUser.username.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400 hidden sm:block" />
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-2 z-50"
                    >
                      <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg mb-1 border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2.5">
                          {currentUser.photoURL ? (
                            <img
                              src={currentUser.photoURL}
                              alt={currentUser.username}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded-md object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-md bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
                              {getInitials(currentUser.username)}
                            </div>
                          )}
                          <div className="overflow-hidden">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser.username}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{currentUser.email || 'Authenticated User'}</p>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          void logout();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors mt-0.5"
                      >
                        <LogOut className="w-3.5 h-3.5 text-slate-400" />
                        Sign Out
                      </button>

                      <div className="my-1 border-t border-slate-100 dark:border-slate-800"></div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setShowDeleteProfileConfirm(true);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        Delete User Profile
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <User className="h-3.5 w-3.5 text-indigo-500" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* TOP-RIGHT CORNER: THEME TOGGLE BUTTON */}
            <div className="pl-1 sm:pl-2 border-l border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-amber-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* Clear Database Confirmation Modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full shadow-xl border border-slate-200 dark:border-slate-800 text-center"
            >
              <div className="w-10 h-10 bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mx-auto mb-3 border border-rose-200 dark:border-rose-900">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                Clear All Database Data?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
                This will wipe all stored analyses, past exam records, and cached papers from your local storage.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleWipeDatabase}
                  className="flex-1 py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors shadow-xs"
                >
                  Yes, Wipe Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete User Profile Confirmation Modal */}
      <AnimatePresence>
        {showDeleteProfileConfirm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full shadow-xl border border-slate-200 dark:border-slate-800 text-center"
            >
              <div className="w-10 h-10 bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mx-auto mb-3 border border-rose-200 dark:border-rose-900">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                Delete User Profile?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
                This will permanently remove your student profile and saved preferences. This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteProfileConfirm(false)}
                  className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => { void handleDeleteProfile(); }}
                  className="flex-1 py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors shadow-xs"
                >
                  Yes, Delete Profile
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notice when Data is Cleared */}
      <AnimatePresence>
        {clearedNotice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-lg flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            Database and storage cleared completely.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notice when Profile is Deleted */}
      <AnimatePresence>
        {profileDeletedNotice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 bg-rose-600 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-lg flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            User profile deleted.
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};