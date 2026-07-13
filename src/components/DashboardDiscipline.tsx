import React, { useState } from 'react';
import { School, Student, DisciplinaryRecord, Personnel, ModificationLog } from '../types';
import { 
  ShieldAlert, ShieldCheck, Plus, Trash2, Calendar, 
  User, UserCheck, UserX, AlertCircle, Award, ListFilter 
} from 'lucide-react';
import PersonnelProfileEditor from './PersonnelProfileEditor';
import TeacherABS from './TeacherABS';

interface DashboardDisciplineProps {
  currentSchoolId: string;
  schools: School[];
  students: Student[];
  disciplineRecords: DisciplinaryRecord[];
  onUpdateDisciplineRecords: (records: DisciplinaryRecord[]) => void;
  currentPersonnelId?: string;
  personnel?: Personnel[];
  onUpdatePersonnel?: (updatedList: Personnel[]) => void;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
  onLogDeletion?: (targetId: string, targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE', targetName: string, oldValue?: string, changedBy?: string, userRole?: string, deletedObject?: any) => void;
}

export default function DashboardDiscipline({
  currentSchoolId,
  schools,
  students,
  disciplineRecords,
  onUpdateDisciplineRecords,
  currentPersonnelId = '',
  personnel = [],
  onUpdatePersonnel = () => {},
  modificationLogs = [],
  onAddModificationLog,
  requestConfirm,
  onLogDeletion
}: DashboardDisciplineProps) {
  const mySchool = schools.find(s => s.id === currentSchoolId) || schools[0];
  const myUser = personnel.find(p => p.id === currentPersonnelId);
  const userRole = myUser?.role || 'DISCIPLINAIRE';
  const [discTab, setDiscTab] = useState<'liste' | 'saisir' | 'presences' | 'profil'>('liste');

  // New Record Form State
  const [studentId, setStudentId] = useState(students.filter(s => s.schoolId === mySchool.id)[0]?.id || '');
  const [recordType, setRecordType] = useState<'ABSENCE' | 'RETARD' | 'SANCTION' | 'RECOMPENSE'>('SANCTION');
  const [recordCategory, setRecordCategory] = useState<any>('Observation');
  const [details, setDetails] = useState('');
  const [date, setDate] = useState('2026-06-12');

  // Filter List state
  const [filterType, setFilterType] = useState<string>('TOUS');

  // Scopes
  const myStudents = students.filter(s => s.schoolId === mySchool.id);
  const myRecords = disciplineRecords.filter(r => r.schoolId === mySchool.id);

  // Compute metrics
  const activeAbsences = myRecords.filter(r => r.type === 'ABSENCE').length;
  const activeRetards = myRecords.filter(r => r.type === 'RETARD').length;
  const activeSanctions = myRecords.filter(r => r.type === 'SANCTION').length;
  const activeRewards = myRecords.filter(r => r.type === 'RECOMPENSE').length;

  const handleCreateRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = myStudents.find(s => s.id === studentId);
    if (!student) return;

    const newRecord: DisciplinaryRecord = {
      id: 'disc-' + Date.now(),
      schoolId: mySchool.id,
      studentId: studentId,
      studentName: `${student.lastName} ${student.firstName}`,
      className: student.classLevel,
      type: recordType,
      category: recordCategory,
      details: details || 'Non spécifié',
      reporter: 'Frère Bruno Kimwanga (Préfet de Discipline)',
      date: date,
      timestamp: `${date} 08:30`
    };

    onUpdateDisciplineRecords([newRecord, ...disciplineRecords]);
    setDetails('');
    setDiscTab('liste');
  };

  const handleDeleteRecord = (id: string) => {
    const recordObj = disciplineRecords.find(r => r.id === id);
    const studentName = recordObj?.studentName || 'Élève inconnu';
    const desc = recordObj ? `Sanction ${recordObj.category} (${studentName})` : 'Sanction disciplinaire';

    const performDelete = () => {
      onUpdateDisciplineRecords(disciplineRecords.filter(r => r.id !== id));
      if (onLogDeletion) {
        onLogDeletion(
          id,
          'DISCIPLINE',
          desc,
          recordObj ? `Détails: ${recordObj.details}` : undefined,
          myUser?.fullName,
          userRole,
          recordObj
        );
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression de Dossier Disciplinaire",
        `Voulez-vous vraiment supprimer définitivement cette fiche disciplinaire de l'élève ${studentName} ?`,
        desc,
        "DISCIPLINE",
        performDelete
      );
    } else if (confirm('Voulez-vous supprimer définitivement cette fiche de discipline scolaire ?')) {
      performDelete();
    }
  };

  // Adjust categories automatically when recordType selection changes
  const handleTypeChange = (val: 'ABSENCE' | 'RETARD' | 'SANCTION' | 'RECOMPENSE') => {
    setRecordType(val);
    if (val === 'ABSENCE') setRecordCategory('Absence');
    else if (val === 'RETARD') setRecordCategory('Retard');
    else if (val === 'RECOMPENSE') setRecordCategory('Félicitations');
    else setRecordCategory('Observation');
  };

  const filteredRecords = myRecords.filter(r => {
    if (filterType === 'TOUS') return true;
    return r.type === filterType;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Discipline Widgets summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-150 flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">Absences cumulées</span>
            <p className="text-xl font-bold text-gray-950 mt-0.5">{activeAbsences} Absences</p>
            <span className="text-[9px] text-gray-400">Pour l'année active</span>
          </div>
          <AlertCircle className="w-8 h-8 text-amber-500/20" />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">Retards du Matin</span>
            <p className="text-xl font-bold text-gray-950 mt-0.5">{activeRetards} Retards</p>
            <span className="text-[9px] text-gray-400">Pointage portail d'entrée</span>
          </div>
          <Calendar className="w-8 h-8 text-purple-500/20" />
        </div>

        <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono font-bold text-rose-800 block uppercase">Sanctions Actives</span>
            <p className="text-xl font-bold text-rose-950 mt-0.5">{activeSanctions} fiches</p>
            <span className="text-[9px] text-rose-600 font-mono">Préfet de discipline civil</span>
          </div>
          <ShieldAlert className="w-8 h-8 text-rose-600/20" />
        </div>

        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono font-bold text-emerald-800 block uppercase">Certificats de Mérites</span>
            <p className="text-xl font-bold text-emerald-950 mt-0.5">{activeRewards} Décernées</p>
            <span className="text-[9px] text-emerald-600 font-mono">Félicitations et honneur</span>
          </div>
          <Award className="w-8 h-8 text-emerald-600/20" />
        </div>
      </div>

      {/* Tabs list structure */}
      <div className="flex border-b gap-1 overflow-x-auto text-xs font-bold font-sans">
        <button
          onClick={() => setDiscTab('liste')}
          className={`py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
            discTab === 'liste' ? 'border-blue-650 text-blue-700' : 'border-transparent text-gray-500'
          }`}
        >
          Palmarès et registre de conduite ({filteredRecords.length})
        </button>
        <button
          onClick={() => setDiscTab('saisir')}
          className={`py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
            discTab === 'saisir' ? 'border-blue-650 text-blue-700' : 'border-transparent text-gray-500'
          }`}
        >
          Rapporter un Incident / Sanction
        </button>
        <button
          onClick={() => setDiscTab('presences')}
          className={`py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
            discTab === 'presences' ? 'border-blue-650 text-blue-700' : 'border-transparent text-gray-500'
          }`}
        >
          Suivi Présences & Rapports Mensuels
        </button>
        <button
          onClick={() => setDiscTab('profil')}
          className={`py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
            discTab === 'profil' ? 'border-blue-650 text-blue-700' : 'border-transparent text-gray-500'
          }`}
        >
          Mon Profil d'Agent
        </button>
      </div>

      {/* Records listing search */}
      {discTab === 'liste' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-semibold text-gray-700">Filtrer par catégorie :</span>
              <select
                className="bg-gray-100 border p-1 rounded-md text-xs font-bold"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="TOUS">Toutes les fiches scolaires (Absences, Sanctions, Récompenses)</option>
                <option value="ABSENCE">Absences uniquement</option>
                <option value="RETARD">Retards uniquement</option>
                <option value="SANCTION">Sanctions disciplinaires</option>
                <option value="RECOMPENSE">Mérites & Récompenses d'honneur</option>
              </select>
            </div>
            <span className="text-[10px] font-mono text-gray-500 uppercase">Ordre Chronologique</span>
          </div>

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                <tr>
                  <th className="p-3">Type</th>
                  <th className="p-3">Élève concerné</th>
                  <th className="p-3">Classe Level</th>
                  <th className="p-3">Motif de la Décision / Infraction</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Rapporteur</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-400">Aucun signalement disciplinaire dans votre base de données.</td>
                  </tr>
                ) : (
                  filteredRecords.map(rec => (
                    <tr key={rec.id} className="hover:bg-gray-50/50">
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rec.type === 'SANCTION' ? 'bg-red-50 text-red-800 border border-red-100' :
                          rec.type === 'RECOMPENSE' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' :
                          rec.type === 'ABSENCE' ? 'bg-amber-50 text-amber-800 border border-amber-100' :
                          'bg-purple-50 text-purple-800 border border-purple-100'
                        }`}>
                          {rec.category}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{rec.studentName}</div>
                      </td>
                      <td className="p-3 font-mono font-bold">{rec.className}</td>
                      <td className="p-3 max-w-[240px] text-gray-650 leading-relaxed italic">
                        "{rec.details}"
                      </td>
                      <td className="p-3 font-mono text-gray-400">{rec.date}</td>
                      <td className="p-3 font-semibold text-gray-600">{rec.reporter}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="text-red-505 hover:text-red-700 font-bold p-1 hover:underline"
                        >
                          Retirer
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Saisir incident form */}
      {discTab === 'saisir' && (
        <form onSubmit={handleCreateRecordSubmit} className="bg-white border rounded-3xl p-6 shadow-sm space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-gray-900 border-b pb-2">Nouveau Signalement Conducteur d'Élève</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Élève concerné *</label>
              <select
                className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                {myStudents.map(s => (
                  <option key={s.id} value={s.id}>{s.lastName} {s.firstName} ({s.classLevel})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Nature de la notification *</label>
              <select
                className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                value={recordType}
                onChange={(e) => handleTypeChange(e.target.value as any)}
              >
                <option value="SANCTION">Sanction Scolaire (Observation, Exclusion...)</option>
                <option value="RECOMPENSE">Mérite d'Éleve (Félicitations, Honneur...)</option>
                <option value="ABSENCE">Absence simple</option>
                <option value="RETARD">Retard matinal</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Catégorie Spécifique *</label>
              {recordType === 'SANCTION' ? (
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={recordCategory}
                  onChange={(e) => setRecordCategory(e.target.value as any)}
                >
                  <option value="Observation">Observation</option>
                  <option value="Avertissement">Avertissement</option>
                  <option value="Blâme">Blâme officiel</option>
                  <option value="Suspension">Suspension temporaire</option>
                  <option value="Exclusion">Exclusion définitive</option>
                </select>
              ) : recordType === 'RECOMPENSE' ? (
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={recordCategory}
                  onChange={(e) => setRecordCategory(e.target.value as any)}
                >
                  <option value="Félicitations">Félicitations de Direction</option>
                  <option value="Diplôme d'honneur">Diplôme d'Honneur de Maniema</option>
                  <option value="Encouragement">Encouragement</option>
                </select>
              ) : recordType === 'ABSENCE' ? (
                <input
                  type="text"
                  disabled
                  className="w-full bg-gray-50 border p-2 text-xs rounded-lg font-bold"
                  value="Absence"
                />
              ) : (
                <input
                  type="text"
                  disabled
                  className="w-full bg-gray-50 border p-2 text-xs rounded-lg font-bold"
                  value="Retard"
                />
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Date d'Incident *</label>
              <input
                type="date"
                required
                className="w-full bg-white border p-2 text-xs rounded-lg"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Motifs & Observations exhaustives *</label>
            <textarea
              required
              rows={3}
              placeholder="Ex: Arrivé à l'établissement à 08h15 fatigué et sans son cahier de devoirs."
              className="w-full bg-white border p-3.5 text-xs rounded-lg"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDiscTab('liste')}
              className="px-3 py-1.5 border hover:bg-gray-150 rounded"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded"
            >
              Publier la fiche disciplinaire
            </button>
          </div>
        </form>
      )}

      {discTab === 'presences' && (
        <TeacherABS 
          students={myStudents} 
          currentClassLevel={myStudents[0]?.classLevel || '7ème Année'} 
          allowClassSelection={true} 
        />
      )}

      {discTab === 'profil' && (
        <PersonnelProfileEditor
          currentPersonnelId={currentPersonnelId}
          personnel={personnel}
          onUpdatePersonnel={onUpdatePersonnel}
          modificationLogs={modificationLogs}
          onAddModificationLog={onAddModificationLog}
        />
      )}
    </div>
  );
}
