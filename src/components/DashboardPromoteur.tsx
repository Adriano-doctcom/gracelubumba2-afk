import React, { useState } from 'react';
import { 
  Building, TrendingUp, Users, DollarSign, ShieldCheck, CheckCircle2, 
  Briefcase, PlusCircle, FileText, GraduationCap, Scale, User, 
  Check, Info, FileSpreadsheet, List, Lock, Activity, Award
} from 'lucide-react';
import { 
  School, Student, Teacher, Course, Grade, Personnel, 
  FinancialTransaction, OnlineRegistration, DisciplinaryRecord, ModificationLog, SchoolFeeConfig, SalaryCategoryConfig, SalaryPayment 
} from '../types';
import DashboardDirector from './DashboardDirector';
import DashboardStudies from './DashboardStudies';
import DashboardTeacher from './DashboardTeacher';
import DashboardFinance from './DashboardFinance';
import DashboardSecretary from './DashboardSecretary';
import PersonnelProfileEditor from './PersonnelProfileEditor';

interface DashboardPromoteurProps {
  currentSchoolId: string;
  schools: School[];
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  grades: Grade[];
  personnel: Personnel[];
  transactions: FinancialTransaction[];
  registrations: OnlineRegistration[];
  disciplineRecords: DisciplinaryRecord[];
  modificationLogs: ModificationLog[];
  feeConfigs?: SchoolFeeConfig[];
  salaryConfigs?: SalaryCategoryConfig[];
  salaryPayments?: SalaryPayment[];
  currentPersonnelId: string;
  onUpdateRegistrations?: (regs: OnlineRegistration[]) => void;
  onUpdateStudents: (students: Student[]) => void;
  onUpdateTeachers: (teachers: Teacher[]) => void;
  onUpdateSchools: (schools: School[]) => void;
  onUpdatePersonnel: (pers: Personnel[]) => void;
  onUpdateTransactions?: (txs: FinancialTransaction[]) => void;
  onUpdateCourses: (courses: Course[]) => void;
  onUpdateGrades: (grades: Grade[]) => void;
  onUpdateFeeConfigs?: (configs: SchoolFeeConfig[]) => void;
  onUpdateSalaryConfigs?: (configs: SalaryCategoryConfig[]) => void;
  onUpdateSalaryPayments?: (payments: SalaryPayment[]) => void;
  onAddModificationLog?: (log: ModificationLog) => void;
}

export default function DashboardPromoteur({
  currentSchoolId,
  schools,
  students,
  teachers,
  courses,
  grades,
  personnel,
  transactions,
  registrations,
  disciplineRecords,
  modificationLogs,
  feeConfigs = [],
  salaryConfigs = [],
  salaryPayments = [],
  currentPersonnelId,
  onUpdateRegistrations,
  onUpdateStudents,
  onUpdateTeachers,
  onUpdateSchools,
  onUpdatePersonnel,
  onUpdateTransactions,
  onUpdateCourses,
  onUpdateGrades,
  onUpdateFeeConfigs,
  onUpdateSalaryConfigs = () => {},
  onUpdateSalaryPayments = () => {},
  onAddModificationLog
}: DashboardPromoteurProps) {

  const mySchool = schools.find(s => s.id === currentSchoolId) || schools[0];

  // Primary active workspace tab
  const [activeTab, setActiveTab] = useState<'strategique' | 'directeur' | 'studies' | 'enseignant' | 'finance' | 'secretaire' | 'profil'>('strategique');

  // Promoter strategy states
  const [strategicGoals, setStrategicGoals] = useState<string[]>([
    "Étendre la capacité d'accueil en construisant 3 nouvelles salles de classe secondaires.",
    "Acheter un lot de 50 ordinateurs portables pour le laboratoire informatique avant septembre.",
    "Déployer la formation continue des enseignants sur les nouveaux programmes d'enseignement.",
    "Garantir un taux de réussite aux examens d'État supérieur à 95%."
  ]);
  const [newGoal, setNewGoal] = useState('');
  
  // Budget validation state
  const [isBudgetApproved, setIsBudgetApproved] = useState<boolean>(true);
  const [investments, setInvestments] = useState<Array<{id: string, title: string, cost: number, status: 'Prévu' | 'Validé' | 'Refusé'}>>([
    { id: '1', title: 'Rénovation de la toiture du bâtiment principal', cost: 4500, status: 'Validé' },
    { id: '2', title: 'Acquisition de manuels de chimie et de physique', cost: 1200, status: 'Prévu' },
    { id: '3', title: 'Installation de panneaux solaires', cost: 7800, status: 'Prévu' }
  ]);
  const [newInvestTitle, setNewInvestTitle] = useState('');
  const [newInvestCost, setNewInvestCost] = useState('');

  // Filtering students by classes & options
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedOption, setSelectedOption] = useState<string>('all');
  
  // Search query for finance payments
  const [searchPayment, setSearchPayment] = useState('');

  // Promoter advanced finance report filters
  const [finClass, setFinClass] = useState('all');
  const [finFeeType, setFinFeeType] = useState('all');
  const [finDateStart, setFinDateStart] = useState('');
  const [finDateEnd, setFinDateEnd] = useState('');
  const [finSearchText, setFinSearchText] = useState('');
  const [finType, setFinType] = useState<'all' | 'RECETTE' | 'DEPENSE'>('all');

  // Extract school context lists
  const schoolStudents = students.filter(s => s.schoolId === mySchool.id);
  const schoolTeachers = teachers.filter(t => t.schoolId === mySchool.id);
  const schoolPersonnel = personnel.filter(p => p.schoolId === mySchool.id);
  const schoolTransactions = transactions.filter(t => t.schoolId === mySchool.id);

  // Financial status
  const totalReceipts = schoolTransactions
    .filter(t => t.type === 'RECETTE')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = schoolTransactions
    .filter(t => t.type === 'DEPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const schoolBalance = totalReceipts - totalExpenses;

  // Add a strategy goal
  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    setStrategicGoals([...strategicGoals, newGoal.trim()]);
    setNewGoal('');
    if (onAddModificationLog) {
      onAddModificationLog({
        id: 'log-' + Date.now(),
        targetId: currentPersonnelId,
        targetType: 'PERSONNEL',
        targetName: "Espace Promoteur",
        changedField: "Objectifs Stratégiques",
        oldValue: "Ajout d'un nouvel objectif",
        newValue: newGoal,
        changedBy: "Promoteur de l'école",
        userRole: 'PROMOTEUR',
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toLocaleString()
      });
    }
  };

  // Add an investment plan
  const handleAddInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvestTitle.trim() || !newInvestCost) return;
    setInvestments([...investments, {
      id: 'inv-' + Date.now(),
      title: newInvestTitle.trim(),
      cost: parseFloat(newInvestCost),
      status: 'Prévu'
    }]);
    setNewInvestTitle('');
    setNewInvestCost('');
  };

  // Change investment status
  const toggleInvestStatus = (id: string, newStatus: 'Validé' | 'Refusé') => {
    setInvestments(prev => prev.map(inv => inv.id === id ? { ...inv, status: newStatus } : inv));
    const invItem = investments.find(inv => inv.id === id);
    if (onAddModificationLog && invItem) {
      onAddModificationLog({
        id: 'log-' + Date.now(),
        targetId: currentPersonnelId,
        targetType: 'PERSONNEL',
        targetName: "Espace Promoteur",
        changedField: `Investissement: ${invItem.title}`,
        oldValue: invItem.status,
        newValue: newStatus,
        changedBy: "Promoteur de l'école",
        userRole: 'PROMOTEUR',
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toLocaleString()
      });
    }
  };

  // Unique list of options and classes from registered school config
  const availableOptions = Array.from(new Set(mySchool.options || [])).sort() as string[];
  const availableClasses = Array.from(new Set(mySchool.classes || [])).sort() as string[];

  // Filter students
  const filteredStudents = schoolStudents.filter(s => {
    const classMatch = selectedClass === 'all' || s.classLevel === selectedClass;
    const optionMatch = selectedOption === 'all' || s.option === selectedOption;
    return classMatch && optionMatch;
  });

  // Filter transaction payments
  const filteredPayments = schoolTransactions.filter(t => {
    if (!t.studentId) return false;
    const student = schoolStudents.find(s => s.id === t.studentId);
    if (!student) return false;
    
    if (t.type !== 'RECETTE') return false;

    const fullName = `${student.firstName} ${student.postName} ${student.lastName}`.toLowerCase();
    const matricule = student.matricule.toLowerCase();
    const query = searchPayment.toLowerCase();

    return fullName.includes(query) || matricule.includes(query);
  });

  // Extract all unique fee types for selection
  const availableFeeTypes = Array.from(new Set(schoolTransactions.map(t => t.feeType).filter(Boolean))) as string[];

  // Advanced filtered transactions for Promoter
  const promoterFilteredFinances = schoolTransactions.filter(t => {
    // 1. Filter by transaction type
    if (finType !== 'all' && t.type !== finType) return false;

    // 2. Filter by student class (if transaction belongs to a student)
    if (finClass !== 'all') {
      if (!t.studentId) return false;
      const student = schoolStudents.find(s => s.id === t.studentId);
      if (!student || student.classLevel !== finClass) return false;
    }

    // 3. Filter by fee type (type de frais)
    if (finFeeType !== 'all' && t.feeType !== finFeeType) return false;

    // 4. Filter by date start
    if (finDateStart && t.date < finDateStart) return false;

    // 5. Filter by date end
    if (finDateEnd && t.date > finDateEnd) return false;

    // 6. Filter by search text (student name, matricule, receipt, emitter, etc.)
    if (finSearchText.trim()) {
      const q = finSearchText.toLowerCase();
      const std = t.studentId ? schoolStudents.find(s => s.id === t.studentId) : null;
      const studentName = std ? `${std.firstName} ${std.postName} ${std.lastName}`.toLowerCase() : '';
      const studMatricule = std ? std.matricule.toLowerCase() : '';
      const receiptNum = (t.receiptNumber || '').toLowerCase();
      const emitterName = (t.emitter || '').toLowerCase();
      const reason = (t.feeType || '').toLowerCase();

      const match = studentName.includes(q) || studMatricule.includes(q) || receiptNum.includes(q) || emitterName.includes(q) || reason.includes(q);
      if (!match) return false;
    }

    return true;
  });

  const handleExportToExcel = () => {
    let csvContent = "\ufeff"; // BOM for Excel accent support
    csvContent += "ID;Date;Type;Type de Frais;Élève;Matricule;Classe;Émetteur;Récepteur;Numéro Reçu;Montant (USD);Statut\n";
    
    promoterFilteredFinances.forEach(t => {
      const std = t.studentId ? schoolStudents.find(s => s.id === t.studentId) : null;
      const stdName = std ? `${std.firstName} ${std.postName} ${std.lastName}` : "Général / Fonctionnement";
      const stdMat = std ? std.matricule : "N/A";
      const stdClass = std ? std.classLevel : "N/A";
      
      const row = [
        t.id,
        t.date,
        t.type,
        t.feeType,
        stdName,
        stdMat,
        stdClass,
        t.emitter || "N/A",
        t.receiver,
        t.receiptNumber || t.id.slice(0, 8).toUpperCase(),
        t.amount,
        t.status
      ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(";");
      
      csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const encodedUri = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `COMPTABILITE_GEMA_Export_${mySchool.abbreviation}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(encodedUri);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Promoter Header Card */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-blue-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-80 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold leading-none bg-purple-500/20 border border-purple-400/30 text-purple-200">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
              Espace de Supervision & Gouvernance Administrative
            </div>
            <h2 className="text-2xl font-black tracking-tight mt-1">
              Cabinet du Promoteur Fondateur
            </h2>
            <p className="text-xs text-indigo-100 max-w-xl">
              Supervisez, financez, contrôlez la qualité et validez les budgets stratégiques de votre établissement scolaire <strong className="text-white">{mySchool.name}</strong> en temps réel.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4 shrink-0 font-mono text-xs">
            <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] text-indigo-200 block uppercase font-bold">Total Recettes</span>
              <strong className="text-base text-emerald-300">{(totalReceipts || 0).toLocaleString()} USD</strong>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] text-indigo-200 block uppercase font-bold">Total Dépenses</span>
              <strong className="text-base text-red-300">{(totalExpenses || 0).toLocaleString()} USD</strong>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] text-indigo-200 block uppercase font-bold">Solde Caisse</span>
              <strong className="text-base text-purple-200">{(schoolBalance || 0).toLocaleString()} USD</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Promoter Sub-Workspace Toolbar Selection */}
      <div className="bg-white border border-gray-200 p-2 rounded-2xl shadow-xs overflow-x-auto flex gap-1 scrollbar-thin">
        <button
          onClick={() => setActiveTab('strategique')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'strategique' 
              ? 'bg-purple-900 text-white shadow-xs' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Activity className="w-4 h-4" />
          Pilote & Tableau de bord
        </button>
        <button
          onClick={() => setActiveTab('directeur')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            activeTab === 'directeur' 
              ? 'bg-blue-600 text-white' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Vue Préfet / Directeur
        </button>
        <button
          onClick={() => setActiveTab('studies')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            activeTab === 'studies' 
              ? 'bg-indigo-600 text-white' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Vue Dir. d'Études
        </button>
        <button
          onClick={() => setActiveTab('finance')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            activeTab === 'finance' 
              ? 'bg-emerald-600 text-white' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          Vue Caisse / Finances
        </button>
        <button
          onClick={() => setActiveTab('secretaire')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            activeTab === 'secretaire' 
              ? 'bg-teal-600 text-white' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Vue Secrétaire
        </button>
        <button
          onClick={() => setActiveTab('enseignant')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            activeTab === 'enseignant' 
              ? 'bg-sky-600 text-white' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Vue Enseignants
        </button>
        <button
          onClick={() => setActiveTab('profil')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
            activeTab === 'profil' 
              ? 'bg-gray-800 text-white' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Modifier Mon Profil
        </button>
      </div>

      {/* RENDER SPACE CHOSEN */}
      {activeTab === 'strategique' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT AND MIDDLE CONTENT: Strategic Plans and Financial Controls */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Real-time payments tracking dashboard container */}
            <div className="bg-white border rounded-3xl p-5 shadow-2xs">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    Tableau de Bord des Paiements des Élèves (Temps Réel)
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Outil de contrôle immédiat de la caisse d'établissement par le fondateur
                  </p>
                </div>
                
                <input
                  type="text"
                  placeholder="Rechercher par Nom / Matricule élève..."
                  className="bg-gray-50 border px-3 py-1.5 text-xs rounded-xl text-slate-800 focus:outline-indigo-600 w-full sm:w-64"
                  value={searchPayment}
                  onChange={(e) => setSearchPayment(e.target.value)}
                />
              </div>

              {/* Transactions list */}
              <div className="overflow-x-auto border rounded-2xl">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-gray-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b">
                    <tr>
                      <th className="p-3">Réf/Date</th>
                      <th className="p-3">Élève</th>
                      <th className="p-3">Classe & Option</th>
                      <th className="p-3">Motif de paiement</th>
                      <th className="p-3 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-gray-400">
                          {searchPayment ? "Aucun versement ne correspond" : "Aucun versement enregistré sur la caisse."}
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map(t => {
                        const studentDetails = schoolStudents.find(s => s.id === t.studentId);
                        return (
                          <tr key={t.id} className="hover:bg-gray-50/70">
                            <td className="p-3">
                              <div className="font-mono font-bold text-indigo-700">{t.receiptNumber || t.id.slice(0, 8).toUpperCase()}</div>
                              <div className="text-[10px] text-gray-400">{t.date}</div>
                            </td>
                            <td className="p-3 font-semibold text-slate-900">
                              {studentDetails ? `${studentDetails.firstName} ${studentDetails.postName} ${studentDetails.lastName}` : "Élève anonyme"}
                              {studentDetails && (
                                <div className="text-[9px] text-slate-400 font-mono">{studentDetails.matricule}</div>
                              )}
                            </td>
                            <td className="p-3">
                              <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold">
                                {studentDetails?.classLevel || "N/A"}
                              </span>
                              {studentDetails?.option && (
                                <span className="bg-purple-50 text-purple-800 px-2 py-0.5 rounded text-[10px] font-bold ml-1">
                                  {studentDetails.option}
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-slate-600 font-medium">{t.feeType}</td>
                            <td className="p-3 text-right font-bold text-emerald-600">+{t.amount.toLocaleString()} USD</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Students visualizer by Classes & Options */}
            <div className="bg-white border rounded-3xl p-5 shadow-2xs">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Registre des Élèves par Classes & Options ({filteredStudents.length} élèves)
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Registre analytique global de tous les inscrits sous tutelle du promoteur
                  </p>
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  <select
                    className="bg-gray-50 border p-1 rounded-lg text-xs font-semibold cursor-pointer"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    <option value="all">Toutes les classes</option>
                    {availableClasses.map(cl => (
                      <option key={cl} value={cl}>{cl}</option>
                    ))}
                  </select>

                  <select
                    className="bg-gray-50 border p-1 rounded-lg text-xs font-semibold cursor-pointer"
                    value={selectedOption}
                    onChange={(e) => setSelectedOption(e.target.value)}
                  >
                    <option value="all">Toutes les options</option>
                    {availableOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Students grid or list view */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredStudents.length === 0 ? (
                  <div className="col-span-full py-6 text-center text-gray-400 text-xs">
                    Aucun élève enregistré pour ce filtre.
                  </div>
                ) : (
                  filteredStudents.slice(0, 12).map(s => (
                    <div key={s.id} className="border border-slate-100 rounded-xl p-3 flex items-center gap-3 hover:bg-slate-50/50 transition duration-150">
                      {s.photoUrl ? (
                        <img src={s.photoUrl} className="w-10 h-10 object-cover rounded-lg shrink-0" alt="Avatar" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                          {s.firstName[0]}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-slate-800 truncate">{s.firstName} {s.lastName}</h4>
                        <span className="text-[9px] font-mono font-semibold text-indigo-600 bg-indigo-50 px-1 rounded block w-fit mt-0.5">{s.matricule}</span>
                        <p className="text-[10px] text-gray-500 mt-0.5 truncate">{s.classLevel} {s.option ? `| ${s.option}` : ''}</p>
                      </div>
                    </div>
                  ))
                )}
                {filteredStudents.length > 12 && (
                  <button 
                    onClick={() => setActiveTab('secretaire')}
                    className="col-span-full border border-dashed border-purple-200/60 p-2.5 text-center text-[11px] font-bold text-purple-700 bg-purple-50/30 rounded-xl hover:bg-purple-50 transition duration-150"
                  >
                    Voir l'intégralité des {filteredStudents.length} élèves sur l'espace Secrétariat →
                  </button>
                )}
              </div>
            </div>

            {/* Strategic Development & Goals Area */}
            <div className="bg-white border rounded-3xl p-5 shadow-2xs space-y-4">
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-700" />
                  Gouvernance Éducative : Objectifs Stratégiques & Extensions
                </h3>
                <p className="text-[11px] text-gray-500">
                  Définissez la vision d'avenir et les grands jalons de développement de votre école privée
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Strategic Objectives List */}
                <div className="border border-purple-100 rounded-2xl p-4 bg-purple-50/20">
                  <h4 className="text-[11px] font-bold text-purple-950 uppercase tracking-wider mb-2">Axes d'Orientations Scolaires</h4>
                  <ul className="space-y-2">
                    {strategicGoals.map((goal, idx) => (
                      <li key={idx} className="flex gap-2 text-xs text-slate-700 font-medium">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <form onSubmit={handleAddGoal} className="mt-4 flex gap-2">
                    <input
                      type="text"
                      className="bg-white border rounded-xl px-3 py-1.5 text-xs text-slate-900 w-full font-medium"
                      placeholder="Nouvel axe stratégique..."
                      value={newGoal}
                      onChange={(e) => setNewGoal(e.target.value)}
                    />
                    <button type="submit" className="bg-purple-900 hover:bg-purple-950 text-white p-1.5 rounded-xl cursor-pointer">
                      <PlusCircle className="w-4 h-4" />
                    </button>
                  </form>
                </div>

                {/* Investment Validation Card */}
                <div className="border border-slate-100 rounded-2xl p-4">
                  <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-2">Décisions d'Investissements d'Équipements</h4>
                  <div className="space-y-3">
                    {investments.map(inv => (
                      <div key={inv.id} className="bg-slate-50 p-2.5 rounded-xl flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{inv.title}</p>
                          <span className="font-mono text-[10px] text-slate-500">{inv.cost} USD</span>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          {inv.status === 'Prévu' ? (
                            <>
                              <button 
                                onClick={() => toggleInvestStatus(inv.id, 'Validé')}
                                className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 p-1 rounded-md text-[10px] font-bold cursor-pointer"
                              >
                                Valider
                              </button>
                              <button
                                onClick={() => toggleInvestStatus(inv.id, 'Refusé')}
                                className="bg-rose-100 text-rose-800 hover:bg-rose-200 p-1 rounded-md text-[10px] font-bold cursor-pointer"
                              >
                                Rejeter
                              </button>
                            </>
                          ) : (
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              inv.status === 'Validé' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {inv.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddInvestment} className="mt-3 grid grid-cols-3 gap-2">
                    <input
                      type="text" required
                      className="col-span-2 bg-white border rounded-lg px-2 py-1 text-[11px] text-slate-900 font-medium"
                      placeholder="Ex: Labo PC math"
                      value={newInvestTitle}
                      onChange={(e) => setNewInvestTitle(e.target.value)}
                    />
                    <input
                      type="number" required
                      className="bg-white border rounded-lg px-2 py-1 text-[11px] text-slate-900 font-medium"
                      placeholder="USD"
                      value={newInvestCost}
                      onChange={(e) => setNewInvestCost(e.target.value)}
                    />
                    <button type="submit" className="col-span-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] py-1.5 rounded-lg cursor-pointer">
                      + Proposer un Investissement
                    </button>
                  </form>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT SIDEBAR: Board Control Panel: Budget validation + Salarial, Recruitment */}
          <div className="space-y-6">
            
            {/* Operational Budget Validation */}
            <div className="bg-gradient-to-br from-indigo-50/70 to-purple-50/70 border border-indigo-150 p-5 rounded-3xl shadow-3xs">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-indigo-700" />
                Dépôt & Validation Budgétaire Annuelle
              </h3>
              <p className="text-[11px] text-slate-600 mt-1">
                Votez ou donnez votre approbation directe au budget d'exploitation annuel présenté par le Comptable Financier et le Préfet.
              </p>

              <div className="my-4 p-4 rounded-xl bg-white border border-indigo-100 text-center">
                <span className="text-[10px] text-gray-400 block font-bold uppercase">BUDGET GLOBAL VOTÉ (2026-2027)</span>
                <span className="text-xl font-black text-indigo-900 font-mono">145,000 USD</span>
                <div className="flex justify-center gap-2 mt-3">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                    isBudgetApproved 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {isBudgetApproved ? '● BUDGET GLOBAL APPROUVÉ' : '○ EN COMPROMIS AVEC COMITÉ'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    setIsBudgetApproved(!isBudgetApproved);
                    if (onAddModificationLog) {
                      onAddModificationLog({
                        id: 'log-' + Date.now(),
                        targetId: currentPersonnelId,
                        targetType: 'PERSONNEL',
                        targetName: "Espace Promoteur",
                        changedField: "Statut Approbation Budget",
                        oldValue: isBudgetApproved ? 'APPROUVE' : 'NON_APPROUVE',
                        newValue: !isBudgetApproved ? 'APPROUVE' : 'NON_APPROUVE',
                        changedBy: "Promoteur de l'école",
                        userRole: 'PROMOTEUR',
                        date: new Date().toISOString().split('T')[0],
                        timestamp: new Date().toLocaleString()
                      });
                    }
                  }}
                  className={`w-full py-2.5 text-xs font-bold rounded-xl transition duration-150 cursor-pointer text-center block ${
                    isBudgetApproved 
                      ? 'bg-amber-600 hover:bg-amber-700 text-white' 
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isBudgetApproved ? "Suspendre l'approbation du budget" : "Approuver et Libérer le Budget Global"}
                </button>
              </div>
            </div>

            {/* School Administration cadre recruiters list */}
            <div className="bg-white border rounded-3xl p-5 shadow-2xs">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mb-1.5">
                <Briefcase className="w-4 h-4 text-purple-700" />
                Nomination & Contrôle des Responsables
              </h3>
              <p className="text-[11px] text-gray-500">
                Liste des dirigeants nommés ou engagés par le propriétaire de l'établissement :
              </p>

              <div className="space-y-3 mt-4">
                {schoolPersonnel.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">Aucun cadre enregistré.</p>
                ) : (
                  schoolPersonnel.map(p => (
                    <div key={p.id} className="border border-slate-50 bg-slate-50/50 p-3 rounded-xl flex justify-between items-start">
                      <div className="min-w-0">
                        <strong className="text-xs text-slate-800 font-bold block truncate">{p.fullName}</strong>
                        <span className="text-[9px] uppercase font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded inline-block mt-1">
                          {p.role === 'DIRECTEUR' ? 'Directeur / Préfet' :
                           p.role === 'DIRECTEUR_ETUDES' ? 'Dir. des Études' :
                           p.role === 'FINANCIER' ? 'Comptable Financier' : p.role}
                        </span>
                        <div className="text-[9.5px] text-gray-500 font-medium mt-1">Engagé le: {p.hireDate}</div>
                      </div>
                      
                      <div className="shrink-0 text-right">
                        <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded text-[9px] font-bold block">
                          Actif
                        </span>
                        <button
                          onClick={() => setActiveTab('directeur')}
                          className="text-[9px] text-indigo-600 hover:underline font-bold mt-2 block cursor-pointer"
                        >
                          Gérer
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* General Administrative Information Audit Box */}
            <div className="bg-slate-50 rounded-2xl p-4.5 border text-xs text-slate-600 space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-800 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-purple-600" />
                Charte des Devoirs de l'Agent Promoteur
              </h4>
              <p className="text-[11px] leading-relaxed">
                Le Promoteur s'engage à garantir la solvabilité salariale des agents de l'école d'après les prévisions annuelles, à veiller à la qualité constante des enseignements pédagogiques dispensés, et de concourir à la conservation saine du patrimoine immobilier et scientifique de l'établissement scolaire.
              </p>
            </div>

          </div>

        </div>
      ) : activeTab === 'directeur' ? (
        <div className="bg-white border rounded-3xl p-2.5 shadow-sm">
          <div className="bg-amber-50 text-amber-900 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs font-bold mb-4 flex justify-between items-center">
            <span>Vous opérez sous l'autorisation globale du Promoteur dans la vue Préfet / Directeur.</span>
            <button className="underline cursor-pointer" onClick={() => setActiveTab('strategique')}>Retourner au cabinet</button>
          </div>
          <DashboardDirector
            currentSchoolId={currentSchoolId}
            schools={schools}
            students={students}
            teachers={teachers}
            courses={courses}
            grades={grades}
            personnel={personnel}
            transactions={transactions}
            registrations={registrations}
            disciplineRecords={disciplineRecords}
            modificationLogs={modificationLogs}
            onUpdateRegistrations={onUpdateRegistrations}
            onUpdateStudents={onUpdateStudents}
            onUpdateTeachers={onUpdateTeachers}
            onUpdateSchools={onUpdateSchools}
            onUpdatePersonnel={onUpdatePersonnel}
            onUpdateTransactions={onUpdateTransactions}
            onAddModificationLog={onAddModificationLog}
          />
        </div>
      ) : activeTab === 'studies' ? (
        <div className="bg-white border rounded-3xl p-2.5 shadow-sm">
          <div className="bg-amber-50 text-amber-900 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs font-bold mb-4 flex justify-between items-center">
            <span>Vous opérez sous l'autorisation globale du Promoteur dans la vue Directeur des Études.</span>
            <button className="underline cursor-pointer" onClick={() => setActiveTab('strategique')}>Retourner au cabinet</button>
          </div>
          <DashboardStudies
            currentSchoolId={currentSchoolId}
            schools={schools}
            students={students}
            courses={courses}
            grades={grades}
            onUpdateCourses={onUpdateCourses}
            onUpdateStudents={onUpdateStudents}
            onUpdateGrades={onUpdateGrades}
            currentPersonnelId={currentPersonnelId}
            personnel={personnel}
            onUpdatePersonnel={onUpdatePersonnel}
            modificationLogs={modificationLogs}
            onAddModificationLog={onAddModificationLog}
          />
        </div>
      ) : activeTab === 'finance' ? (
        <div className="bg-white p-6 rounded-3xl border border-gray-150 space-y-6">
          <DashboardFinance
            currentSchoolId={currentSchoolId}
            schools={schools}
            students={students}
            feeConfigs={feeConfigs}
            transactions={transactions}
            onUpdateFeeConfigs={onUpdateFeeConfigs}
            onUpdateTransactions={onUpdateTransactions}
            currentPersonnelId={currentPersonnelId}
            personnel={personnel}
            onUpdatePersonnel={onUpdatePersonnel}
            modificationLogs={modificationLogs}
            salaryConfigs={salaryConfigs}
            salaryPayments={salaryPayments}
            onUpdateSalaryConfigs={onUpdateSalaryConfigs}
            onUpdateSalaryPayments={onUpdateSalaryPayments}
            registrations={registrations}
            onUpdateRegistrations={onUpdateRegistrations}
          />
        </div>
      ) : activeTab === 'secretaire' ? (
        <div className="bg-white border rounded-3xl p-2.5 shadow-sm">
          <div className="bg-amber-50 text-amber-900 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs font-bold mb-4 flex justify-between items-center">
            <span>Vous opérez sous l'autorisation globale du Promoteur dans la vue Secrétaire Scolaire.</span>
            <button className="underline cursor-pointer" onClick={() => setActiveTab('strategique')}>Retourner au cabinet</button>
          </div>
          <DashboardSecretary
            currentSchoolId={currentSchoolId}
            schools={schools}
            students={students}
            registrations={registrations}
            onUpdateStudents={onUpdateStudents}
            onUpdateRegistrations={onUpdateRegistrations || (() => {})}
            currentPersonnelId={currentPersonnelId}
            personnel={personnel}
            onUpdatePersonnel={onUpdatePersonnel}
            modificationLogs={modificationLogs}
            onAddModificationLog={onAddModificationLog}
          />
        </div>
      ) : activeTab === 'enseignant' ? (
        <div className="bg-white border rounded-3xl p-2.5 shadow-sm">
          <div className="bg-amber-50 text-amber-900 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs font-bold mb-4 flex justify-between items-center">
            <span>Vous opérez sous l'autorisation globale du Promoteur dans la vue Enseignants.</span>
            <button className="underline cursor-pointer" onClick={() => setActiveTab('strategique')}>Retourner au cabinet</button>
          </div>
          <DashboardTeacher
            currentTeacherId="tch-demo-prom"
            schools={schools}
            students={students}
            teachers={teachers}
            courses={courses}
            grades={grades}
            onUpdateGrades={onUpdateGrades}
            onUpdateCourses={onUpdateCourses}
            currentPersonnelId={currentPersonnelId}
            personnel={personnel}
            onUpdatePersonnel={onUpdatePersonnel}
            modificationLogs={modificationLogs}
            onAddModificationLog={onAddModificationLog}
          />
        </div>
      ) : (
        <div className="bg-white border rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-950 text-sm">Mon Profil Personnel de Promoteur</h3>
            <button className="text-xs font-bold text-indigo-600 underline" onClick={() => setActiveTab('strategique')}>Retourner au cabinet</button>
          </div>
          <PersonnelProfileEditor
            currentPersonnelId={currentPersonnelId}
            personnel={personnel}
            onUpdatePersonnel={onUpdatePersonnel}
            modificationLogs={modificationLogs}
            onAddModificationLog={onAddModificationLog || (() => {})}
          />
        </div>
      )}

    </div>
  );
}
