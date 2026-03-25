import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  User as UserIcon, 
  Shield, 
  Mail, 
  X,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Key
} from 'lucide-react';

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', email: '', password: '', role_id: '', status: 'active' 
  });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes] = await Promise.all([
        apiAdmin.get('/users'),
        // Fetch roles - using dashboard stats as a trigger or a dedicated route if available
        apiAdmin.get('/dashboard/stats').then(() => {
           return { data: [
             { id: 1, name: 'Admin Centre', slug: 'admin_centre' },
             { id: 2, name: 'Admin Centre SR', slug: 'centre_sr_admin' },
             { id: 3, name: 'Admin Unité', slug: 'unite_admin' },
             { id: 4, name: 'Admin Zone', slug: 'zone_admin' },
             { id: 5, name: 'Direction Générale', slug: 'dg_admin' },
             { id: 6, name: 'Administrateur Système', slug: 'admin' },
           ]};
        })
      ]);
      setUsers(usersRes.data.data || usersRes.data);
      setRoles(rolesRes.data);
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

  const handleOpenModal = (user = null) => {
    if (user) {
      setCurrentUser(user);
      setFormData({ 
        name: user.name, 
        email: user.email, 
        password: '', 
        role_id: user.role_id, 
        status: user.status || 'active' 
      });
    } else {
      setCurrentUser(null);
      setFormData({ name: '', email: '', password: '', role_id: roles[0]?.id || '', status: 'active' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentUser) {
        await apiAdmin.put(`/users/${currentUser.id}`, formData);
        showNotification('success', 'Utilisateur mis à jour.');
      } else {
        await apiAdmin.post('/users', formData);
        showNotification('success', 'Utilisateur créé.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur.');
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <UserIcon className="text-blue-600" size={24} />
            Comptes Utilisateurs
          </h2>
          <p className="text-slate-500 text-sm font-medium">Gérez l'accès, les rôles et le cycle de vie des comptes.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-blue-200 transition-all flex items-center gap-2 active:scale-95">
          <Plus size={18} /> Nouvel Utilisateur
        </button>
      </div>

      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
         <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Rechercher par nom ou email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm outline-none" />
         </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Utilisateur</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rôle & Scope</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Statut</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr><td colSpan="4" className="py-12 text-center text-slate-400">Chargement...</td></tr>
            ) : filteredUsers.map(user => (
              <tr key={user.id} className="hover:bg-blue-50/10 transition-colors group">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center font-bold">
                       {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 leading-none mb-1">{user.name}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1"><Mail size={12} /> {user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-5">
                   <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-blue-600">
                         <Shield size={12} /> {user.role?.name || 'Sans Rôle'}
                      </span>
                      <p className="text-[10px] text-slate-400 font-medium truncate max-w-[150px]">
                         {user.centre?.name || user.unite?.name || user.zone?.name || 'Accès Global'}
                      </p>
                   </div>
                </td>
                <td className="px-8 py-5">
                   <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest py-1 px-3 rounded-full w-fit ${
                     user.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                   }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                      {user.status || 'Active'}
                   </div>
                </td>
                <td className="px-8 py-5 text-right">
                   <div className="flex justify-end gap-2 text-slate-400">
                      <button onClick={() => handleOpenModal(user)} className="p-2 hover:text-blue-600 hover:bg-blue-50 rounded-xl"><Edit2 size={16} /></button>
                      <button className="p-2 hover:text-red-600 hover:bg-red-50 rounded-xl"><Trash2 size={16} /></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden">
            <h3 className="p-8 border-b border-slate-100 text-xl font-black">{currentUser ? 'Modifier' : 'Créer'} Compte</h3>
            <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-6">
               <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Nom Complet</label>
                  <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none font-bold shadow-inner" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email professionnel</label>
                  <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none font-bold" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Rôle Système</label>
                  <select value={formData.role_id} onChange={(e) => setFormData({...formData, role_id: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none font-bold">
                     {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
               </div>
               <div className="col-span-2 space-y-2 border-t border-slate-50 pt-4">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Mot de passe {currentUser && '(Laisser vide pour garder l’actuel)'}</label>
                  <div className="relative">
                    <Key size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-12 pr-4 outline-none font-bold" placeholder="••••••••" />
                  </div>
               </div>
               <div className="col-span-2 pt-4">
                  <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-200 uppercase tracking-widest text-xs active:scale-95 transition-all">Enregistrer</button>
               </div>
            </form>
          </div>
        </div>
      )}

       {notification && (
        <div className={`fixed bottom-8 right-8 z-[110] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl ${notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'} text-white animate-in slide-in-from-right-8`}>
          <CheckCircle2 size={20} />
          <span className="font-bold text-sm">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
