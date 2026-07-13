import React, { useState } from 'react';
import { Personnel, ModificationLog } from '../types';
import { User, Phone, Mail, MapPin, Calendar, Briefcase, FileText, Lock, Eye, EyeOff, Save, CheckCircle, Upload, History } from 'lucide-react';

interface PersonnelProfileEditorProps {
  currentPersonnelId: string;
  personnel: Personnel[];
  onUpdatePersonnel: (updatedList: Personnel[]) => void;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
}

export default function PersonnelProfileEditor({
  currentPersonnelId,
  personnel,
  onUpdatePersonnel,
  modificationLogs = [],
  onAddModificationLog
}: PersonnelProfileEditorProps) {
  // Find the logged-in personnel
  const myProfile = personnel.find(p => p.id === currentPersonnelId);

  if (!myProfile) {
    return (
      <div className="bg-white p-6 rounded-2xl border text-center text-gray-500">
        <p className="text-sm">Aucun profil enregistré pour ce compte ({currentPersonnelId}).</p>
      </div>
    );
  }

  const [activeEditorTab, setActiveEditorTab] = useState<'edit' | 'history'>('edit');

  // Local state for the editable fields
  const [fullName, setFullName] = useState(myProfile.fullName || '');
  const [sex, setSex] = useState<'Homme' | 'Femme'>(myProfile.sex || 'Homme');
  const [birthPlace, setBirthPlace] = useState(myProfile.birthPlace || '');
  const [birthDate, setBirthDate] = useState(myProfile.birthDate || '');
  const [studyLevel, setStudyLevel] = useState(myProfile.studyLevel || 'BAC+5 (Master)');
  const [domain, setDomain] = useState(myProfile.domain || '');
  const [civilState, setCivilState] = useState<'Célibataire' | 'Marié(e)' | 'Divorcé(e)' | 'Veuf/Veuve'>(
    (myProfile.civilState as string) === 'Marié (e)' || myProfile.civilState === 'Marié(e)' ? 'Marié(e)' :
    (myProfile.civilState as string) === 'Divorcé' || myProfile.civilState === 'Divorcé(e)' ? 'Divorcé(e)' :
    (myProfile.civilState as string) === 'Veuf (ve)' || myProfile.civilState === 'Veuf/Veuve' ? 'Veuf/Veuve' : 'Célibataire'
  );
  const [childrenCount, setChildrenCount] = useState<number>(myProfile.childrenCount || 0);
  const [address, setAddress] = useState(myProfile.address || '');
  const [phone, setPhone] = useState(myProfile.phone || '');
  const [email, setEmail] = useState(myProfile.email || '');
  const [photoUrl, setPhotoUrl] = useState(myProfile.photoUrl || '');
  const [dossierFile, setDossierFile] = useState(myProfile.documentUrl || '');
  const [password, setPassword] = useState(myProfile.password || '');
  const [showPass, setShowPass] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Trace modifes for administrative transparency audit logging
    const changedFields: string[] = [];
    if (fullName !== myProfile.fullName) changedFields.push("Nom complet");
    if (sex !== myProfile.sex) changedFields.push("Sexe");
    if (birthPlace !== myProfile.birthPlace) changedFields.push("Lieu de naissance");
    if (birthDate !== myProfile.birthDate) changedFields.push("Date de naissance");
    if (studyLevel !== myProfile.studyLevel) changedFields.push("Niveau d'études");
    if (domain !== myProfile.domain) changedFields.push("Domaine");
    if (civilState !== myProfile.civilState) changedFields.push("État civil");
    if (Number(childrenCount) !== Number(myProfile.childrenCount)) changedFields.push("Nombre d'enfants");
    if (address !== myProfile.address) changedFields.push("Adresse résidentielle");
    if (phone !== myProfile.phone) changedFields.push("Téléphone");
    if (email !== myProfile.email) changedFields.push("E-mail de contact");
    if (photoUrl !== myProfile.photoUrl) changedFields.push("Photo de profil");

    const updatedList: Personnel[] = personnel.map(p => {
      if (p.id === currentPersonnelId) {
        return {
          ...p,
          fullName,
          sex,
          birthPlace,
          birthDate,
          studyLevel,
          domain,
          civilState: civilState === 'Marié(e)' ? 'Marié(e)' :
                      civilState === 'Divorcé(e)' ? 'Divorcé(e)' :
                      civilState === 'Veuf/Veuve' ? 'Veuf/Veuve' : 'Célibataire',
          childrenCount,
          address,
          phone,
          email,
          photoUrl,
          documentUrl: dossierFile,
          password
        } as Personnel;
      }
      return p;
    });

    if (changedFields.length > 0 && onAddModificationLog) {
      const now = new Date();
      const formatTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const formatDate = now.toISOString().split('T')[0];
      const log: ModificationLog = {
        id: 'log-' + Date.now(),
        targetId: myProfile.id,
        targetType: 'PERSONNEL',
        targetName: myProfile.fullName,
        changedBy: myProfile.fullName, // Logged in agent editing their own profile
        userRole: myProfile.role,
        changedField: changedFields.join(', '),
        date: formatDate,
        timestamp: `${formatDate.split('-').reverse().join('/')} à ${formatTime}`,
        oldValue: "Modifications de " + changedFields.length + " champs",
        newValue: "Profil mis à jour"
      };
      onAddModificationLog(log);
    }

    onUpdatePersonnel(updatedList);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const myHistoryLogs = modificationLogs.filter(l => l.targetId === myProfile.id && l.targetType === 'PERSONNEL');

  return (
    <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 space-y-6 max-w-4xl mx-auto shadow-md">
      <div className="border-b pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-600" />
            Mon Espace Personnel {" - "} {myProfile.fullName}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Gérez vos informations de compte et visualisez la transparence administrative de votre dossier.
          </p>
        </div>
        {saveSuccess && (
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-200 text-xs font-bold animate-pulse">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            Profil mis à jour !
          </div>
        )}
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-2 border-b border-gray-150 pb-px">
        <button
          type="button"
          onClick={() => setActiveEditorTab('edit')}
          className={`px-4 py-2 text-xs font-extrabold focus:outline-none transition border-b-2 cursor-pointer select-none ${
            activeEditorTab === 'edit'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-gray-450 hover:text-gray-700'
          }`}
        >
          Éditer mes informations
        </button>
        <button
          type="button"
          onClick={() => setActiveEditorTab('history')}
          className={`px-4 py-2 text-xs font-extrabold focus:outline-none transition border-b-2 cursor-pointer select-none flex items-center gap-1.5 ${
            activeEditorTab === 'history'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-gray-450 hover:text-gray-700'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Historique des modifications
          {myHistoryLogs.length > 0 && (
            <span className="bg-indigo-100 text-indigo-800 text-[10px] px-1.5 py-0.5 rounded-full font-mono">
              {myHistoryLogs.length}
            </span>
          )}
        </button>
      </div>

      {activeEditorTab === 'history' ? (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-4 flex gap-3 text-xs text-amber-900">
            <History className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold uppercase tracking-wider text-[10px]">Journal de Traçabilité Administrative de l'Agent</h4>
              <p className="mt-1 text-[11px] text-amber-800">
                Afin de garantir une transparence administrative complète et de lutter contre l'altération frauduleuse de données, toutes les modifications du personnel sont journalisées d'office avec mention de l'identité et du repérage d'horloge.
              </p>
            </div>
          </div>

          <div className="bg-white border rounded-2xl overflow-hidden shadow-3xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider border-b">
                <tr>
                  <th className="p-3">Date & heure</th>
                  <th className="p-3">Utilisateur</th>
                  <th className="p-3">Champs modifiés</th>
                  <th className="p-3 text-right">Statut du journal</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {myHistoryLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-5 text-center text-gray-400">Aucune modification enregistrée sur votre fiche.</td>
                  </tr>
                ) : (
                  myHistoryLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{log.changedBy}</div>
                        <div className="text-[10px] font-mono text-indigo-600 uppercase">{log.userRole}</div>
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{log.changedField}</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-55 bg-emerald-100 text-emerald-800 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-250">
                          LOG-SÉCURISÉ
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Photo de profil et Dossier Attaché */}
        <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-150 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl border border-dashed border-gray-300 shadow-3xs h-28 w-28 mx-auto md:mx-0 overflow-hidden relative group">
            {photoUrl ? (
              <img src={photoUrl} alt="Aperçu" className="w-full h-full object-cover rounded-lg" />
            ) : (
              <div className="text-center">
                <Upload className="w-6 h-6 text-gray-300 mx-auto mb-1" />
                <span className="text-[9px] text-gray-400">Pas de Photo</span>
              </div>
            )}
          </div>

          <div className="md:col-span-3 space-y-2">
            <label className="text-[10px] font-bold text-gray-550 uppercase block">Photo de profil de l'agent *</label>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Real hidden file input */}
              <input
                type="file"
                id="profile-photo-file-input"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setPhotoUrl(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  document.getElementById('profile-photo-file-input')?.click();
                }}
                className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center gap-2 shadow-xs"
              >
                <Upload className="w-4 h-4" />
                Joindre la photo
              </button>
              {photoUrl ? (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-150">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> Photo jointe avec succès
                </span>
              ) : (
                <span className="text-xs text-gray-400 font-medium">Aucune photo sélectionnée</span>
              )}
            </div>
            <span className="text-[10px] text-gray-400 block">Cliquez pour modifier ou charger votre photo officielle d'établissement.</span>
          </div>
        </div>

        {/* Form Main Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-gray-755">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Le Nom Complet *</label>
            <input
              type="text"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Sexe *</label>
            <select
              className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800"
              value={sex}
              onChange={(e) => setSex(e.target.value as any)}
            >
              <option value="Homme">Homme</option>
              <option value="Femme">Femme</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Date d'engagement (Inchangable)</label>
            <input
              type="text"
              disabled
              className="w-full bg-gray-50 border p-2 text-xs rounded-lg text-slate-500 font-mono"
              value={myProfile.hireDate || 'Non spécifiée'}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Lieu de Naissance *</label>
            <input
              type="text"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
              value={birthPlace}
              onChange={(e) => setBirthPlace(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Date de Naissance *</label>
            <input
              type="date"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-mono"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Niveau d'études *</label>
            <select
              className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800"
              value={studyLevel}
              onChange={(e) => setStudyLevel(e.target.value)}
            >
              <option value="G3">G3</option>
              <option value="BAC+3 (Licence)">BAC+3 (Licence)</option>
              <option value="L2">L2</option>
              <option value="BAC+5 (Master)">BAC+5 (Master)</option>
              <option value="Doctorat (PhD)">Doctorat (PhD)</option>
              <option value="Professur">Professur</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Domaine *</label>
            <input
              type="text"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">État Civil *</label>
            <select
              className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800"
              value={civilState}
              onChange={(e) => setCivilState(e.target.value as any)}
            >
              <option value="Marié(e)">Marié (e)</option>
              <option value="Célibataire">Célibataire</option>
              <option value="Veuf/Veuve">Veuf (ve)</option>
              <option value="Divorcé(e)">Divorcé</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Nombre d'enfants *</label>
            <input
              type="number"
              required
              min={0}
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
              value={childrenCount}
              onChange={(e) => setChildrenCount(parseInt(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Adresse de résidence *</label>
            <input
              type="text"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Numéro de téléphone *</label>
            <input
              type="text"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-mono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Adresse E-mail *</label>
            <input
              type="email"
              required
              className="w-full bg-white border p-2 text-xs rounded-lg text-slate-950 font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Credentials and Security Section */}
        <div className="bg-indigo-50/55 border border-indigo-200/60 p-4.5 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-indigo-900 uppercase block">Identifiant Unique (Matricule)</label>
            <div className="bg-slate-100 p-2 border rounded-lg font-mono font-bold text-xs text-indigo-950">
              {myProfile.matricule}
            </div>
            <span className="text-[9px] text-gray-400 block mt-0.5">Défini par l'école, non modifiable.</span>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-[10px] font-black text-indigo-900 uppercase block">Modifier mon mot de passe personnel</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-mono pr-10 font-bold"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-2 px-1 text-gray-500 hover:text-gray-900 top-1/2 -translate-y-1/2"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <span className="text-[9px] text-gray-400 block mt-0.5">Ce mot de passe sécurise votre propre espace d'établissement.</span>
          </div>
        </div>

        {/* Dossier attaché */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-indigo-700" />
            Lien ou nom du Dossier Académique Joint *
          </label>
          <div className="flex items-center gap-3 mt-1.5">
            <input
              type="file"
              id="profile-dossier-file-input"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setDossierFile(file.name);
                }
              }}
            />
            <button
              type="button"
              onClick={() => {
                document.getElementById('profile-dossier-file-input')?.click();
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center gap-2 shadow-xs"
            >
              <FileText className="w-4 h-4" />
              Joindre le fichier
            </button>
            {dossierFile ? (
              <span className="text-xs text-emerald-850 font-mono font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 animate-in fade-in">
                📎 {dossierFile}
              </span>
            ) : (
              <span className="text-xs text-gray-400 font-medium">Aucun fichier joint</span>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-gray-150">
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl transition shadow-xs flex items-center gap-1.5 text-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Enregistrer mes modifications
          </button>
        </div>
      </form>
    )}
  </div>
  );
}
