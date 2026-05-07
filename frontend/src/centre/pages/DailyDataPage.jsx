import React, { useState, useEffect } from 'react';
import { useCommunes } from '../hooks/useCommunes';
import { useDailyData } from '../hooks/useDailyData';
import DailyDataHeader from '../components/DailyDataHeader';
import InterventionsForm from '../components/InterventionsForm';
import TravauxForm from '../components/TravauxForm';
import FraisForm from '../components/FraisForm';
import { useNavigate } from 'react-router-dom';
import {
    FileText,
    AlertCircle,
    X,
    Zap,
    Hammer,
    Wallet,
    MousePointer2,
    PlusCircle,
    Table
} from 'lucide-react';

/**
 * Page component for entering and managing daily operational data
 * Includes interventions, works, and expenses for a specific commune and date
 * @returns {JSX.Element}
 */
const DailyDataPage = () => {
    const navigate = useNavigate();
    const { communes, fetchCommunes } = useCommunes();
    const {
        dailyHeader,
        loading,
        error: dailyError,
        fetchDailyHeader,
        createHeader,
        submitRecord,
        updateInterventions,
        updateTravaux,
        updateFrais,
        clearError
    } = useDailyData();

    const [selectedCommuneId, setSelectedCommuneId] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [activeTab, setActiveTab] = useState('interventions');

    useEffect(() => {
        fetchCommunes();
    }, [fetchCommunes]);

    useEffect(() => {
        if (selectedCommuneId && selectedDate) {
            fetchDailyHeader(selectedCommuneId, selectedDate);
        }
    }, [selectedCommuneId, selectedDate, fetchDailyHeader]);

    /**
     * Initialize a new daily report header for the selected commune and date
     */
    const handleCreateHeader = async () => {
        try {
            await createHeader(selectedCommuneId, selectedDate);
        } catch (err) { }
    };

    /**
     * Submit the daily record for validation, locking it from further edits
     * @param {number|string} id The header ID to submit
     */
    const handleSubmitRecord = async (id) => {
        if (window.confirm('Voulez-vous vraiment soumettre ce rapport ? Il sera verrouillé بعد validation.')) {
            try {
                await submitRecord(id);
            } catch (err) { }
        }
    };

    /**
     * Save intervention data for the current daily report
     * @param {Object} data Interventions form data
     */
    const handleSaveInterventions = async (data) => {
        if (dailyHeader) {
            try {
                await updateInterventions(dailyHeader.id, data);
            } catch (err) { }
        }
    };

    /**
     * Save travaux (works) data for the current daily report
     * @param {Object} data Travaux form data
     */
    const handleSaveTravaux = async (data) => {
        if (dailyHeader) {
            try {
                await updateTravaux(dailyHeader.id, data);
            } catch (err) { }
        }
    };

    /**
     * Save frais (expenses) data for the current daily report
     * @param {Object} data Frais form data
     */
    const handleSaveFrais = async (data) => {
        if (dailyHeader) {
            try {
                await updateFrais(dailyHeader.id, data);
            } catch (err) { }
        }
    };

    const tabs = [
        { id: 'interventions', label: 'Interventions', icon: Zap },
        { id: 'travaux', label: 'Travaux & Chantiers', icon: Hammer },
        { id: 'frais', label: 'Dépenses & Frais', icon: Wallet }
    ];

    return (
        <div className="min-h-screen">
            <header className="bg-white p-10 border-b border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-ona-green/5 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-110"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between gap-5 mb-3">
                        <div className="flex items-center gap-5">
                            <div className="bg-ona-green p-3 rounded-2xl shadow-lg shadow-green-700/20">
                                <FileText className="text-white w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <h1 className="text-4xl font-black text-ona-black tracking-tight ona-title">
                                Rapport <span className="text-ona-green">Quotidien</span>
                            </h1>
                        </div>

                        <button
                            onClick={() => navigate('/daily/consolidated')}
                            className="bg-white hover:bg-slate-50 text-ona-green border-2 border-ona-green/20 px-8 py-3 rounded-2xl font-black shadow-xl shadow-green-700/5 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 ona-title text-sm uppercase tracking-widest"
                        >
                            <Table className="w-5 h-5" />
                            Vue Consolidée
                        </button>
                    </div>
                    <p className="text-ona-gray font-medium text-lg max-w-2xl leading-relaxed">
                        Saisie et suivi des données opérationnelles journalières pour une gestion proactive.
                    </p>
                </div>
            </header>

            <DailyDataHeader
                communes={communes}
                selectedCommuneId={selectedCommuneId}
                selectedDate={selectedDate}
                onCommuneChange={setSelectedCommuneId}
                onDateChange={setSelectedDate}
                dailyHeader={dailyHeader}
                onCreate={handleCreateHeader}
                onSubmit={handleSubmitRecord}
                loading={loading}
                isSigned={!!dailyHeader?.signature_hash}
            />

            <div className="p-10 space-y-10">
                {dailyError && (
                    <div className="bg-white border-l-[6px] border-ona-red text-ona-red p-8 rounded-3xl shadow-xl flex justify-between items-center animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-center gap-6">
                            <div className="bg-ona-red/10 p-3 rounded-2xl">
                                <AlertCircle className="w-8 h-8" strokeWidth={2.5} />
                            </div>
                            <div>
                                <h4 className="font-extrabold uppercase text-xs tracking-[0.2em] mb-1">Erreur de Traitement</h4>
                                <span className="font-bold text-lg">{dailyError}</span>
                            </div>
                        </div>
                        <button onClick={clearError} className="p-3 hover:bg-red-50 rounded-2xl transition-all">
                            <X className="w-8 h-8" strokeWidth={2.5} />
                        </button>
                    </div>
                )}

                {!selectedCommuneId ? (
                    <div className="text-center py-40 bg-white rounded-[3rem] border-4 border-dashed border-slate-100 shadow-sm group">
                        <div className="bg-slate-50 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner group-hover:scale-110 transition-transform duration-500">
                            <MousePointer2 className="w-14 h-14 text-ona-gray group-hover:text-ona-green transition-colors" strokeWidth={1.5} />
                        </div>
                        <p className="text-2xl font-extrabold text-ona-gray ona-title tracking-widest px-10">
                            Veuillez sélectionner une commune pour accéder au rapport
                        </p>
                    </div>
                ) : !dailyHeader && !loading ? (
                    <div className="text-center py-40 bg-white rounded-[4rem] border-4 border-dashed border-ona-green/10 shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-ona-green/[0.02]"></div>
                        <div className="relative z-10">
                            <PlusCircle className="w-20 h-20 text-ona-green mx-auto mb-8 opacity-40" strokeWidth={1} />
                            <p className="text-3xl font-black text-ona-green mb-10 ona-title tracking-tight">Aucun rapport initialisé</p>
                            <button
                                onClick={handleCreateHeader}
                                className="bg-ona-green hover:bg-green-700 text-white px-16 py-5 rounded-[2rem] font-black shadow-2xl shadow-green-700/30 transition-all transform hover:scale-105 active:scale-95 text-lg uppercase tracking-widest ona-title"
                            >
                                Initialiser le Rapport
                            </button>
                        </div>
                    </div>
                ) : dailyHeader && (
                    <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl">
                        <div className="flex bg-slate-50/50 p-3 border-b border-slate-200">
                            {tabs.map(tab => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex-1 flex items-center justify-center gap-4 py-6 text-sm font-black uppercase tracking-[0.2em] transition-all relative rounded-[2rem] ona-title ${activeTab === tab.id
                                            ? 'text-ona-green bg-white shadow-xl translate-y-[-2px]'
                                            : 'text-ona-gray hover:text-ona-black hover:bg-white/40'
                                            }`}
                                    >
                                        <Icon className={`w-6 h-6 ${activeTab === tab.id ? 'text-ona-green' : 'text-white-gray opacity-50'}`} strokeWidth={2.5} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="p-16">
                            {activeTab === 'interventions' && (
                                <InterventionsForm
                                    data={dailyHeader.interventions}
                                    onSave={handleSaveInterventions}
                                    isLocked={dailyHeader.is_locked || dailyHeader.status !== 'draft' || !!dailyHeader.signature_hash}
                                    loading={loading}
                                />
                            )}
                            {activeTab === 'travaux' && (
                                <TravauxForm
                                    data={dailyHeader.travaux}
                                    onSave={handleSaveTravaux}
                                    isLocked={dailyHeader.is_locked || dailyHeader.status !== 'draft' || !!dailyHeader.signature_hash}
                                    loading={loading}
                                />
                            )}
                            {activeTab === 'frais' && (
                                <FraisForm
                                    data={dailyHeader.frais}
                                    onSave={handleSaveFrais}
                                    isLocked={dailyHeader.is_locked || dailyHeader.status !== 'draft' || !!dailyHeader.signature_hash}
                                    loading={loading}
                                />
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DailyDataPage;
