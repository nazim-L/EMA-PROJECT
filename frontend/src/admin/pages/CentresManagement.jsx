import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Activity, 
  Layers,
  X,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  User as UserIcon,
  Lock,
  Mail
} from 'lucide-react';

const CentresManagement = () => {
  const [centres, setCentres] = useState([]);
  const [unites, setUnites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCentre, setCurrentCentre] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', code: '', unite_id: '', commune: '',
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
      const [centresRes, unitesRes] = await Promise.all([
        apiAdmin.get('/centres'),
        apiAdmin.get('/unites')
      ]);
      setCentres(centresRes.data.data || centresRes.data);
      setUnites(unitesRes.data.data || unitesRes.data);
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

  const handleOpenModal = (centre = null) => {
    if (centre) {
      setCurrentCentre(centre);
      setFormData({ 
        name: centre.name, 
        code: centre.code, 
        unite_id: centre.unite_id, 
        commune: centre.commune || '' 
      });
    } else {
      setCurrentCentre(null);
      setFormData({ name: '', code: '', unite_id: unites[0]?.id || '', commune: '', user_name: '', user_email: '', user_password: '' });
      setShowUserFields(false);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentCentre) {
        await apiAdmin.put(`/centres/${currentCentre.id}`, formData);
        showNotification('success', 'Centre mis à jour.');
      } else {
        await apiAdmin.post('/centres', formData);
        showNotification('success', 'Nouveau centre créé.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce centre ?')) return;
    try {
      await apiAdmin.delete(`/centres/${id}`);
      showNotification('success', 'Centre supprimé.');
      fetchData();
    } catch (error) {
      showNotification('error', 'Erreur lors de la suppression.');
    }
  };

  const filteredCentres = Array.isArray(centres) ? centres.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Activity className="text-emerald-600" size={24} />
            Gestion des Centres
          </h2>
          <p className="text-slate-500 text-sm font-medium">Contrôlez les centres opérationnels de l'ONA.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-emerald-200 transition-all flex items-center gap-2 active:scale-95">
          <Plus size={18} /> Nouveau Centre
        </button>
      </div>

      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Rechercher par nom..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left order-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Centre</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unité Parente</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="3" className="px-8 py-12 text-center text-slate-400">Chargement...</td></tr>
              ) : filteredCentres.length === 0 ? (
                <tr><td colSpan="3" className="px-8 py-12 text-center text-slate-400">Aucun résultat.</td></tr>
              ) : filteredCentres.map((centre) => (
                <tr key={centre.id} className="hover:bg-emerald-50/20 transition-colors">
                  <td className="px-8 py-5">
                    <p className="font-bold text-slate-900">{centre.name}</p>
                    <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wide">{centre.code}</p>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-600 font-medium">
                    <div className="flex items-center gap-2">
                       <Layers size={14} className="text-slate-400" />
                       {centre.unite?.name || 'N/A'}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400">
                        <button onClick={() => handleOpenModal(centre)} className="p-2 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"><Edit2 size={18} /></button>
                        <button onClick={() => handleDelete(centre.id)} className="p-2 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                      </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden">
            <h3 className="p-8 border-b border-slate-100 text-xl font-black text-slate-900">{currentCentre ? 'Modifier' : 'Nouveau'} Centre</h3>
            <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Unité Parente</label>
                <div className="relative">
                  <select required value={formData.unite_id} onChange={(e) => setFormData({...formData, unite_id: e.target.value})} className="w-full appearance-none bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm outline-none font-bold">
                    <option value="">Choisir une Unité</option>
                    {unites.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Nom du Centre</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm outline-none font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Code</label>
                <input required type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm outline-none font-mono font-bold" />
              </div>

              {!currentCentre && (
                <div className="pt-4 border-t border-slate-50">
                   <button 
                    type="button" 
                    onClick={() => setShowUserFields(!showUserFields)}
                    className="flex items-center justify-between w-full p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all"
                   >
                     <div className="flex items-center gap-3">
                        <UserIcon size={18} className="text-emerald-600" />
                        <span className="text-sm font-bold text-slate-700">Administrateur Centre ?</span>
                     </div>
                     <ChevronDown size={16} className={`text-slate-400 transition-transform ${showUserFields ? 'rotate-180' : ''}`} />
                   </button>

                   {showUserFields && (
                     <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Nom complet</label>
                          <input 
                            type="text" 
                            value={formData.user_name}
                            onChange={(e) => setFormData({...formData, user_name: e.target.value})}
                            placeholder="Nom de l'agent"
                            className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 px-4 text-sm outline-none font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email / ID</label>
                          <div className="relative">
                            <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input 
                              type="email" 
                              value={formData.user_email}
                              onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                              placeholder="centre@ona.dz"
                              className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 pl-10 pr-4 text-sm outline-none font-medium"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Mot de passe</label>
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

              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-black text-sm transition-all active:scale-95 mt-4">Enregistrer</button>
            </form>
          </div>
        </div>
      )}

      {notification && (
        <div className={`fixed bottom-8 right-8 z-[110] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl ${notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'} text-white`}>
          <CheckCircle2 size={20} />
          <span className="font-bold text-sm">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default CentresManagement;
