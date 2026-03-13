import { useAnalysis as useAnalysisContext } from '../contexts/AnalysisContext';

export const useAnalysis = () => {
    return useAnalysisContext();
};
