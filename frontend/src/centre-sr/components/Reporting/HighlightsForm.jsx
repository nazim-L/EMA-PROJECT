import React, { useState, useEffect } from 'react';
import apiSr from '../../../api/axios-sr';
import { Save, Plus, Trash2, Home, Shuffle, Archive, Hammer, Briefcase } from 'lucide-react';

const HighlightsForm = ({ month, year }) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Lists state
    const [transferred, setTransferred] = useState([]);
    const [declassed, setDeclassed] = useState([]);
    const [relocated, setRelocated] = useState([]);
    const [rehabilitation, setRehabilitation] = useState([]); // [{sr_name: '', organism: ''}]

    // Input States for adding
    const [newTransferred, setNewTransferred] = useState('');
    const [newDeclassed, setNewDeclassed] = useState('');
    const [newRelocated, setNewRelocated] = useState('');
    const [newRehab, setNewRehab] = useState({ sr_name: '', organism: '' });

    useEffect(() => {
        fetchHighlights();
    }, [month, year]);

    const fetchHighlights = async () => {
        setLoading(true);
        try {
            const response = await apiSr.get(`/monthly-report?month=${month}&year=${year}`);
            const data = response.data.data.highlights || {};

            setTransferred(data.transferred_srs || []);
            setDeclassed(data.declassed_srs || []);
            setRelocated(data.relocated_srs || []);
            setRehabilitation(data.rehabilitation_data || []);
        } catch (error) {
            console.error("Error fetching highlights", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = (listName) => {
        if (listName === 'transferred' && newTransferred.trim()) {
            setTransferred([...transferred, newTransferred]);
            setNewTransferred('');
        }
        if (listName === 'declassed' && newDeclassed.trim()) {
            setDeclassed([...declassed, newDeclassed]);
            setNewDeclassed('');
        }
        if (listName === 'relocated' && newRelocated.trim()) {
            setRelocated([...relocated, newRelocated]);
            setNewRelocated('');
        }
        if (listName === 'rehabilitation' && newRehab.sr_name.trim() && newRehab.organism.trim()) {
            setRehabilitation([...rehabilitation, { ...newRehab }]);
            setNewRehab({ sr_name: '', organism: '' });
        }
    };

    const handleRemoveItem = (listName, index) => {
        if (listName === 'transferred') setTransferred(transferred.filter((_, i) => i !== index));
        if (listName === 'declassed') setDeclassed(declassed.filter((_, i) => i !== index));
        if (listName === 'relocated') setRelocated(relocated.filter((_, i) => i !== index));
        if (listName === 'rehabilitation') setRehabilitation(rehabilitation.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                month,
                year,
                transferred_srs: transferred,
                declassed_srs: declassed,
                relocated_srs: relocated,
                rehabilitation_data: rehabilitation
            };

            await apiSr.post('/highlights', payload);
            alert("Faits marquants enregistrés avec succès !");
        } catch (error) {
            console.error("Error saving highlights", error);
            alert("Erreur lors de l'enregistrement.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Header */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                        <span className="w-2 h-8 bg-amber-500 rounded-full" />
                        <Briefcase className="w-6 h-6 text-amber-500" />
                        Faits Marquants & Mouvements SR
                    </h3>
                    <p className="text-slate-400 text-sm mt-1 ml-5">
                        Renseignez les changements administratifs et travaux de réhabilitation.
                    </p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-8 py-4 bg-amber-500 text-white font-black rounded-xl hover:bg-amber-600 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 disabled:opacity-50"
                >
                    {saving ? 'Enregistrement...' : <> <Save className="w-5 h-5" /> Enregistrer </>}
                </button>
            </div>

            {/* Grid Layout matching the User's Image Columns */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

                {/* Column 1: SR Transférées */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-4 text-[#004d40]">
                        <Shuffle className="w-5 h-5" />
                        <h4 className="font-black text-sm uppercase tracking-widest">SR Transférées</h4>
                    </div>

                    <div className="flex-1 space-y-2 mb-4">
                        {transferred.map((item, index) => (
                            <div key={index} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 group">
                                <span className="font-bold text-slate-700 text-sm">{item}</span>
                                <button onClick={() => handleRemoveItem('transferred', index)} className="text-slate-300 hover:text-red-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        {transferred.length === 0 && <p className="text-slate-300 text-xs italic text-center py-4">Aucune SR transférée.</p>}
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-amber-500"
                            placeholder="Nom SR..."
                            value={newTransferred}
                            onChange={(e) => setNewTransferred(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem('transferred')}
                        />
                        <button onClick={() => handleAddItem('transferred')} className="bg-amber-100 text-amber-600 p-2 rounded-xl hover:bg-amber-200 transition-colors">
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Column 2: SR Déclassées */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-4 text-red-600">
                        <Archive className="w-5 h-5" />
                        <h4 className="font-black text-sm uppercase tracking-widest">SR Déclassées</h4>
                    </div>

                    <div className="flex-1 space-y-2 mb-4">
                        {declassed.map((item, index) => (
                            <div key={index} className="flex justify-between items-center bg-red-50 p-3 rounded-xl border border-red-100 group">
                                <span className="font-bold text-slate-700 text-sm">{item}</span>
                                <button onClick={() => handleRemoveItem('declassed', index)} className="text-slate-300 hover:text-red-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        {declassed.length === 0 && <p className="text-slate-300 text-xs italic text-center py-4">Aucune SR déclassée.</p>}
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-red-500"
                            placeholder="Nom SR..."
                            value={newDeclassed}
                            onChange={(e) => setNewDeclassed(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem('declassed')}
                        />
                        <button onClick={() => handleAddItem('declassed')} className="bg-red-100 text-red-600 p-2 rounded-xl hover:bg-red-200 transition-colors">
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Column 3: SR Délocalisées */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-4 text-blue-600">
                        <Home className="w-5 h-5" />
                        <h4 className="font-black text-sm uppercase tracking-widest">SR Délocalisées</h4>
                    </div>

                    <div className="flex-1 space-y-2 mb-4">
                        {relocated.map((item, index) => (
                            <div key={index} className="flex justify-between items-center bg-blue-50 p-3 rounded-xl border border-blue-100 group">
                                <span className="font-bold text-slate-700 text-sm">{item}</span>
                                <button onClick={() => handleRemoveItem('relocated', index)} className="text-slate-300 hover:text-red-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        {relocated.length === 0 && <p className="text-slate-300 text-xs italic text-center py-4">Aucune SR délocalisée.</p>}
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-blue-500"
                            placeholder="Nom SR..."
                            value={newRelocated}
                            onChange={(e) => setNewRelocated(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem('relocated')}
                        />
                        <button onClick={() => handleAddItem('relocated')} className="bg-blue-100 text-blue-600 p-2 rounded-xl hover:bg-blue-200 transition-colors">
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Column 4: Réhabilitation (Paired) */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex flex-col h-full md:col-span-1">
                    <div className="flex items-center gap-2 mb-4 text-purple-600">
                        <Hammer className="w-5 h-5" />
                        <h4 className="font-black text-sm uppercase tracking-widest">Réhabilitation</h4>
                    </div>

                    <div className="flex-1 space-y-2 mb-4 max-h-[300px] overflow-y-auto">
                        {rehabilitation.map((item, index) => (
                            <div key={index} className="bg-purple-50 p-3 rounded-xl border border-purple-100 group relative">
                                <div className="font-bold text-slate-800 text-sm mb-1">{item.sr_name}</div>
                                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Par: {item.organism}</div>
                                <button onClick={() => handleRemoveItem('rehabilitation', index)} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        {rehabilitation.length === 0 && <p className="text-slate-300 text-xs italic text-center py-4">Aucune réhabilitation en cours.</p>}
                    </div>

                    <div className="space-y-2 bg-purple-50/50 p-3 rounded-xl border border-purple-100">
                        <input
                            type="text"
                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold outline-none focus:border-purple-500"
                            placeholder="Nom SR..."
                            value={newRehab.sr_name}
                            onChange={(e) => setNewRehab({ ...newRehab, sr_name: e.target.value })}
                        />
                        <input
                            type="text"
                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold outline-none focus:border-purple-500"
                            placeholder="Organisme..."
                            value={newRehab.organism}
                            onChange={(e) => setNewRehab({ ...newRehab, organism: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem('rehabilitation')}
                        />
                        <button onClick={() => handleAddItem('rehabilitation')} className="w-full bg-purple-100 text-purple-600 p-2 rounded-lg hover:bg-purple-200 transition-colors flex justify-center">
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default HighlightsForm;
