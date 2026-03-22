import React, { useState } from 'react';
import { 
    Send, FileText, AlertTriangle, MessageSquare, 
    CheckCircle, Building2, Clock, ChevronDown, 
    Paperclip, Activity
} from 'lucide-react';

const mockHistory = [
    {
        id: 1,
        type: 'critical',
        target: 'Unité Alger Est',
        date: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        title: 'Alerte Débordement SR',
        message: 'La station SR Baraki dépasse le seuil critique. Intervention immédiate requise.',
        status: 'Reçu'
    },
    {
        id: 2,
        type: 'directive',
        target: 'Toutes les Unités',
        date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        title: 'Mise à jour Protocole de Saisie',
        message: 'À compter de cette semaine, les saisies doivent être confirmées avant 18h chaque jour ouvrable.',
        status: 'Lu par 3/4'
    },
    {
        id: 3,
        type: 'report',
        target: 'Centre Rouiba',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        title: 'Demande de Bilan Collecte',
        message: 'Fournir le détail des volumes collectés pour la semaine 11 de 2026.',
        status: 'Répondu'
    }
];

export default function ZoneRapports() {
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
                type,
                target: target === 'all' ? 'Toutes les Unités' : target,
                date: new Date().toISOString(),
                title,
                message,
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
            case 'critical': return <AlertTriangle className="w-4 h-4" />;
            case 'directive': return <FileText className="w-4 h-4" />;
            case 'report': return <MessageSquare className="w-4 h-4" />;
            default: return <FileText className="w-4 h-4" />;
        }
    };

    const formatDate = (isoStr) => new Date(isoStr).toLocaleDateString('fr-FR', { 
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });

    return (
        <div className="bg-slate-50 min-h-screen font-sans pb-10">
            <div className="p-6 lg:p-10 max-w-[1400px] mx-auto">

                {/* Header */}
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-slate-900 flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/30 text-white">
                                <Send className="w-7 h-7" />
                            </div>
                            Directives & Alertes
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium ml-2">Communication descendante (Zone ➔ Unités ➔ Centres)</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* LEFT: COMPOSE */}
                    <div className="lg:col-span-7">
                        <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
                            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
                                <span className="p-2 bg-blue-50 text-blue-600 rounded-xl"><FileText className="w-5 h-5" /></span>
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
                                    {/* Type */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Type</label>
                                        <div className="relative">
                                            <select
                                                value={type}
                                                onChange={(e) => setType(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-slate-700 appearance-none outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                                            >
                                                <option value="directive">Directive Officielle</option>
                                                <option value="critical">Alerte Critique (Rouge)</option>
                                                <option value="report">Demande de Rapport</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Target */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Destinataire</label>
                                        <div className="relative">
                                            <select
                                                value={target}
                                                onChange={(e) => setTarget(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-blue-600 appearance-none outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                                            >
                                                <optgroup label="Diffusion Zone">
                                                    <option value="all">Toutes les Unités (Zone)</option>
                                                </optgroup>
                                                <optgroup label="Unités Spécifiques">
                                                    <option value="Unité Alger Est">Unité Alger Est</option>
                                                    <option value="Unité Alger Ouest">Unité Alger Ouest</option>
                                                    <option value="Unité Boumerdes">Unité Boumerdes</option>
                                                </optgroup>
                                                <optgroup label="Centres Spécifiques">
                                                    <option value="Centre Baraki">Centre Baraki</option>
                                                    <option value="Centre Rouiba">Centre Rouiba</option>
                                                    <option value="Centre Zéralda">Centre Zéralda</option>
                                                </optgroup>
                                            </select>
                                            <Building2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                {/* Subject */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Objet</label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Contrôle des points noirs signalés cette semaine"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                                    />
                                </div>

                                {/* Body */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Corps du message</label>
                                    <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/30 focus-within:border-blue-500 transition-all">
                                        <textarea
                                            rows={6}
                                            placeholder="Rédigez le contenu de votre directive ou alerte ici..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            className="w-full bg-slate-50 p-4 font-medium text-slate-700 outline-none resize-none"
                                        />
                                        <div className="bg-white border-t border-slate-200 p-3 flex justify-between items-center bg-slate-50/50">
                                            <button type="button" className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold">
                                                <Paperclip className="w-4 h-4" />
                                                <span className="hidden sm:inline">Joindre un fichier</span>
                                            </button>
                                            <span className="text-xs text-slate-400 font-bold">{message.length}/1000</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={!title || !message || isSending}
                                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-indigo-600 hover:to-blue-800 text-white px-8 py-3.5 rounded-xl font-black tracking-wide shadow-lg shadow-blue-500/30 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
                                    >
                                        {isSending ? (
                                            <>
                                                <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></div>
                                                Envoi...
                                            </>
                                        ) : (
                                            <>
                                                Envoyer à {target === 'all' ? 'Toutes les Unités' : target}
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
                                    <div key={item.id} className="group p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-slate-200 transition-all">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getTypeColor(item.type)}`}>
                                                {getTypeIcon(item.type)}
                                                {item.type === 'critical' ? 'Alerte' : item.type === 'directive' ? 'Directive' : 'Demande'}
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-widest">
                                                <Clock className="w-3 h-3" />
                                                {formatDate(item.date)}
                                            </div>
                                        </div>
                                        <h3 className="font-black text-slate-800 text-sm mb-1.5 group-hover:text-blue-600 transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="text-slate-500 text-xs font-medium leading-relaxed mb-3 line-clamp-2">
                                            {item.message}
                                        </p>
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                                            <div className="font-bold flex items-center gap-2 text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                                                <Building2 className="w-3 h-3 text-blue-600" />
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
