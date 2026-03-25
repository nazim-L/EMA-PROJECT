import React, { useState, useEffect } from 'react';
import apiAdmin from '../../api/axios-admin';
import { 
  Users, 
  User,
  Plus, 
  Edit2, 
  Trash2, 
  ShieldCheck, 
  ShieldAlert, 
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Mail,
  Lock,
  Link2,
  ChevronRight,
  Shield,
  Activity,
  Key,
  Eye,
  EyeOff,
  ChevronDown
} from 'lucide-react';

const UsersManagementSimple = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  // Modal States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [notification, setNotification] = useState(null);

  // Hierarchy Data for Scopes
  const [hierarchy, setHierarchy] = useState({ zones: [], unites: [], centres: [], centresSr: [] });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [uRes, zRes, unRes, cRes, sRes] = await Promise.all([
        apiAdmin.get('/users'),
        apiAdmin.get('/zones'),
        apiAdmin.get('/unites'),
        apiAdmin.get('/centres'),
        apiAdmin.get('/centres-sr')
      ]);
      setUsers(uRes.data.data || uRes.data);
      setHierarchy({
        zones: zRes.data.data || zRes.data,
        unites: unRes.data.data || unRes.data,
        centres: cRes.data.data || cRes.data,
        centresSr: sRes.data.data || sRes.data
      });
      
      // Default roles based on EMA structure
      setRoles([
        { id: 1, name: 'Administrateur EMA', slug: 'admin' },
        { id: 2, name: 'Directeur Général', slug: 'dg_admin' },
        { id: 3, name: 'Directeur de Zone', slug: 'zone_admin' },
        { id: 4, name: 'Directeur d’Unité', slug: 'unite_admin' },
        { id: 5, name: 'Chef de Centre', slug: 'centre_admin' },
        { id: 6, name: 'Chef de Centre SR', slug: 'centre_sr_admin' }
      ]);
    } catch (error) {
      showNotification('error', 'Erreur de chargement des utilisateurs.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenUserModal = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({ name: user.name, email: user.email, role_id: user.role_id, role_slug: user.role?.slug || 'centre_admin' });
    } else {
      setSelectedUser(null);
      setFormData({ name: '', email: '', password: '', role_id: 5, role_slug: 'centre_admin' });
    }
    setIsUserModalOpen(true);
  };

  const handleOpenAccessModal = (user) => {
    setSelectedUser(user);
    setIsAccessModalOpen(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedUser) {
        await apiAdmin.put(`/users/${selectedUser.id}`, formData);
        showNotification('success', 'Utilisateur mis à jour.');
      } else {
        await apiAdmin.post('/users', formData);
        showNotification('success', 'Nouvel utilisateur créé.');
      }
      setIsUserModalOpen(false);
      fetchData();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Action échouée.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Voulez-vous supprimer ce compte ?')) return;
    try {
      await apiAdmin.delete(`/users/${id}`);
      showNotification('success', 'Utilisateur supprimé.');
      fetchData();
    } catch (error) {
      showNotification('error', 'Échec de la suppression.');
    }
  };

  const handleAssignScope = async (scopeData) => {
    try {
      await apiAdmin.post('/assignments', { ...scopeData, user_id: selectedUser.id });
      showNotification('success', 'Périmètre ajouté.');
      fetchData();
    } catch (error) {
      showNotification('error', 'Déjà affecté ou erreur.');
    }
  };

  const handleRemoveScope = async (scopeId) => {
    try {
      await apiAdmin.delete(`/assignments/${scopeId}`);
      showNotification('success', 'Périmètre retiré.');
      fetchData();
    } catch (error) {
      showNotification('error', 'Erreur.');
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(u => {
    const term = searchTerm.toLowerCase();
    const searchMatch = !term || u.name?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term);
    const roleMatch = !filterRole || u.role?.slug === filterRole || u.role_id?.toString() === filterRole;
    const statMatch = !filterStatus || u.status === filterStatus;
    return searchMatch && roleMatch && statMatch;
  }) : [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <Users className="text-blue-600" size={32} />
            Utilisateurs & Accès
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-tighter">Gestion centralisée des comptes et des périmètres d'action.</p>
        </div>
        <button 
          onClick={() => handleOpenUserModal()}
          className="bg-slate-900 border-2 border-slate-900 hover:bg-white hover:text-slate-900 text-white px-8 py-4 rounded-3xl font-black text-sm shadow-xl transition-all flex items-center gap-2 active:scale-95"
        >
          <Plus size={20} />
          Nouveau Compte
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40 flex flex-col md:flex-row items-stretch gap-4">
        {/* Search */}
        <div className="relative flex-1 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher par nom ou email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-[2rem] py-5 pl-16 pr-6 text-sm focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all outline-none font-bold text-slate-700 placeholder-slate-400"
          />
        </div>

        {/* Dropdowns Container */}
        <div className="flex flex-col sm:flex-row gap-4 items-center w-full md:w-auto">
            {/* Filter by Role */}
            <div className="relative w-full sm:w-64 group">
                <Shield className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 z-10 transition-colors" size={18} />
                <select 
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="w-full appearance-none bg-slate-50 border-none rounded-[2rem] py-5 pl-14 pr-10 text-sm font-bold text-slate-600 focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all outline-none cursor-pointer"
                >
                    <option value="">Tous les rôles</option>
                    {roles.map(r => (
                        <option key={r.id} value={r.slug}>{r.name}</option>
                    ))}
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            </div>

            {/* Filter by Status */}
            <div className="relative w-full sm:w-48 group">
                <Activity className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 z-10 transition-colors" size={18} />
                <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full appearance-none bg-slate-50 border-none rounded-[2rem] py-5 pl-14 pr-10 text-sm font-bold text-slate-600 focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all outline-none cursor-pointer"
                >
                    <option value="">Tous les statuts</option>
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif / Bloqué</option>
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Identité</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Rôle Système</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Accès & Périmètres</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="4" className="py-24 text-center text-slate-400 font-black animate-pulse uppercase tracking-[0.3em]">Synchro Données...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr><td colSpan="4" className="py-24 text-center text-slate-300 font-bold uppercase tracking-widest leading-loose">Aucun utilisateur trouvé <br/> dans cette catégorie.</td></tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 transition-all group">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                           <User size={20} />
                        </div>
                        <div>
                            <p className="font-black text-slate-900 text-lg uppercase tracking-tight">{user.name}</p>
                            <p className="text-xs text-slate-400 font-bold flex items-center gap-1">
                                <Mail size={12} />
                                {user.email}
                            </p>
                        </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                        user.role?.slug === 'admin' ? 'bg-red-50 text-red-600 border-red-100' :
                        user.role?.slug === 'unite_admin' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                        'bg-blue-50 text-blue-600 border-blue-100'
                    }`}>
                        {user.role?.name || 'Utilisateur'}
                    </span>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex flex-wrap gap-2">
                        {user.scopes?.length > 0 ? (
                            user.scopes.map(s => (
                                <div key={s.id} className="group/tag flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm hover:border-blue-400 transition-all transition-colors">
                                    <Link2 size={12} className="text-blue-500" />
                                    <span className="text-[10px] font-black text-slate-700">
                                        {s.zone?.name || s.unite?.name || s.centre?.name || s.centre_sr?.name}
                                    </span>
                                    <button onClick={() => handleRemoveScope(s.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                                        <X size={12} />
                                    </button>
                                </div>
                            ))
                        ) : (
                            <span className="text-xs font-bold text-slate-300 italic">Périmètre libre (Accès Global)</span>
                        )}
                        <button 
                            onClick={() => handleOpenAccessModal(user)}
                            className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-500 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm"
                        >
                            <Plus size={14} />
                        </button>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <div className="flex items-center justify-end gap-3">
                        <button 
                            onClick={() => {
                                setSelectedUser(user);
                                setIsSecurityModalOpen(true);
                                setNewPassword('');
                            }} 
                            className="p-3 text-slate-300 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all"
                            title="Réinitialiser le mot de passe"
                        >
                            <Key size={18} />
                        </button>
                        <button onClick={() => handleOpenUserModal(user)} className="p-3 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"><Edit2 size={18} /></button>
                        <button onClick={() => handleDeleteUser(user.id)} className="p-3 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* USER MODAL */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsUserModalOpen(false)}></div>
           <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300 border border-slate-100 max-h-[90vh] flex flex-col">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                 <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    {selectedUser ? 'Modifier' : 'Nouveau'} <span className="text-blue-600">Compte</span>
                 </h3>
                 <button onClick={() => setIsUserModalOpen(false)} className="p-3 hover:bg-white rounded-2xl text-slate-400 transition-all shadow-sm"><X size={24} /></button>
              </div>
              <form onSubmit={handleUserSubmit} className="p-8 space-y-6 overflow-y-auto">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Nom et Prénom</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name || ''}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 px-6 text-base outline-none font-bold text-slate-900 shadow-inner transition-all"
                      placeholder="Identité de l'agent..."
                    />
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Email de Connexion</label>
                    <div className="relative">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                        required
                        type="email" 
                        value={formData.email || ''}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 pl-12 pr-6 text-base outline-none font-bold text-slate-900 shadow-inner transition-all"
                        placeholder="nom@ona.dz"
                        />
                    </div>
                 </div>

                 {!selectedUser && (
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Mot de passe provisoire</label>
                        <div className="relative">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                            required={!selectedUser}
                            type="password" 
                            value={formData.password || ''}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 pl-12 pr-6 text-base outline-none font-bold text-slate-900 shadow-inner transition-all"
                            placeholder="••••••••"
                            />
                        </div>
                    </div>
                 )}

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Rôle Attribué</label>
                    <select 
                        required
                        value={formData.role_id}
                        onChange={(e) => setFormData({...formData, role_id: e.target.value})}
                        className="w-full appearance-none bg-slate-50 border-2 border-transparent focus:border-blue-500/20 focus:bg-white rounded-[1.5rem] py-3.5 px-6 text-base outline-none font-bold text-slate-900 shadow-inner transition-all"
                    >
                        {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                 </div>

                 <button type="submit" className="w-full bg-slate-900 hover:bg-blue-600 py-4 mt-2 rounded-3xl text-white font-black text-lg shadow-xl shadow-blue-900/20 transition-all active:scale-95">
                    {selectedUser ? 'Enregistrer' : 'Créer le Compte'}
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* ACCESS MODAL */}
      {isAccessModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsAccessModalOpen(false)}></div>
            <div className="bg-white w-full max-w-4xl rounded-[4rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300 border border-slate-100 flex flex-col md:flex-row h-[80vh]">
                {/* Left: Current Scopes */}
                <div className="w-full md:w-1/3 p-12 bg-slate-50 border-r border-slate-100 overflow-y-auto">
                    <h4 className="text-xl font-black text-slate-900 mb-2">Accès Actuel</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter mb-8 italic">{selectedUser?.name}</p>
                    
                    <div className="space-y-4">
                        {selectedUser?.scopes?.length > 0 ? (
                            selectedUser.scopes.map(s => (
                                <div key={s.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between group">
                                    <div>
                                        <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest leading-none mb-1">
                                            {s.zone_id ? 'Zone' : s.unite_id ? 'Unité' : 'Centre'}
                                        </p>
                                        <p className="font-extrabold text-slate-800 text-sm">
                                            {s.zone?.name || s.unite?.name || s.centre?.name || s.centre_sr?.name}
                                        </p>
                                    </div>
                                    <button onClick={() => handleRemoveScope(s.id)} className="p-2 text-slate-200 hover:text-red-500 group-hover:bg-red-50 rounded-xl transition-all">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))
                        ) : (
                                <div className="p-8 border-2 border-dashed border-slate-200 rounded-3xl text-center">
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em]">Aucun périmètre restreint</p>
                                </div>
                        )}
                    </div>
                </div>

                {/* Right: Add Scopes */}
                <div className="flex-1 p-12 overflow-y-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h4 className="text-2xl font-black text-slate-900">Affecter un <span className="text-blue-600">Nouveau Périmètre</span></h4>
                        <button onClick={() => setIsAccessModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors"><X size={24} /></button>
                    </div>

                    <div className="space-y-12">
                        {/* Zones Section */}
                        <section className="space-y-4">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 border-b border-slate-100 pb-2">
                                <Map size={14} className="text-blue-500" /> 1. Zones Nationales
                            </h5>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {hierarchy.zones.map(z => (
                                    <button 
                                        key={z.id}
                                        onClick={() => handleAssignScope({ zone_id: z.id })}
                                        className="bg-slate-50 hover:bg-blue-600 hover:text-white p-4 rounded-2xl text-xs font-black text-slate-700 transition-all text-left shadow-sm active:scale-95"
                                    >
                                        {z.name}
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Unites Section */}
                        <section className="space-y-4">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 border-b border-slate-100 pb-2">
                                <Layers size={14} className="text-indigo-500" /> 2. Unités Opérationnelles
                            </h5>
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                {hierarchy.unites.map(u => (
                                    <button 
                                        key={u.id}
                                        onClick={() => handleAssignScope({ unite_id: u.id })}
                                        className="bg-slate-50 hover:bg-indigo-600 hover:text-white p-4 rounded-2xl text-xs font-black text-slate-700 transition-all text-left shadow-sm active:scale-95"
                                    >
                                        {u.name}
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Centres Section */}
                        <section className="space-y-4">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 border-b border-slate-100 pb-2">
                                <Activity size={14} className="text-emerald-500" /> 3. Centres & Stations
                            </h5>
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                {hierarchy.centres.concat(hierarchy.centresSr).map(c => (
                                    <button 
                                        key={c.id + (c.type || 'centre')}
                                        onClick={() => handleAssignScope(c.code?.includes('SR') ? { centre_sr_id: c.id } : { centre_id: c.id })}
                                        className="bg-slate-50 hover:bg-emerald-600 hover:text-white p-4 rounded-2xl text-xs font-black text-slate-700 transition-all text-left shadow-sm active:scale-95 truncate"
                                    >
                                        {c.name}
                                    </button>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
          </div>
      )}

      {/* SECURITY MODAL */}
      {isSecurityModalOpen && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsSecurityModalOpen(false)}></div>
            <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300 border border-slate-100 p-12">
                <div className="mb-8 p-6 bg-amber-50 rounded-3xl border border-amber-100 flex items-start gap-4">
                    <ShieldAlert className="text-amber-600 mt-1" size={24} />
                    <div>
                        <h4 className="font-black text-amber-900 text-sm uppercase">Sécurité Administrateur</h4>
                        <p className="text-xs text-amber-700 font-medium leading-relaxed mt-1">
                            Les mots de passe sont hachés pour votre sécurité. Vous ne pouvez pas lire l'ancien mot de passe, mais vous pouvez en définir un nouveau.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Compte Ciblé</p>
                        <p className="text-xl font-black text-slate-800">{selectedUser?.name}</p>
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-4">Nouveau Mot de Passe</label>
                        <div className="relative group">
                            <input 
                                type={showPass ? "text" : "password"} 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-500/20 focus:bg-white rounded-3xl py-5 px-8 text-xl outline-none font-black text-slate-900 transition-all shadow-inner placeholder-slate-300"
                                placeholder="Min. 8 caractères..."
                            />
                            <button 
                                onClick={() => setShowPass(!showPass)}
                                className="absolute right-6 top-1/2 -translate-y-1/2 p-2 rounded-xl hover:bg-slate-100 text-slate-300 hover:text-amber-600 transition-all"
                            >
                                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button 
                        onClick={async () => {
                            if (!newPassword || newPassword.length < 8) {
                                showNotification('error', 'Le mot de passe doit comporter au moins 8 caractères.');
                                return;
                            }
                            try {
                                await apiAdmin.put(`/users/${selectedUser.id}`, { password: newPassword });
                                showNotification('success', 'Mot de passe réinitialisé.');
                                setIsSecurityModalOpen(false);
                                setNewPassword('');
                            } catch (e) {
                                showNotification('error', 'Échec du changement.');
                            }
                        }}
                        className="w-full py-6 bg-slate-900 hover:bg-amber-600 text-white rounded-3xl font-black text-lg transition-all active:scale-95 shadow-2xl shadow-slate-900/20"
                    >
                        Appliquer le nouveau mot de passe
                    </button>
                    
                    <button 
                        onClick={() => setIsSecurityModalOpen(false)}
                        className="w-full py-4 text-slate-400 hover:text-slate-600 text-xs font-bold font-black"
                    >
                        Annuler l'opération
                    </button>
                </div>
            </div>
          </div>
      )}

      {/* NOTIFICATION TOAST */}
      {notification && (
        <div className={`fixed bottom-12 right-12 z-[300] flex items-center gap-4 px-8 py-5 rounded-[2rem] shadow-2xl animate-in slide-in-from-right-12 duration-500 border border-white/10 backdrop-blur-2xl ${
          notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          <span className="font-black text-base uppercase tracking-tight">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default UsersManagementSimple;
