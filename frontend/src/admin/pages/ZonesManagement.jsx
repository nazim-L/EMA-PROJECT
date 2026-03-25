import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Map, 
  ChevronRight,
  MoreVertical,
  AlertCircle,
  CheckCircle2,
  X,
  User as UserIcon,
  Lock,
  Mail,
  ChevronDown
} from 'lucide-react';

const ZonesManagement = () => {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentZone, setCurrentZone] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', code: '', description: '', dg_id: 1,
    user_name: '', user_email: '', user_password: ''
  });
  const [showUserFields, setShowUserFields] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    try {
      setLoading(true);
      const response = await apiAdmin.get('/zones');
      setZones(response.data.data || response.data);
    } catch (error) {
      showNotification('error', 'Erreur lors du chargement des zones.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (zone = null) => {
    if (zone) {
      setCurrentZone(zone);
      setFormData({ name: zone.name, code: zone.code, description: zone.description || '', dg_id: zone.dg_id });
    } else {
      setCurrentZone(null);
      setFormData({ name: '', code: '', description: '', dg_id: 1, user_name: '', user_email: '', user_password: '' });
      setShowUserFields(false);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentZone) {
        await apiAdmin.put(`/zones/${currentZone.id}`, formData);
        showNotification('success', 'Zone mise à jour avec succès.');
      } else {
        await apiAdmin.post('/zones', formData);
        showNotification('success', 'Nouvelle zone créée avec succès.');
      }
      setIsModalOpen(false);
      fetchZones();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Une erreur est survenue.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette zone ?')) return;
    try {
      await apiAdmin.delete(`/zones/${id}`);
      showNotification('success', 'Zone supprimée.');
      fetchZones();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur lors de la suppression.');
    }
  };

  const filteredZones = Array.isArray(zones) ? zones.filter(z => 
    z.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    z.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Map className="text-blue-600" size={24} />
            Gestion des Zones
          </h2>
          <p className="text-slate-500 text-sm font-medium">Définissez les régions administratives principales de l'ONA.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-blue-200 transition-all flex items-center gap-2 active:scale-95"
        >
          <Plus size={18} />
          Nouvelle Zone
        </button>
      </div>

      {/* Search & Stats */}
      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom ou code..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
          />
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold whitespace-nowrap uppercase tracking-tighter">
          <Map size={14} />
          {filteredZones.length} Zones Total
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Code</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nom de la Zone</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unités</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                   <td colSpan="4" className="px-8 py-12 text-center text-slate-400 font-medium">Chargement des données...</td>
                </tr>
              ) : filteredZones.length === 0 ? (
                <tr>
                   <td colSpan="4" className="px-8 py-12 text-center text-slate-400 font-medium whitespace-pre">
                      <div className="flex flex-col items-center gap-2">
                        <AlertCircle size={40} className="text-slate-200" />
                        <span>Aucune zone trouvée.</span>
                      </div>
                   </td>
                </tr>
              ) : (
                filteredZones.map((zone) => (
                  <tr key={zone.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg font-mono text-xs font-bold border border-slate-200 uppercase tracking-wide">
                        {zone.code}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{zone.name}</p>
                      <p className="text-xs text-slate-400 truncate max-w-xs">{zone.description || 'Pas de description'}</p>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {zone.unites_count || 0}
                        </span>
                        <span className="text-xs text-slate-400 font-medium uppercase tracking-tighter">Unités rattachées</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleOpenModal(zone)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(zone.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">{currentZone ? 'Modifier la Zone' : 'Nouvelle Zone'}</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Nom de la Zone</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="EX: Zone Ouest"
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Code Unique</label>
                <input 
                  required
                  type="text" 
                  value={formData.code}
                  onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                  placeholder="EX: ZONE_W"
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none font-mono font-bold"
                />
              </div>

              {!currentZone && (
                <div className="pt-4 border-t border-slate-50">
                   <button 
                    type="button" 
                    onClick={() => setShowUserFields(!showUserFields)}
                    className="flex items-center justify-between w-full p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all"
                   >
                     <div className="flex items-center gap-3">
                        <UserIcon size={18} className="text-blue-600" />
                        <span className="text-sm font-bold text-slate-700">Créer un compte administrateur ?</span>
                     </div>
                     <ChevronDown size={16} className={`text-slate-400 transition-transform ${showUserFields ? 'rotate-180' : ''}`} />
                   </button>

                   {showUserFields && (
                     <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Nom de l'utilisateur</label>
                          <input 
                            type="text" 
                            value={formData.user_name}
                            onChange={(e) => setFormData({...formData, user_name: e.target.value})}
                            placeholder="Nom complet"
                            className="w-full bg-white border-2 border-slate-50 rounded-xl py-3 px-4 text-sm outline-none font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email (Identifiant)</label>
                          <div className="relative">
                            <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input 
                              type="email" 
                              value={formData.user_email}
                              onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                              placeholder="admin@ona.dz"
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
              
              <div className="pt-4">
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-blue-200 transition-all active:scale-95">
                  {currentZone ? 'Mettre à jour' : 'Créer la Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifications */}
      {notification && (
        <div className={`fixed bottom-8 right-8 z-[110] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-right-8 duration-300 ${
          notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-bold text-sm tracking-tight">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default ZonesManagement;
