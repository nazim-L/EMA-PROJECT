import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Layers, 
  Map,
  X,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  User as UserIcon,
  Lock,
  Mail
} from 'lucide-react';

const UnitesManagement = () => {
  const [unites, setUnites] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUnite, setCurrentUnite] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', code: '', zone_id: '', wilaya: '',
    user_name: '', user_email: '', user_password: '',
    sr_names: ''
  });
  const [showUserFields, setShowUserFields] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [unitesRes, zonesRes] = await Promise.all([
        apiAdmin.get('/unites'),
        apiAdmin.get('/zones')
      ]);
      setUnites(unitesRes.data.data || unitesRes.data);
      setZones(zonesRes.data.data || zonesRes.data);
    } catch (error) {
      showNotification('error', 'Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (unite = null) => {
    if (unite) {
      setCurrentUnite(unite);
      setFormData({ 
        name: unite.name, 
        code: unite.code, 
        zone_id: unite.zone_id, 
        wilaya: unite.wilaya || '' 
      });
    } else {
      setCurrentUnite(null);
      setFormData({ name: '', code: '', zone_id: zones[0]?.id || '', wilaya: '', user_name: '', user_email: '', user_password: '', sr_names: '' });
      setShowUserFields(false);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentUnite) {
        await apiAdmin.put(`/unites/${currentUnite.id}`, formData);
        showNotification('success', 'Unité mise à jour.');
      } else {
        await apiAdmin.post('/unites', formData);
        showNotification('success', 'Nouvelle unité créée.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur lors de l’enregistrement.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous supprimer cette unité ?')) return;
    try {
      await apiAdmin.delete(`/unites/${id}`);
      showNotification('success', 'Unité supprimée.');
      fetchData();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur lors de la suppression.');
    }
  };

  const filteredUnites = Array.isArray(unites) ? unites.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Layers className="text-indigo-600" size={24} />
            Gestion des Unités
          </h2>
          <p className="text-slate-500 text-sm font-medium">Gérez les unités rattachées aux zones géographiques.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 active:scale-95"
        >
          <Plus size={18} />
          Nouvelle Unité
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher une unité (Nom, Code...)" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
          />
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold uppercase tracking-tighter whitespace-nowrap">
          <Layers size={14} />
          {filteredUnites.length} Unités
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unité</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Zone Parente</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impact</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="4" className="px-8 py-12 text-center text-slate-400">Chargement...</td></tr>
              ) : filteredUnites.length === 0 ? (
                <tr><td colSpan="4" className="px-8 py-12 text-center text-slate-400">Aucune unité trouvée.</td></tr>
              ) : filteredUnites.map((unite) => (
                <tr key={unite.id} className="hover:bg-indigo-50/20 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                       <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-500 rounded border border-slate-200 uppercase tracking-tighter">{unite.code}</span>
                       <p className="font-bold text-slate-900">{unite.name}</p>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Map size={14} className="text-slate-400" />
                      <span className="text-sm font-medium">{unite.zone?.name || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-tighter">
                       <span className="text-slate-400 font-medium">Centres:</span>
                       <span className="bg-indigo-100 text-indigo-700 px-2 rounded-lg">{unite.centres_count || 0}</span>
                       <span className="text-slate-400 font-medium ml-2">SRs:</span>
                       <span className="bg-amber-100 text-amber-700 px-2 rounded-lg">{unite.centre_srs_count || 0}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400">
                        <button onClick={() => handleOpenModal(unite)} className="p-2 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Edit2 size={18} /></button>
                        <button onClick={() => handleDelete(unite.id)} className="p-2 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                      </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <h3 className="p-8 border-b border-slate-100 text-xl font-black text-slate-900">
              {currentUnite ? 'Modifier l’Unité' : 'Nouvelle Unité'}
            </h3>
            <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Zone Parente</label>
                <div className="relative">
                  <select 
                    required
                    value={formData.zone_id}
                    onChange={(e) => setFormData({...formData, zone_id: e.target.value})}
                    className="w-full appearance-none bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none font-bold"
                  >
                    <option value="">Sélectionner une Zone</option>
                    {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Nom de l’Unité</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Code</label>
                <input required type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none font-mono font-bold" />
              </div>
              {!currentUnite && (
                <>
                  <div className="space-y-2 text-amber-600 bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
                    <label className="text-[10px] font-bold uppercase tracking-widest pl-1">Stations SR à créer (Optionnel)</label>
                    <textarea 
                      value={formData.sr_names} 
                      onChange={(e) => setFormData({...formData, sr_names: e.target.value})} 
                      placeholder="Ex: Station Nord&#10;Station Sud&#10;Station Est"
                      className="w-full bg-white border-none rounded-xl py-4 px-6 text-sm focus:ring-2 focus:ring-amber-500/20 transition-all outline-none font-medium min-h-[100px]"
                    />
                    <p className="text-[9px] font-medium opacity-70">Saisissez un nom par ligne pour créer les stations SR automáticamente.</p>
                  </div>
                  <div className="pt-4 border-t border-slate-50">
                   <button 
                    type="button" 
                    onClick={() => setShowUserFields(!showUserFields)}
                    className="flex items-center justify-between w-full p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all"
                   >
                     <div className="flex items-center gap-3">
                        <UserIcon size={18} className="text-indigo-600" />
                        <span className="text-sm font-bold text-slate-700">Responsable Unité ?</span>
                     </div>
                     <ChevronDown size={16} className={`text-slate-400 transition-transform ${showUserFields ? 'rotate-180' : ''}`} />
                   </button>

                   {showUserFields && (
                     <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Nom du responsable</label>
                          <input 
                            type="text" 
                            value={formData.user_name}
                            onChange={(e) => setFormData({...formData, user_name: e.target.value})}
                            placeholder="Nom complet"
                            className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 px-4 text-sm outline-none font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email</label>
                          <div className="relative">
                            <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input 
                              type="email" 
                              value={formData.user_email}
                              onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                              placeholder="unite@ona.dz"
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
                 </>
              )}

              <div className="pt-4">
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-indigo-200 transition-all active:scale-95">Valider</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed bottom-8 right-8 z-[110] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-right-8 ${notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'} text-white`}>
          {notification.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-bold text-sm">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default UnitesManagement;
