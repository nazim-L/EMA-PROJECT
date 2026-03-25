import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Database, 
  Layers,
  X,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  User as UserIcon,
  Lock,
  Mail
} from 'lucide-react';

const CentresSrManagement = () => {
  const [centresSr, setCentresSr] = useState([]);
  const [unites, setUnites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSr, setCurrentSr] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', code: '', unite_id: '', location: '',
    user_name: '', user_email: '', user_password: ''
  });
  const [showUserFields, setShowUserFields] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [srRes, unitesRes] = await Promise.all([
        apiAdmin.get('/centres-sr'),
        apiAdmin.get('/unites')
      ]);
      setCentresSr(srRes.data.data || srRes.data);
      setUnites(unitesRes.data.data || unitesRes.data);
    } catch (error) {
      showNotification('error', 'Erreur.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (sr = null) => {
    if (sr) {
      setCurrentSr(sr);
      setFormData({ name: sr.name, code: sr.code, unite_id: sr.unite_id, location: sr.location || '' });
    } else {
      setCurrentSr(null);
      setFormData({ name: '', code: '', unite_id: unites[0]?.id || '', location: '', user_name: '', user_email: '', user_password: '' });
      setShowUserFields(false);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentSr) {
        await apiAdmin.put(`/centres-sr/${currentSr.id}`, formData);
        showNotification('success', 'SR mis à jour.');
      } else {
        await apiAdmin.post('/centres-sr', formData);
        showNotification('success', 'Nouveau SR créé.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      showNotification('error', 'Erreur fatale.');
    }
  };

  const filtered = Array.isArray(centresSr) ? centresSr.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Database className="text-amber-600" size={24} />
            Stations de Relevage (SR)
          </h2>
          <p className="text-slate-500 text-sm font-medium">Gérez l'infrastructure des stations de relevage par unité.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-amber-200 transition-all flex items-center gap-2 active:scale-95">
          <Plus size={18} /> Nouveau Centre SR
        </button>
      </div>

      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Filtrer les stations SR..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm outline-none" />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/50">
            <tr>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Code SR</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Désignation</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unité</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 uppercase tracking-tight font-bold text-xs">
            {loading ? (
              <tr><td colSpan="4" className="text-center py-12">Chargement...</td></tr>
            ) : filtered.map(sr => (
              <tr key={sr.id} className="hover:bg-amber-50/20">
                <td className="px-8 py-5 font-mono text-amber-700">{sr.code}</td>
                <td className="px-8 py-5 text-slate-900">{sr.name}</td>
                <td className="px-8 py-5 text-slate-500 font-medium">{sr.unite?.name || 'N/A'}</td>
                <td className="px-8 py-5 text-right">
                   <div className="flex justify-end gap-2 text-slate-400">
                    <button onClick={() => handleOpenModal(sr)} className="p-2 hover:text-amber-600 transition-all"><Edit2 size={16} /></button>
                    <button className="p-2 hover:text-red-600 transition-all"><Trash2 size={16} /></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl relative z-10 p-8 space-y-6 max-h-[85vh] overflow-y-auto scrollbar-hide">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black">{currentSr ? 'Modifier' : 'Nouveau'} SR</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-all text-slate-400">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
               <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Unité Responsable</label>
                  <select value={formData.unite_id} onChange={(e) => setFormData({...formData, unite_id: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 outline-none font-bold text-sm">
                    {unites.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
               </div>
               <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Nom SR</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 outline-none font-bold text-sm" />
               </div>
               <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Code Unique</label>
                  <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 outline-none font-mono font-bold text-sm" />
               </div>

               {!currentSr && (
                <div className="pt-4 border-t border-slate-50">
                   <button 
                    type="button" 
                    onClick={() => setShowUserFields(!showUserFields)}
                    className="flex items-center justify-between w-full p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-amber-700"
                   >
                     <div className="flex items-center gap-3 font-bold text-sm">
                        <UserIcon size={18} />
                        <span>Compte pour ce SR ?</span>
                     </div>
                     <ChevronDown size={16} className={`transition-transform ${showUserFields ? 'rotate-180' : ''}`} />
                   </button>

                   {showUserFields && (
                     <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Responsable SR</label>
                          <input 
                            type="text" 
                            value={formData.user_name}
                            onChange={(e) => setFormData({...formData, user_name: e.target.value})}
                            placeholder="Nom de l'agent"
                            className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 px-4 text-sm outline-none font-medium"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Email / ID</label>
                          <div className="relative">
                            <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input 
                              type="email" 
                              value={formData.user_email}
                              onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                              placeholder="sr@ona.dz"
                              className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 pl-10 pr-4 text-sm outline-none font-medium"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Mot de passe</label>
                          <div className="relative">
                            <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input 
                              type="password" 
                              value={formData.user_password}
                              onChange={(e) => setFormData({...formData, user_password: e.target.value})}
                              placeholder="••••••••"
                              className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 pl-10 pr-4 text-sm outline-none font-medium"
                            />
                          </div>
                        </div>
                     </div>
                   )}
                </div>
              )}
            </div>
            <button onClick={handleSubmit} className="w-full bg-amber-600 text-white py-4 rounded-xl font-black shadow-lg shadow-amber-200 active:scale-95 transition-all">Enregistrer</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentresSrManagement;
