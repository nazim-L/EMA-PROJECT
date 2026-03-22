import React, { useState } from 'react';
import { 
    Send, FileText, AlertTriangle, MessageSquare, 
    CheckCircle, Building2, Clock, ChevronDown, 
    Paperclip, Activity, Radio
} from 'lucide-react';

const mockHistory = [
    {
        id: 1,
        type: 'critical',
        target: 'Centre Baraki',
        date: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
        title: 'Déversement Non Contrôlé',
        message: 'Intervention d\'urgence requise au niveau du réseau principal. Signaler l\'état sous 2 heures.',
        status: 'Reçu'
    },
    {
        id: 2,
        type: 'directive',
        target: 'Tous les Centres & Centre SR',
        date: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        title: 'Mise à jour Saisie Quotidienne',
        message: 'Les données quotidiennes doivent être validées et soumises avant 17h30 chaque jour.',
        status: 'Lu par 5/6'
    },
    {
        id: 3,
        type: 'report',
        target: 'Centre SR Arzew',
        date: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        title: 'Rapport Arrêt Pompe P3',
        message: 'Fournir le rapport technique complet sur l\'arrêt de la pompe P3 et les délais de remise en service.',
        status: 'Répondu'
    }
];

export default function UniteRapports() {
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
            setHistory([{
                id: Date.now(),
                type,
                target: target === 'all' ? 'Tous les Centres & Centre SR' : target,
                date: new Date().toISOString(),
                title,
                message,
                status: 'Envoyé'
            }, ...history]);
            setTitle('');
            setMessage('');
            setIsSending(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 4000);
        }, 800);
    };

    const getTypeColor = (t) => ({
        critical: 'text-rose-600 bg-rose-50 border-rose-200',
        directive: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        report: 'text-amber-600 bg-amber-50 border-amber-200'
    }[t] || 'text-slate-600 bg-slate-50 border-slate-200');

    const getTypeIcon = (t) => ({
        critical: <AlertTriangle className="w-4 h-4" />,
        directive: <FileText className="w-4 h-4" />,
        report: <MessageSquare className="w-4 h-4" />
    }[t] || <FileText className="w-4 h-4" />);

    const formatDate = (isoStr) => new Date(isoStr).toLocaleDateString('fr-FR', { 
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });

    return (
        <div className="bg-slate-50 min-h-screen pb-10">
            <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">

                {/* Header */}
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-slate-900 flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg shadow-emerald-500/30 text-white">
                                <Send className="w-7 h-7" />
                            </div>
                            Directives & Alertes
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium ml-2">Communication descendante (Unité ➔ Centres ➔ Centre SR)</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* LEFT: COMPOSE */}
                    <div className="lg:col-span-7">
                        <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
                            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
                                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><FileText className="w-5 h-5" /></span>
                                Composer un Message
                            </h2>

                            {showSuccess && (
                                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-700">
                                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-sm">Transmis avec succès!</h4>
                                        <p className="text-xs opacity-80">La directive a été poussée vers les destinataires.</p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSend} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Type</label>
                                        <div className="relative">
                                            <select value={type} onChange={e => setType(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-slate-700 appearance-none outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all">
                                                <option value="directive">Directive Officielle</option>
                                                <option value="critical">Alerte Critique (Rouge)</option>
                                                <option value="report">Demande de Rapport</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Destinataire</label>
                                        <div className="relative">
                                            <select value={target} onChange={e => setTarget(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-emerald-700 appearance-none outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all">
                                                <optgroup label="Diffusion Globale">
                                                    <option value="all">Tous les Centres & Centre SR</option>
                                                </optgroup>
                                                <optgroup label="Centres d'Assainissement">
                                                    <option value="Centre Baraki">Centre Baraki</option>
                                                    <option value="Centre Rouiba">Centre Rouiba</option>
                                                    <option value="Centre Zéralda">Centre Zéralda</option>
                                                    <option value="Centre El Harrach">Centre El Harrach</option>
                                                </optgroup>
                                                <optgroup label="Centres SR (Stations de Relevage)">
                                                    <option value="Centre SR Arzew">Centre SR Arzew</option>
                                                    <option value="Centre SR Es Senia">Centre SR Es Senia</option>
                                                    <option value="Centre SR Baraki">Centre SR Baraki</option>
                                                </optgroup>
                                            </select>
                                            <Radio className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Objet</label>
                                    <input type="text" placeholder="Ex: Point de situation sur les interventions urgentes"
                                        value={title} onChange={e => setTitle(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all" />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Corps du message</label>
                                    <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/30 focus-within:border-emerald-500 transition-all">
                                        <textarea rows={5} placeholder="Rédigez votre directive ou demande ici..."
                                            value={message} onChange={e => setMessage(e.target.value)}
                                            className="w-full bg-slate-50 p-4 font-medium text-slate-700 outline-none resize-none" />
                                        <div className="bg-white border-t border-slate-200 p-3 flex justify-between items-center bg-slate-50/50">
                                            <button type="button" className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold">
                                                <Paperclip className="w-4 h-4" />
                                                <span className="hidden sm:inline">Joindre un fichier</span>
                                            </button>
                                            <span className="text-xs text-slate-400 font-bold">{message.length}/1000</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button type="submit" disabled={!title || !message || isSending}
                                        className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-teal-600 hover:to-emerald-700 text-white px-8 py-3.5 rounded-xl font-black tracking-wide shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5">
                                        {isSending ? (
                                            <>
                                                <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></div>
                                                Envoi...
                                            </>
                                        ) : (
                                            <>
                                                Envoyer à {target === 'all' ? 'Tous les Centres' : target}
                                                <Send className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT: HISTORY */}
                    <div className="lg:col-span-5">
                        <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm h-full">
                            <h2 className="text-xl font-black text-slate-800 tracking-tight mb-6 border-b border-slate-100 pb-4">
                                Historique des Diffusions
                            </h2>
                            <div className="space-y-4">
                                {history.map(item => (
                                    <div key={item.id} className="group p-4 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:shadow-md hover:border-slate-200 transition-all">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getTypeColor(item.type)}`}>
                                                {getTypeIcon(item.type)}
                                                {item.type === 'critical' ? 'Alerte' : item.type === 'directive' ? 'Directive' : 'Demande'}
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {formatDate(item.date)}
                                            </div>
                                        </div>
                                        <h3 className="font-black text-slate-800 text-sm mb-1.5 group-hover:text-emerald-700 transition-colors">{item.title}</h3>
                                        <p className="text-slate-500 text-xs leading-relaxed mb-3 line-clamp-2">{item.message}</p>
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                                            <div className="font-bold flex items-center gap-2 text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                                                <Building2 className="w-3 h-3 text-emerald-600" />
                                                {item.target}
                                            </div>
                                            <div className="font-bold text-emerald-600 flex items-center gap-1">
                                                <Activity className="w-3 h-3" />
                                                {item.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
