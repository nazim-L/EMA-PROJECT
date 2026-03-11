import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, TrendingUp, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BilanAlerts = ({ data }) => {
    const alerts = useMemo(() => {
        if (!data) return [];
        const items = [];

        // 1. Analyze Collecte Daily for non-treated reclamations
        const dailyData = data.collecte?.quotidien || [];
        const criticalCommunes = dailyData.filter(d => d.nb_reclamations_non_traitees > 0);

        if (criticalCommunes.length > 0) {
            items.push({
                id: 'unresolved-claims',
                type: 'critical',
                icon: AlertCircle,
                title: 'Réclamations Non Traitées',
                message: `${criticalCommunes.length} commune(s) ont des réclamations en attente (ex: ${criticalCommunes[0].commune?.name}).`,
                color: 'rose'
            });
        }

        // 2. Success Story: High Curage Taux
        const highPerformers = dailyData.filter(d => d.taux_curage >= 100);
        if (highPerformers.length > 0) {
            items.push({
                id: 'curage-success',
                type: 'success',
                icon: CheckCircle2,
                title: 'Objectifs Atteints',
                message: `${highPerformers.length} commune(s) ont atteint 100% de l'objectif de curage ce mois-ci.`,
                color: 'emerald'
            });
        }

        // 3. Maintenance Insights
        const maintenanceRows = data.maintenance?.bilan_interventions || [];
        if (maintenanceRows.length > 5) {
            items.push({
                id: 'high-maintenance',
                type: 'info',
                icon: TrendingUp,
                title: 'Activité de Maintenance',
                message: `Activité intense ce mois-ci avec ${maintenanceRows.length} interventions enregistrées.`,
                color: 'blue'
            });
        }

        return items;
    }, [data]);

    if (alerts.length === 0) return null;

    return (
        <div className="flex gap-4 mb-8 overflow-x-auto pb-4 custom-scrollbar">
            <AnimatePresence mode='popLayout'>
                {alerts.map((alert, idx) => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className={`flex-shrink-0 w-80 p-5 rounded-[2rem] border shadow-sm transition-all hover:shadow-md
                            ${alert.color === 'rose' ? 'bg-rose-50/50 border-rose-100' :
                                alert.color === 'emerald' ? 'bg-emerald-50/50 border-emerald-100' :
                                    'bg-blue-50/50 border-blue-100'}`}
                    >
                        <div className="flex items-start gap-4">
                            <div className={`p-2.5 rounded-2xl ${alert.color === 'rose' ? 'bg-rose-100 text-rose-600' :
                                    alert.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' :
                                        'bg-blue-100 text-blue-600'}`}>
                                <alert.icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <h4 className={`text-sm font-black uppercase tracking-tight mb-1 ${alert.color === 'rose' ? 'text-rose-900' :
                                        alert.color === 'emerald' ? 'text-emerald-900' :
                                            'text-blue-900'}`}>
                                    {alert.title}
                                </h4>
                                <p className="text-xs font-bold text-slate-500 leading-relaxed">
                                    {alert.message}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default BilanAlerts;
