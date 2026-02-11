import { useState, useEffect } from 'react';
import { useAuth } from '../../auth/AuthProvider';
import onboardingService from '../services/onboarding.service';

/**
 * useOnboarding Hook
 * 
 * Manages the state and logic for the Onboarding Wizard.
 * 
 * Functions:
 * - Checks if onboarding is required
 * - Manages wizard steps (Welcome, Communes, Localization)
 * - Handles GPS localization
 * - Submits final completion
 */
const useOnboarding = () => {
    const { user, login } = useAuth(); // login used to update user context if needed
    const [loading, setLoading] = useState(true);
    const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [status, setStatus] = useState(null);
    const [error, setError] = useState(null);

    // Initial check
    useEffect(() => {
        if (user?.centre?.id) {
            checkOnboardingStatus();
        }
    }, [user?.centre?.id]);

    const checkOnboardingStatus = async () => {
        try {
            setLoading(true);
            const data = await onboardingService.getOnboardingStatus();
            setStatus(data);
            setIsOnboardingComplete(data.is_complete);

            // Determine initial step based on what's missing
            if (!data.steps.communes.completed) setCurrentStep(2);
            else if (!data.steps.localization.completed) setCurrentStep(3);
            else setCurrentStep(1);

        } catch (err) {
            console.error('Failed to check onboarding status:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const nextStep = () => {
        setCurrentStep(prev => prev + 1);
    };

    const prevStep = () => {
        setCurrentStep(prev => prev - 1);
    };

    const updateLocalization = async (lat, lng, address = null) => {
        try {
            setLoading(true);
            await onboardingService.updateLocalization(lat, lng, address);
            // Refresh status to verify
            await checkOnboardingStatus();
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const completeOnboarding = async () => {
        try {
            setLoading(true);
            await onboardingService.completeOnboarding();
            setIsOnboardingComplete(true);
            // Optionally refresh user context here
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        error,
        status,
        isOnboardingComplete,
        currentStep,
        nextStep,
        prevStep,
        updateLocalization,
        completeOnboarding
    };
};

export default useOnboarding;
