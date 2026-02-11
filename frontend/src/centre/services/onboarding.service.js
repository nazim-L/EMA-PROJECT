import api from '../../api/axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

/**
 * Onboarding Service
 * 
 * Handles all API calls related to centre onboarding, profile, and readiness.
 */
const onboardingService = {
    /**
     * Get centre profile and onboarding status
     */
    async getProfile() {
        const response = await api.get('/profile');
        return response.data;
    },

    /**
     * Get onboarding status details
     */
    async getOnboardingStatus() {
        const response = await api.get('/profile');
        return response.data.data.onboarding;
    },

    /**
     * Update centre GPS localization
     * @param {number} latitude 
     * @param {number} longitude 
     * @param {string} address 
     */
    async updateLocalization(latitude, longitude, address = null) {
        const response = await api.post('/profile/localization', {
            latitude,
            longitude,
            address
        });
        return response.data;
    },

    /**
     * Mark onboarding as completed
     */
    async completeOnboarding() {
        const response = await api.post('/profile/complete-onboarding');
        return response.data;
    },

    /**
     * Get centre readiness score
     */
    async getReadinessScore() {
        const response = await api.get('/readiness');
        return response.data;
    },

    /**
     * Submit a daily report (digital signature)
     * @param {number} dailyId 
     */
    async submitDailyReport(dailyId) {
        const response = await api.post(`/daily/${dailyId}/submit`);
        return response.data;
    },

    /**
     * Submit a weekly report (digital signature)
     * @param {number} weeklyId 
     */
    async submitWeeklyReport(weeklyId) {
        const response = await api.post(`/weekly/${weeklyId}/submit`);
        return response.data;
    },

    /**
     * Check if user's browser supports geolocation
     */
    isGeolocationSupported() {
        return 'geolocation' in navigator;
    },

    /**
     * Get current GPS position from browser
     * @returns {Promise<{latitude: number, longitude: number}>}
     */
    async getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!this.isGeolocationSupported()) {
                reject(new Error('Géolocalisation non supportée par votre navigateur'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    let message = 'Erreur de géolocalisation';
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            message = 'Permission de géolocalisation refusée';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            message = 'Position non disponible';
                            break;
                        case error.TIMEOUT:
                            message = 'Délai de géolocalisation dépassé';
                            break;
                    }
                    reject(new Error(message));
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });
    }
};

export default onboardingService;
