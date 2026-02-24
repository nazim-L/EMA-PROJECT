import React, { useState, useEffect } from 'react';
import {
    MapPin,
    Building2,
    FileText,
    Calendar,
    CalendarRange,
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    ArrowRight
} from 'lucide-react';
import onboardingService from '../services/onboarding.service';

/**
 * ReadinessScoreCard Component
 * 
 * Displays the Centre Readiness Score (0-100%) with detailed breakdown.
 * Shows completion status for 5 criteria and provides recommendations.
 */
const ReadinessScoreCard = () => {
    const [readiness, setReadiness] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReadinessScore();
    }, []);

    const fetchReadinessScore = async () => {
        // Only fetch if we are in a centre context
        if (!window.localStorage.getItem('user_centre_id') && !JSON.parse(window.localStorage.getItem('user') || '{}').centre_id) {
            setLoading(false);
            return;
        }

        try {
            const response = await onboardingService.getReadinessScore();
            setReadiness(response.data);
        } catch (error) {
            console.error('Error fetching readiness score:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl animate-pulse">
                <div className="h-48 bg-slate-100 rounded-2xl"></div>
            </div>
        );
    }

    if (!readiness) return null;

    const { score, level, details, recommendations, counts } = readiness;

    // Color coding based on score
    const getScoreColor = () => {
        if (score >= 80) return { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-500', ring: 'ring-green-500' };
        if (score >= 50) return { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-500', ring: 'ring-orange-500' };
        return { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-500', ring: 'ring-red-500' };
    };

    const colors = getScoreColor();

    const criteria = [
        {
            key: 'localization',
            label: 'Localisation GPS',
            icon: MapPin,
            completed: details.localization,
            description: 'Coordonnées GPS validées'
        },
        {
            key: 'communes',
            label: 'Communes configurées',
            icon: Building2,
            completed: details.communes,
            description: `${counts.communes} commune(s)`
        },
        {
            key: 'static_data',
            label: 'Données statiques',
            icon: FileText,
            completed: details.static_data,
            description: `${counts.static_records} fiche(s)`
        },
        {
            key: 'daily_report',
            label: 'Rapport quotidien',
            icon: Calendar,
            completed: details.daily_report,
            description: `${counts.daily_reports} rapport(s) soumis`
        },
        {
            key: 'weekly_report',
            label: 'Rapport hebdomadaire',
            icon: CalendarRange,
            completed: details.weekly_report,
            description: `${counts.weekly_reports} rapport(s) soumis`
        },
    ];

    return (
        <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-ona-green/5 to-transparent rounded-full -mr-32 -mt-32"></div>

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-8 relative z-10">
                <div className="space-y-2">
                    <div className="flex items-center gap-4">
                        <div className="bg-ona-green/10 p-3 rounded-2xl">
                            <TrendingUp className="w-7 h-7 text-ona-green" />
                        </div>
                        <h3 className="text-2xl font-black text-ona-black uppercase tracking-tight ona-title">
                            Score de Préparation
                        </h3>
                    </div>
                    <p className="text-ona-gray font-bold text-sm ml-14 uppercase tracking-widest">
                        Indicateur de maturité du centre
                    </p>
                </div>

                {/* Score Gauge */}
                <div className="relative">
                    <div className={`w-32 h-32 rounded-full ${colors.bg} ${colors.border} border-8 flex items-center justify-center relative`}>
                        <div className="text-center">
                            <div className={`text-4xl font-black ${colors.text} ona-title`}>{score}%</div>
                            <div className="text-[10px] font-black text-ona-gray uppercase tracking-widest">
                                {level === 'excellent' && 'Excellent'}
                                {level === 'good' && 'Bon'}
                                {level === 'fair' && 'Moyen'}
                                {level === 'poor' && 'Faible'}
                                {level === 'critical' && 'Critique'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Criteria Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {criteria.map((criterion) => {
                    const Icon = criterion.icon;
                    return (
                        <div
                            key={criterion.key}
                            className={`p-6 rounded-2xl border-2 transition-all ${criterion.completed
                                ? 'bg-green-50 border-green-200'
                                : 'bg-slate-50 border-slate-200'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <Icon className={`w-5 h-5 ${criterion.completed ? 'text-green-600' : 'text-slate-400'}`} />
                                {criterion.completed ? (
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                ) : (
                                    <AlertCircle className="w-5 h-5 text-slate-400" />
                                )}
                            </div>
                            <div className="text-xs font-black text-ona-black uppercase tracking-tight mb-1">
                                {criterion.label}
                            </div>
                            <div className="text-[10px] font-bold text-ona-gray uppercase tracking-widest">
                                {criterion.description}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recommendations */}
            {recommendations && recommendations.length > 0 && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                        <h4 className="text-sm font-black text-ona-black uppercase tracking-tight">
                            Prochaines Étapes
                        </h4>
                    </div>
                    <div className="space-y-3">
                        {recommendations.slice(0, 3).map((rec, index) => (
                            <div key={index} className="flex items-start gap-3 group">
                                <ArrowRight className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <div className="text-xs font-black text-ona-black uppercase tracking-tight">
                                        {rec.title}
                                    </div>
                                    <div className="text-[10px] font-bold text-ona-gray uppercase tracking-widest">
                                        {rec.description}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Perfect Score Message */}
            {score === 100 && (
                <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 flex items-center gap-4">
                    <CheckCircle2 className="w-8 h-8 text-green-600 flex-shrink-0" />
                    <div>
                        <div className="text-sm font-black text-ona-black uppercase tracking-tight mb-1">
                            Centre Opérationnel
                        </div>
                        <div className="text-[10px] font-bold text-ona-gray uppercase tracking-widest">
                            Tous les critères de préparation sont remplis
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReadinessScoreCard;
