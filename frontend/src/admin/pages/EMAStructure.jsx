import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Map, 
  Layers, 
  Activity, 
  Database,
  ChevronRight,
  ArrowLeft,
  MoreVertical,
  AlertCircle,
  CheckCircle2,
  X,
  User as UserIcon,
  ChevronDown,
  Mail,
  Lock
} from 'lucide-react';

const EMAStructure = () => {
  // Navigation State
  const [currentLevel, setCurrentLevel] = useState('zones'); // zones, unites, centres, centres-sr
  const [parentContext, setParentContext] = useState(null); // { type, id, name }
  const [history, setHistory] = useState([]);

  // Data State
  const [data, setData] = useState([]);
  const [parents, setParents] = useState([]); // For dropdown selects
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchData();
  }, [currentLevel, parentContext]);

  const fetchData = async () => {
    try {
      setLoading(true);
      let url = `/${currentLevel}`;
      
      // Filter by parent if drill-down
      if (parentContext) {
        if (currentLevel === 'unites') url += `?zone_id=${parentContext.id}`;
        if (currentLevel === 'centres' || currentLevel === 'centres-sr') url += `?unite_id=${parentContext.id}`;
      }

      const response = await apiAdmin.get(url);
      setData(response.data.data || response.data);

      // Fetch potential parents for modals
      if (currentLevel === 'unites') {
        const pRes = await apiAdmin.get('/zones');
        setParents(pRes.data.data || pRes.data);
      } else if (currentLevel === 'centres' || currentLevel === 'centres-sr') {
        const pRes = await apiAdmin.get('/unites');
        setParents(pRes.data.data || pRes.data);
      }
    } catch (error) {
      showNotification('error', 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const drillDown = (item) => {
    const nextLevel = {
      'zones': 'unites',
      'unites': 'centres', // Default to centres, we can switch to sr later
    }[currentLevel];

    if (nextLevel) {
      setHistory([...history, { level: currentLevel, context: parentContext }]);
      setParentContext({ type: currentLevel, id: item.id, name: item.name });
      setCurrentLevel(nextLevel);
    }
  };

  const goBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setCurrentLevel(prev.level);
      setParentContext(prev.context);
      setHistory(history.slice(0, -1));
    } else {
        // Reset to top
        setCurrentLevel('zones');
        setParentContext(null);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditItem(item);
      setFormData({ ...item });
    } else {
      setEditItem(null);
      const initialForm = { name: '', code: '', user_email: '', user_password: '', sr_names: '' };
      // Zones require a dg_id — auto-set to the single DG
      if (currentLevel === 'zones') initialForm.dg_id = 1;
      if (parentContext) {
        if (currentLevel === 'unites') initialForm.zone_id = parentContext.id;
        if (currentLevel === 'centres' || currentLevel === 'centres-sr') initialForm.unite_id = parentContext.id;
      }
      setFormData(initialForm);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await apiAdmin.put(`/${currentLevel}/${editItem.id}`, formData);
        showNotification('success', 'Élément mis à jour.');
      } else {
        await apiAdmin.post(`/${currentLevel}`, formData);
        showNotification('success', 'Élément créé.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Submit error:', error.response?.data);
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        const firstError = Object.values(serverErrors).flat()[0];
        showNotification('error', firstError || 'Erreur de validation.');
      } else {
        showNotification('error', error.response?.data?.message || 'Action échouée.');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      await apiAdmin.delete(`/${currentLevel}/${id}`);
      showNotification('success', 'Supprimé avec succès.');
      fetchData();
    } catch (error) {
      showNotification('error', 'Erreur de suppression.');
    }
  };

  const getLevelInfo = () => {
    switch(currentLevel) {
      case 'zones': return { label: 'Zones', icon: <Map />, color: 'text-blue-600', bg: 'bg-blue-50' };
      case 'unites': return { label: 'Unités', icon: <Layers />, color: 'text-indigo-600', bg: 'bg-indigo-50' };
      case 'centres': return { label: 'Centres de Travail', icon: <Activity />, color: 'text-emerald-600', bg: 'bg-emerald-50' };
      case 'centres-sr': return { label: 'Stations de Relevage', icon: <Database />, color: 'text-amber-600', bg: 'bg-amber-50' };
      default: return { label: 'Structure', icon: <Layers />, color: 'text-slate-600', bg: 'bg-slate-50' };
    }
  };

  const info = getLevelInfo();

  const filteredData = Array.isArray(data) ? data.filter(d => 
    d.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.code?.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Dynamic Header & Breadcrumbs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
             {history.length > 0 && (
               <button onClick={goBack} className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400">
                 <ArrowLeft size={18} />
               </button>
             )}
             <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span>ONA EMA</span>
                {history.map((h, i) => (
                    <React.Fragment key={i}>
                        <ChevronRight size={10} />
                        <span>{h.context?.name || 'ADMIN'}</span>
                    </React.Fragment>
                ))}
                {parentContext && (
                    <>
                        <ChevronRight size={10} />
                        <span className="text-blue-600">{parentContext.name}</span>
                    </>
                )}
             </div>
          </div>
          <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <span className={info.color}>{info.icon}</span>
            {info.label}
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Gestion de la structure hiérarchique de l'organisme.</p>
        </div>
        
        <div className="flex items-center gap-3">
           {/* Level Switcher (Tabs) for level 2 */}
           {currentLevel.includes('centre') && (
               <div className="bg-slate-100 p-1 rounded-2xl flex mr-2">
                  <button 
                    onClick={() => setCurrentLevel('centres')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${currentLevel === 'centres' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Centres
                  </button>
                  <button 
                    onClick={() => setCurrentLevel('centres-sr')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${currentLevel === 'centres-sr' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Centres SR
                  </button>
               </div>
           )}
           <button 
             onClick={() => handleOpenModal()}
             className={`px-6 py-3 rounded-2xl font-bold text-sm shadow-lg transition-all flex items-center gap-2 active:scale-95 text-white ${currentLevel === 'zones' ? 'bg-blue-600' : currentLevel === 'unites' ? 'bg-indigo-600' : 'bg-emerald-600'}`}
           >
             <Plus size={18} />
             Ajouter
           </button>
        </div>
      </div>

      {/* Simplified Tools */}
      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, code, localisation..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-[1.5rem] py-4 pl-14 pr-6 text-sm focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all outline-none font-medium text-slate-700"
          />
        </div>
      </div>

      {/* Main List Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Identifiant</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Désignation</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Dépendance</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="4" className="px-8 py-20 text-center text-slate-400 font-bold animate-pulse uppercase tracking-widest">Initialisation...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan="4" className="px-8 py-20 text-center text-slate-300 font-medium">Aucune donnée disponible pour ce niveau.</td></tr>
              ) : filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-all group cursor-pointer hover:shadow-inner" onClick={() => drillDown(item)}>
                  <td className="px-8 py-6">
                    <span className="px-4 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-mono text-xs font-black shadow-sm group-hover:border-blue-200 transition-colors capitalize">
                      {item.code}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-extrabold text-slate-900 text-lg group-hover:text-blue-600 transition-colors uppercase tracking-tight">{item.name}</p>
                    <p className="text-xs text-slate-400 font-bold flex items-center gap-1">
                        {currentLevel === 'zones' && `${item.unites_count || 0} Unités rattachées`}
                        {currentLevel === 'unites' && `${item.centres_count || 0} Centres, ${item.centre_srs_count || 0} SRs`}
                        {currentLevel.includes('centre') && `Code: ${item.code}`}
                    </p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${info.bg} ${info.color}`}>
                           {currentLevel === 'zones' ? <Map size={14} /> : currentLevel === 'unites' ? <Layers size={14} /> : <Activity size={14} />}
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Rattaché à</p>
                            <p className="text-sm font-bold text-slate-700 leading-none">
                                {currentLevel === 'zones' ? 'Direction Générale' : parentContext?.name || (item.zone?.name || item.unite?.name || 'N/A')}
                            </p>
                        </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-3 text-slate-300 opacity-20 group-hover:opacity-100 transition-all">
                        <button onClick={() => handleOpenModal(item)} className="p-3 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"><Edit2 size={18} /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-3 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={18} /></button>
                        <button onClick={() => drillDown(item)} className="p-3 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-all ml-2 border border-transparent hover:border-slate-200"><ChevronRight size={20} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SHARED MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)}></div>
           <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300 border border-slate-100 max-h-[95vh] flex flex-col">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                 <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    {editItem ? 'Modifier' : 'Nouveau'} <span className={info.color}>{info.label.slice(0, -1)}</span>
                 </h3>
                 <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-all"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} autoComplete="off" className="p-8 space-y-6 overflow-y-auto">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2 underline decoration-blue-500 decoration-2 underline-offset-4">Désignation Officielle</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name || ''}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 px-6 text-base outline-none font-extrabold text-slate-900 placeholder-slate-300 transition-all shadow-inner"
                      placeholder="Saisissez le nom..."
                    />
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Référence Code</label>
                    <input 
                      required
                      type="text" 
                      value={formData.code || ''}
                      onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 px-6 text-base font-mono font-black text-blue-600 outline-none transition-all shadow-inner"
                      placeholder="EX: EMA_01"
                    />
                 </div>

                 {/* Parent Selection Dropdowns */}
                 {currentLevel === 'unites' && (
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Zone de Rattachement</label>
                        <select 
                            required
                            value={formData.zone_id || ''}
                            onChange={(e) => setFormData({...formData, zone_id: e.target.value})}
                            className="w-full appearance-none bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 px-6 text-base outline-none font-extrabold text-slate-900 shadow-inner transition-all"
                        >
                            <option value="" disabled>Sélectionnez une Zone...</option>
                            {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                     </div>
                 )}

                 {(currentLevel === 'centres' || currentLevel === 'centres-sr') && (
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Unité de Rattachement</label>
                        <select 
                            required
                            value={formData.unite_id || ''}
                            onChange={(e) => setFormData({...formData, unite_id: e.target.value})}
                            className="w-full appearance-none bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 px-6 text-base outline-none font-extrabold text-slate-900 shadow-inner transition-all"
                        >
                            <option value="" disabled>Sélectionnez une Unité...</option>
                            {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                     </div>
                 )}
                  {/* SR STATIONS CREATION (FOR UNITES) */}
                  {(currentLevel === 'unites' && !editItem) && (
                      <div className="space-y-2 text-amber-600 bg-amber-50/50 p-6 rounded-3xl border border-amber-100/50 my-6">
                        <div className="flex items-center gap-2 mb-2">
                           <Database size={16} />
                           <label className="text-[10px] font-black uppercase tracking-[0.2em]">Stations SR à créer (Optionnel)</label>
                        </div>
                        <textarea 
                          value={formData.sr_names || ''} 
                          onChange={(e) => setFormData({...formData, sr_names: e.target.value})} 
                          placeholder="Ex: Station Nord&#10;Station Sud&#10;Station Est"
                          className="w-full bg-white border-none rounded-2xl py-4 px-6 text-sm focus:ring-4 focus:ring-amber-500/10 transition-all outline-none font-bold min-h-[120px] shadow-sm"
                        />
                        <p className="text-[9px] font-bold opacity-60 ml-2">Saisissez un nom par ligne pour créer les stations SR automáticamente.</p>
                      </div>
                  )}

                 {/* ADMIN ACCOUNT CREATION (OPTIONAL) */}
                 {!editItem && (
                     <div className="pt-4 mt-2 border-t border-slate-100 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                           <UserIcon size={16} className={info.color} />
                           <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">Compte Administrateur</h4>
                           <span className="text-[9px] bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full font-bold ml-auto">Optionnel</span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Email de connexion</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input 
                                        type="email" 
                                        autoComplete="off"
                                        name="new_user_email"
                                        value={formData.user_email || ''}
                                        onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.2rem] py-3 pl-10 pr-4 text-sm outline-none font-bold text-slate-900 shadow-inner transition-all"
                                        placeholder="admin@ona.dz"
                                    />
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Mot de passe provisoire</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input 
                                        type="password" 
                                        autoComplete="new-password"
                                        name="new_user_password"
                                        value={formData.user_password || ''}
                                        onChange={(e) => setFormData({...formData, user_password: e.target.value})}
                                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.2rem] py-3 pl-10 pr-4 text-sm outline-none font-bold text-slate-900 shadow-inner transition-all"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </div>
                     </div>
                 )}

                 <button type="submit" className={`w-full py-4 mt-4 rounded-[1.5rem] text-white font-black text-lg shadow-xl shadow-inherit transition-all active:scale-95 space-y-0 ${currentLevel === 'zones' ? 'bg-blue-600' : currentLevel === 'unites' ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
                    {editItem ? 'Mettre à jour les données' : 'Confirmer la création'}
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* NOTIFICATION TOAST */}
      {notification && (
        <div className={`fixed bottom-12 left-1/2 -translate-x-1/2 z-[300] flex items-center gap-4 px-8 py-5 rounded-[2rem] shadow-2xl animate-in slide-in-from-bottom-12 duration-500 border border-white/20 backdrop-blur-xl ${
          notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          <span className="font-black text-base uppercase tracking-tight">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default EMAStructure;
