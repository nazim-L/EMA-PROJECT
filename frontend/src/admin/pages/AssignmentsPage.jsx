import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Link2, 
  Plus, 
  Trash2, 
  User as UserIcon, 
  Map, 
  Layers, 
  Activity, 
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight
} from 'lucide-react';

const AssignmentsPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [users, setUsers] = useState([]);
  const [zones, setZones] = useState([]);
  const [unites, setUnites] = useState([]);
  const [centres, setCentres] = useState([]);
  const [centresSr, setCentresSr] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    user_id: '',
    zone_id: '',
    unite_id: '',
    centre_id: '',
    centre_sr_id: ''
  });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assRes, userRes, zoneRes, uniteRes, centreRes, srRes] = await Promise.all([
        apiAdmin.get('/assignments'),
        apiAdmin.get('/users'),
        apiAdmin.get('/zones'),
        apiAdmin.get('/unites'),
        apiAdmin.get('/centres'),
        apiAdmin.get('/centres-sr')
      ]);
      setAssignments(assRes.data.data || assRes.data);
      setUsers(userRes.data.data || userRes.data);
      setZones(zoneRes.data.data || zoneRes.data);
      setUnites(uniteRes.data.data || uniteRes.data);
      setCentres(centreRes.data.data || centreRes.data);
      setCentresSr(srRes.data.data || srRes.data);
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

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await apiAdmin.post('/assignments', formData);
      showNotification('success', 'Affectation réussie.');
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur.');
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Supprimer cette affectation ?')) return;
    try {
      await apiAdmin.delete(`/assignments/${id}`);
      showNotification('success', 'Affectation supprimée.');
      fetchData();
    } catch (error) {
      showNotification('error', 'Échec de la suppression.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Link2 className="text-blue-600" size={24} />
            Affectations & Périmètres
          </h2>
          <p className="text-slate-500 text-sm font-medium">Définissez les périmètres d'action des utilisateurs (Multi-Zone, Multi-Unité).</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-xl transition-all flex items-center gap-2 active:scale-95">
          <Plus size={18} /> Nouvelle Affectation
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
          <table className="w-full text-left order-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center w-20">Réf</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Utilisateur</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Niveau d’Accès</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Périmètre</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="5" className="py-12 text-center text-slate-400">Chargement...</td></tr>
              ) : assignments.length === 0 ? (
                <tr><td colSpan="5" className="py-12 text-center text-slate-400">Aucune affectation trouvée.</td></tr>
              ) : assignments.map(ass => (
                <tr key={ass.id} className="hover:bg-blue-50/10 transition-colors">
                  <td className="px-8 py-5 text-center text-slate-300 font-mono text-[10px]">#{ass.id}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <UserIcon size={14} className="text-slate-400" />
                      <span className="font-bold text-slate-900">{ass.user?.name || 'Inconnu'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                       {ass.zone_id && <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter">Zone</span>}
                       {ass.unite_id && <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter">Unité</span>}
                       {ass.centre_id && <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter">Centre</span>}
                       {ass.centre_sr_id && <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter">SR</span>}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-medium text-slate-700 leading-none">
                     {ass.zone?.name || ass.unite?.name || ass.centre?.name || ass.centre_sr?.name || 'Global'}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button onClick={() => handleRemove(ass.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                      <Trash2 size={16} />
                    </button>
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
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden">
            <h3 className="p-8 border-b border-slate-100 text-xl font-black">Assigner un périmètre</h3>
            <form onSubmit={handleAssign} className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Utilisateur</label>
                <select required value={formData.user_id} onChange={(e) => setFormData({...formData, user_id: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none font-bold">
                  <option value="">Sélectionner un compte</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>

               <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50 mt-4">
                  <div className="space-y-1 col-span-2">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-2">Périmètre (Choisir un seul par ligne)</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">Zone</label>
                    <select value={formData.zone_id} onChange={(e) => setFormData({...formData, zone_id: e.target.value, unite_id: '', centre_id: '', centre_sr_id: ''})} className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-xs outline-none font-medium">
                      <option value="">N/A</option>
                      {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">Unité</label>
                    <select value={formData.unite_id} onChange={(e) => setFormData({...formData, unite_id: e.target.value, zone_id: '', centre_id: '', centre_sr_id: ''})} className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-xs outline-none font-medium">
                      <option value="">N/A</option>
                      {unites.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">Centre</label>
                    <select value={formData.centre_id} onChange={(e) => setFormData({...formData, centre_id: e.target.value, zone_id: '', unite_id: '', centre_sr_id: ''})} className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-xs outline-none font-medium">
                      <option value="">N/A</option>
                      {centres.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">Station SR</label>
                    <select value={formData.centre_sr_id} onChange={(e) => setFormData({...formData, centre_sr_id: e.target.value, zone_id: '', unite_id: '', centre_id: ''})} className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-xs outline-none font-medium">
                      <option value="">N/A</option>
                      {centresSr.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
               </div>

              <div className="pt-6">
                <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-200 uppercase tracking-widest text-xs">Valider l'affectation</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {notification && (
        <div className={`fixed bottom-8 right-8 z-[110] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl ${notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'} text-white`}>
          <CheckCircle2 size={20} />
          <span className="font-bold text-sm tracking-tight">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default AssignmentsPage;
