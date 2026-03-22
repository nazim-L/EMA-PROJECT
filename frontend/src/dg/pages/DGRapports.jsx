import React, { useState } from 'react';
import { 
    FileText, 
    Send, 
    AlertTriangle, 
    ShieldAlert, 
    MessageSquare, 
    CheckCircle,
    Building2,
    Map,
    Paperclip,
    Clock,
    User,
    ChevronDown,
    Activity
} from 'lucide-react';

const mockHistory = [
    {
        id: 1,
        type: 'critical',
        target: 'Zone Annaba',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
        title: 'Risque de Débordement STEP',
        message: 'Alerte rouge concernant les volumes entrants sur la STEP Skikda. Veuillez dépêcher une équipe d\'urgence et me faire un rapport avant 16h00.',
        status: 'Reçu'
    },
    {
        id: 2,
        type: 'directive',
        target: 'Toutes les Zones',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        title: 'Mise à jour des protocoles de saisie G.SR',
        message: 'À partir de ce mois, tous les arrêts de pompe dépassant 4 heures doivent être systématiquement encodés avec la référence de la pièce défectueuse.',
        status: 'Lu par 4/4'
    },
    {
        id: 3,
        type: 'report',
        target: 'Unité Oran',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
        title: 'Demande d\'éclaircissement sur le Bilan',
        message: 'Les coûts d\'énergie déclarés en Janvier semblent anormalement élevés (+40%). Veuillez fournir la note de calcul détaillée.',
        status: 'Répondu'
    }
];

export default function DGRapports() {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [type, setType] = useState('directive');
    const [target, setTarget] = useState('all');
    
    const [history, setHistory] = useState(mockHistory);
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSend = (e) => {
        e.preventDefault();
        if (!title || !message) return;
        
        setIsSending(true);
        setTimeout(() => {
            const newItem = {
                id: Date.now(),
                type: type,
                target: target === 'all' ? 'Toutes les Zones' : target,
                date: new Date().toISOString(),
                title: title,
                message: message,
                status: 'Envoyé'
            };
            setHistory([newItem, ...history]);
            setTitle('');
            setMessage('');
            setIsSending(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 4000);
        }, 800);
    };

    const getTypeColor = (t) => {
        switch(t) {
            case 'critical': return 'text-rose-600 bg-rose-50 border-rose-200';
            case 'directive': return 'text-blue-600 bg-blue-50 border-blue-200';
            case 'report': return 'text-amber-600 bg-amber-50 border-amber-200';
            default: return 'text-slate-600 bg-slate-50 border-slate-200';
        }
    };

    const getTypeIcon = (t) => {
        switch(t) {
            case 'critical': return <ShieldAlert className="w-4 h-4" />;
            case 'directive': return <FileText className="w-4 h-4" />;
            case 'report': return <MessageSquare className="w-4 h-4" />;
            default: return <FileText className="w-4 h-4" />;
        }
    };

    const formatDate = (isoStr) => {
        const date = new Date(isoStr);
        return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year:'numeric', hour: '2-digit', minute:'2-digit' });
    };

    return (
        <div className="bg-[#f4f7fc] min-h-screen font-sans relative pb-10">
            <div className="p-6 lg:p-10 max-w-[1400px] mx-auto">
                
                {/* Header Section */}
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-6 rounded-[2rem] shadow-[0_10px_30px_rgba(15,23,42,0.03)] border border-slate-100">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter text-slate-900 flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-[#0055A4] to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/30 text-white">
                                <Send className="w-8 h-8" />
                            </div>
                            Directives & Alertes DG
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium text-lg ml-2">Centre de communication descendante (DG ➔ Zones ➔ Unités)</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* LEFT COMPOSE MODULE */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white rounded-[2rem] p-8 border border-white shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
                            
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-8 flex items-center gap-3 relative z-10">
                                <span className="p-2 bg-blue-50 text-[#0055A4] rounded-xl"><FileText className="w-6 h-6" /></span>
                                Composer une Directive
                            </h2>

                            {showSuccess && (
                                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-700 animate-in fade-in slide-in-from-top-4">
                                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-sm">Message transmis avec succès!</h4>
                                        <p className="text-xs opacity-80">La directive a été poussée vers les destinataires sélectionnés.</p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSend} className="space-y-6 relative z-10">
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Type */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Type de Message</label>
                                        <div className="relative">
                                            <select 
                                                value={type}
                                                onChange={(e) => setType(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-slate-700 shadow-sm appearance-none outline-none focus:ring-2 focus:ring-[#8DC63F]/50 focus:border-[#8DC63F] transition-all"
                                            >
                                                <option value="directive">Directive Officielle DG</option>
                                                <option value="critical">Alerte Critique (Rouge)</option>
                                                <option value="report">Demande de Rapport/Bilan</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    
                                    {/* Target */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Destinataires</label>
                                        <div className="relative">
                                            <select 
                                                value={target}
                                                onChange={(e) => setTarget(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-[#0055A4] shadow-sm appearance-none outline-none focus:ring-2 focus:ring-[#8DC63F]/50 focus:border-[#8DC63F] transition-all"
                                            >
                                                <optgroup label="Diffusion Nationale">
                                                    <option value="all">Toutes les Zones (National)</option>
                                                </optgroup>
                                                <optgroup label="Zones Spécifiques">
                                                    <option value="Zone Alger">Direction Zone Alger</option>
                                                    <option value="Zone Oran">Direction Zone Oran</option>
                                                    <option value="Zone Constantine">Direction Zone Constantine</option>
                                                    <option value="Zone Ouargla">Direction Zone Ouargla</option>
                                                </optgroup>
                                                <optgroup label="Unités Critiques">
                                                    <option value="Unité Alger">Unité Alger</option>
                                                    <option value="Unité Oran">Unité Oran</option>
                                                </optgroup>
                                            </select>
                                            <Map className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                {/* Subject */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Objet</label>
                                    <input 
                                        type="text" 
                                        placeholder="Ex: Refonte du planning de curage saisonnier"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-slate-800 shadow-sm outline-none focus:ring-2 focus:ring-[#0055A4]/30 focus:border-[#0055A4] transition-all"
                                    />
                                </div>

                                {/* Body */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Corps de la directive</label>
                                    <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#0055A4]/30 focus-within:border-[#0055A4] transition-all">
                                        <textarea 
                                            rows={6}
                                            placeholder="Rédigez le contenu détaillé de la note ou de l'alerte ici..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            className="w-full bg-slate-50 p-4 font-medium text-slate-700 outline-none resize-none"
                                        />
                                        <div className="bg-white border-t border-slate-200 p-3 flex justify-between items-center bg-slate-50/50">
                                            <button type="button" className="p-2 text-slate-400 hover:text-[#0055A4] hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold">
                                                <Paperclip className="w-4 h-4" />
                                                <span className="hidden sm:inline">Joindre un Fichier (PDF/Excel)</span>
                                            </button>
                                            <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{message.length}/1000</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Submit */}
                                <div className="pt-4 flex justify-end">
                                    <button 
                                        type="submit"
                                        disabled={!title || !message || isSending}
                                        className="bg-gradient-to-r from-[#0055A4] to-blue-600 hover:from-blue-600 hover:to-indigo-600 text-white px-8 py-3.5 rounded-xl font-black tracking-wide shadow-lg shadow-blue-500/30 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1"
                                    >
                                        {isSending ? (
                                            <>
                                                <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></div>
                                                Transmission...
                                            </>
                                        ) : (
                                            <>
                                                Envoyer à {target === 'all' ? 'Toutes les Zones' : target}
                                                <Send className="w-5 h-5" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT HISTORY MODULE */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white rounded-[2rem] p-8 border border-white shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden h-full">
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-8 flex items-center gap-3 relative z-10 border-b border-slate-100 pb-4">
                                Historique des Diffusions
                            </h2>

                            <div className="space-y-5 relative z-10">
                                {history.map((item) => (
                                    <div key={item.id} className="group p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-slate-200 transition-all">
                                        
                                        <div className="flex items-start justify-between mb-3">
                                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getTypeColor(item.type)}`}>
                                                {getTypeIcon(item.type)}
                                                {item.type === 'critical' ? 'Alerte' : item.type === 'directive' ? 'Directive' : 'Demande'}
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-widest">
                                                <Clock className="w-3 h-3" />
                                                {formatDate(item.date)}
                                            </div>
                                        </div>

                                        <h3 className="font-black text-slate-800 text-sm mb-2 group-hover:text-[#0055A4] transition-colors line-clamp-2">
                                            {item.title}
                                        </h3>
                                        
                                        <p className="text-slate-500 text-xs font-medium leading-relaxed mb-4 line-clamp-3">
                                            {item.message}
                                        </p>

                                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                                            <div className="font-bold flex items-center gap-2 text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
                                                <Building2 className="w-3.5 h-3.5 text-[#0055A4]" />
                                                {item.target}
                                            </div>
                                            <div className="font-bold text-emerald-600 flex items-center gap-1.5">
                                                <Activity className="w-3.5 h-3.5" />
                                                {item.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {history.length === 0 && (
                                    <div className="text-center py-10 opacity-50">
                                        <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                        <p className="font-bold text-slate-400 uppercase tracking-widest text-sm">Aucun historique de diffusion</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
