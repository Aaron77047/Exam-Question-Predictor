import { useAppView as useAppViewContext } from '../contexts/AppViewContext';

export const useAppView = () => {
    return useAppViewContext();
};
