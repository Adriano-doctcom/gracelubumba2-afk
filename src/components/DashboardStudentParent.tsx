import React, { useState } from 'react';
import { School, Student, Course, Grade, FinancialTransaction, DisciplinaryRecord, OnlineRegistration, ModificationLog, SystemNotification } from '../types';
import { calculateStudentSuccess, calculateStudentRank } from '../mockData';
import { 
  Award, Download, BookOpen, DollarSign, Wallet, FileText, 
  CheckCircle2, AlertCircle, TrendingUp, Users, Calendar, 
  ArrowRight, Printer, Search, School as SchoolIcon, CreditCard, Sparkles, UserCheck,
  LayoutDashboard, Clock, Activity, ClipboardList, RefreshCw, Info, History
 } from 'lucide-react';
import InstructionModal from './InstructionModal';

interface DashboardStudentParentProps {
  initialStudentId?: string;
  schools: School[];
  students: Student[];
  courses: Course[];
  grades: Grade[];
  transactions: FinancialTransaction[];
  resultsPublished: boolean;
  disciplineRecords?: DisciplinaryRecord[];
  registrations?: OnlineRegistration[];
  modificationLogs?: ModificationLog[];
  notifications?: SystemNotification[];
  onUpdateStudents?: (list: Student[]) => void;
}

export default function DashboardStudentParent({
  initialStudentId = 'std-1',
  schools,
  students,
  courses,
  grades,
  transactions,
  resultsPublished,
  disciplineRecords = [],
  registrations = [],
  modificationLogs = [],
  notifications = [],
  onUpdateStudents
}: DashboardStudentParentProps) {
  // Find default student, fallback if none matches
  const defaultStudent = students.find(s => s.id === initialStudentId) || students[0];
  const [selectedStudent, setSelectedStudent] = useState<Student>(defaultStudent);
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'points' | 'classement' | 'finance' | 'history' | 'profil'>('dashboard');
  const [showInstructionModal, setShowInstructionModal] = useState(false);
  
  // Child Search input
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');

  // Handle student search by matricule or full name
  const handleStudentSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;

    const found = students.find(s => 
      s.matricule.toLowerCase() === query ||
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(query) ||
      `${s.lastName} ${s.postName}`.toLowerCase().includes(query)
    );

    if (found) {
      setSelectedStudent(found);
      setSearchError('');
      setSearchQuery('');
    } else {
      setSearchError("Aucun élève trouvé. Utilisez son matricule exact (ex: GEMa-26-001) ou son nom d'étudiant.");
    }
  };

  // Calculations for current selected student
  const studentSchool = schools.find(s => s.id === selectedStudent.schoolId);
  const metrics = calculateStudentSuccess(selectedStudent, courses, grades);
  const rankInfo = calculateStudentRank(selectedStudent.id, selectedStudent.classLevel, selectedStudent.schoolId, students, courses, grades);

  // Filter courses for student class Level
  const studentCourses = courses.filter(c => 
    c.classLevel === selectedStudent.classLevel && c.schoolId === selectedStudent.schoolId
  );

  // Student specific transactions
  const studentTx = transactions.filter(t => 
    t.studentId === selectedStudent.id && t.schoolId === selectedStudent.schoolId
  );

  // Calculate fees summaries
  const minervalPaid = studentTx
    .filter(t => t.feeType === 'Minerval' && t.status === 'Payé')
    .reduce((sum, t) => sum + t.amount, 0);

  const minervalAcompte = studentTx
    .filter(t => t.feeType === 'Minerval' && t.status === 'Acompte')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalMinervalPaid = minervalPaid + minervalAcompte;

  // Static school fee configurations fallback if empty
  const minervalTarget = 80; // Standard demo target

  const getFeePaidAmount = (type: string) => {
    return studentTx
      .filter(t => t.feeType === type && (t.status === 'Payé' || t.status === 'Acompte'))
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getExtExamenPaidAmount = () => {
    // Both 'Examen' and "Examen d'Etat" count for State Exams
    return studentTx
      .filter(t => (t.feeType === "Examen d'Etat" || t.feeType === 'Examen') && (t.status === 'Payé' || t.status === 'Acompte'))
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const feeConfigs = [
    {
      key: 'inscription',
      label: "Frais d'Inscription",
      exige: 15,
      paye: getFeePaidAmount('Inscription'),
      typeKey: 'Inscription',
      description: 'Frais d\'inscription administrative annuelle obligatoires',
      color: 'bg-emerald-600',
      textColor: 'text-emerald-800',
      bgColor: 'bg-emerald-50/50 border-emerald-200'
    },
    {
      key: 'minerval',
      label: 'Minerval / Scolarité',
      exige: minervalTarget, // 80
      paye: totalMinervalPaid,
      typeKey: 'Minerval',
      description: 'Droit de scolarité annuel obligatoire de l\'établissement',
      color: 'bg-indigo-600',
      textColor: 'text-indigo-800',
      bgColor: 'bg-indigo-50/50 border-indigo-200'
    },
    {
      key: 'bulletin',
      label: 'Bulletin Scolaire',
      exige: 10,
      paye: getFeePaidAmount('Bulletin'),
      typeKey: 'Bulletin',
      description: 'Production, numérisation et hébergement provincial',
      color: 'bg-blue-600',
      textColor: 'text-blue-800',
      bgColor: 'bg-blue-50/50 border-blue-200'
    },
    {
      key: 'solidarite',
      label: 'Frais de Solidarité',
      exige: 5,
      paye: getFeePaidAmount('Solidarité'),
      typeKey: 'Solidarité',
      description: 'Entraide mutuelle et fonds urgences GEMA',
      color: 'bg-amber-600',
      textColor: 'text-amber-800',
      bgColor: 'bg-amber-50/50 border-amber-200'
    },
    {
      key: 'dissertation',
      label: 'Frais de Dissertation',
      exige: 12,
      paye: getFeePaidAmount('Dissertation'),
      typeKey: 'Dissertation',
      description: 'Épreuves préliminaires du cycle secondaire',
      color: 'bg-teal-600',
      textColor: 'text-teal-800',
      bgColor: 'bg-teal-50/50 border-teal-200'
    },
    {
      key: 'examen_etat',
      label: "Session d'Examen d'État",
      exige: 15,
      paye: getExtExamenPaidAmount(),
      typeKey: "Examen d'Etat",
      description: 'Frais administratifs officiels d\'examen de certification',
      color: 'bg-rose-600',
      textColor: 'text-rose-800',
      bgColor: 'bg-rose-50/50 border-rose-200'
    }
  ];

  const grandTotalExige = feeConfigs.reduce((sum, f) => sum + f.exige, 0);
  const grandTotalPaye = feeConfigs.reduce((sum, f) => sum + f.paye, 0);
  const grandTotalSolde = Math.max(0, grandTotalExige - grandTotalPaye);

  const handlePrintBulletin = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Welcome banner with student quick switcher */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-805 to-purple-900 text-white rounded-3xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6 no-print">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-indigo-600/60 px-2.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-widest text-indigo-100">
              Espace Numérique Élèves & Parents
            </span>
            <span className="text-[10px] bg-emerald-600 px-2.5 py-0.5 rounded-full font-sans font-bold text-white shadow-xs">
              Maniema Connect
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black">Workspace de {selectedStudent.firstName} {selectedStudent.lastName}</h1>
          <p className="text-xs text-indigo-200">
            Établissement actuel : <strong className="text-white">{studentSchool?.name} ({studentSchool?.abbreviation})</strong> &bull; Niveau d'étude : <strong className="text-white">{selectedStudent.classLevel}</strong>
          </p>
        </div>

        {/* Child search / matricule picker */}
        <div className="bg-white/10 p-4 rounded-2xl border border-white/15 w-full md:w-auto max-w-sm">
          <span className="text-[10px] font-bold text-amber-300 block mb-1">🔍 Consulter la fiche d'un autre élève :</span>
          <form onSubmit={handleStudentSearch} className="flex gap-1.5">
            <input
              type="text"
              placeholder="Ex: GEMa-26-001..."
              className="bg-slate-900/50 border border-indigo-500/30 text-white placeholder-indigo-300 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-300 w-full md:w-36"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button 
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-3 py-1.5 rounded-lg shadow-xs transition cursor-pointer shrink-0"
            >
              Rechercher
            </button>
          </form>
          {searchError && (
            <p className="text-[10px] text-red-300 font-medium mt-1 leading-tight">{searchError}</p>
          )}

          {/* Quick toggle child shortcuts */}
          <div className="flex flex-wrap gap-1 mt-2 border-t border-white/10 pt-2">
            <span className="text-[9px] text-indigo-300">Raccourcis:</span>
            {students.slice(0, 3).map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedStudent(s);
                  setSearchError('');
                }}
                className={`text-[9.5px] px-2 py-0.5 rounded transition ${
                  selectedStudent.id === s.id 
                    ? 'bg-white text-indigo-950 font-black' 
                    : 'bg-white/5 hover:bg-white/15 text-indigo-100 font-medium'
                }`}
              >
                {s.firstName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contextual Online Registration real-time notifications tracker */}
      {(() => {
        const myRegistrations = (registrations || []).filter(reg => {
          const emailMatch = reg.parentEmail && selectedStudent.parentEmail && reg.parentEmail.trim().toLowerCase() === selectedStudent.parentEmail.trim().toLowerCase();
          const matriculeMatch = reg.previousMatricule && reg.previousMatricule.trim().toUpperCase() === selectedStudent.matricule.trim().toUpperCase();
          const nameMatch = reg.studentLastName && selectedStudent.lastName &&
                            reg.studentLastName.trim().toLowerCase() === selectedStudent.lastName.trim().toLowerCase() && 
                            reg.studentFirstName.trim().toLowerCase() === selectedStudent.firstName.trim().toLowerCase();
          return emailMatch || matriculeMatch || nameMatch;
        });

        if (myRegistrations.length === 0) return null;

        return (
          <div className="bg-slate-950 border border-slate-800 p-6 rounded-3xl text-white shadow-xl space-y-4 no-print animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1.5 flex-1 w-full font-serif">
                <div className="inline-flex py-0.5 px-2 bg-indigo-500 text-white text-[9px] font-bold uppercase tracking-wider font-mono rounded">
                  Guichet Unique GEMA • Notifications
                </div>
                <h4 className="text-sm font-black uppercase text-slate-105 flex items-center gap-1.5 font-serif">
                  <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
                  Suivi en temps réel de votre dossier d'inscription en ligne
                </h4>
                <p className="text-[11.5px] leading-relaxed text-gray-300 font-serif">
                  Vous trouverez ci-dessous le statut de traitement administratif de votre demande. Celui-ci s'actualise en temps réel à chaque étape de validation par le secrétariat et la direction.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructionModal(true)}
                className="w-full md:w-auto bg-slate-900 border border-slate-800 text-blue-400 hover:text-white hover:bg-slate-850 hover:border-slate-750 font-extrabold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer text-center inline-flex items-center justify-center gap-1.5 h-10 shrink-0 select-none"
              >
                <ClipboardList className="w-4 h-4" />
                Consulter les consignes officielles
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {myRegistrations.map((reg) => {
                const targetSchool = schools.find(s => s.id === reg.schoolId) || schools[0];
                
                // Status styles
                let statusText = "";
                let statusDesc = "";
                let statusBadgeBg = "";
                let statusBorder = "";
                let progressPercentage = 25;

                switch(reg.status) {
                  case 'EN_ATTENTE':
                    statusText = "🕒 En attente de traitement par le Secrétariat académique";
                    statusDesc = "Votre dossier a bien été soumis en ligne et est en cours d'analyse d'authenticité de vos bulletins scolaires de provenance par le secrétariat.";
                    statusBadgeBg = "bg-amber-500/10 text-amber-400 border-amber-500/30";
                    statusBorder = "border-amber-500/20";
                    progressPercentage = 33;
                    break;
                  case 'VALIDE_SECRETAIRE':
                    statusText = "📝 Pré-validé par le Secrétariat • En attente de signature du Préfet";
                    statusDesc = "Félicitations, le secrétariat a validé l'acompte et l'authenticité de votre carnet académique scolaire. Le dossier est transmis au Directeur pour signature finale de visa d'admission.";
                    statusBadgeBg = "bg-blue-500/10 text-blue-400 border-blue-500/30";
                    statusBorder = "border-blue-500/20";
                    progressPercentage = 66;
                    break;
                  case 'VALIDE':
                    statusText = "🎉 Inscription Validée & Accréditée Définitivement !";
                    statusDesc = `Le Directeur/Préfet a signé l'admission complète. Votre matricule officiel est généré et activé (${selectedStudent.matricule}). Bienvenue au sein de notre établissement !`;
                    statusBadgeBg = "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
                    statusBorder = "border-emerald-500/20";
                    progressPercentage = 100;
                    break;
                  case 'REJETE':
                    statusText = "❌ Demande d'inscription rejetée ou incomplète";
                    statusDesc = "Notre bureau académique a décelé des informations incomplètes ou erronées. Veuillez vous rendre au sécretariat muni de vos pièces originales d'études.";
                    statusBadgeBg = "bg-red-500/10 text-red-400 border-red-500/30";
                    statusBorder = "border-red-500/20";
                    progressPercentage = 0;
                    break;
                }

                return (
                  <div key={reg.id} className={`bg-slate-900/60 p-4.5 rounded-2xl border ${statusBorder} flex flex-col justify-between gap-3`}>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <span className="text-[10px] font-mono font-bold text-gray-400">DOSSIER #{reg.id.toUpperCase()}</span>
                        <span className={`text-[9.5px] font-black uppercase font-mono px-2 py-0.5 rounded border ${statusBadgeBg}`}>
                          {reg.status}
                        </span>
                      </div>
                      
                      <div className="text-xs space-y-1 font-serif">
                        <p className="font-extrabold text-slate-100 text-sm">{reg.registrationType} : Classe de {reg.classLevel}</p>
                        <p className="text-[10.5px] text-gray-300">Établissement visé : <span className="font-bold text-slate-200">{targetSchool ? targetSchool.name : "Collège St-Joseph"}</span></p>
                        <p className="text-[11.5px] font-extrabold text-indigo-300 mt-2">{statusText}</p>
                        <p className="text-[11px] text-gray-300 leading-relaxed italic">{statusDesc}</p>
                      </div>
                    </div>

                    {reg.status !== 'REJETE' && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-800/50">
                        <div className="flex justify-between items-center text-[9px] text-gray-450 font-mono font-bold">
                          <span>1. Envoi</span>
                          <span>2. Visa Secrétariat</span>
                          <span>3. Signature Préfet</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-indigo-500 to-blue-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${progressPercentage}%` }} 
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Main Student Profile details widget */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 no-print">
        
        {/* Child Core Data card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <img 
              src={selectedStudent.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'}
              alt={selectedStudent.firstName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-xl object-cover border-2 border-indigo-100 bg-gray-50"
            />
            <div>
              <span className="text-[9px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-max mb-1">
                {selectedStudent.matricule}
              </span>
              <h2 className="text-sm font-bold text-gray-950 leading-tight">
                {selectedStudent.lastName} {selectedStudent.postName}
              </h2>
              <p className="text-[11px] text-gray-500 font-medium mt-0.5">Prénom: {selectedStudent.firstName}</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3.5 space-y-2.5 text-xs text-gray-700">
            <div className="flex justify-between">
              <span className="text-gray-400">Section de classe:</span>
              <strong className="text-gray-850">{selectedStudent.classLevel}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Date de Naissance:</span>
              <strong className="text-gray-850 font-mono">{selectedStudent.birthDate}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Sexe de l'élève:</span>
              <strong className="text-gray-850">{selectedStudent.sex === 'M' ? 'Fils (Garçon)' : 'Fille'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Contact Tuteur:</span>
              <strong className="text-gray-805">{selectedStudent.parentName || 'Daniel KABUNDI'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Téléphone Tuteur:</span>
              <strong className="text-gray-805 font-mono">{selectedStudent.parentPhone || '+243 813 445 900'}</strong>
            </div>
          </div>
        </div>

        {/* Indicator success percentage */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">Moyenne Scolaire</span>
              <p className="text-2xl font-black font-mono tracking-tight text-gray-950 mt-1">
                {resultsPublished ? `${metrics.percentage}%` : '---'}
              </p>
              <p className="text-[11px] text-gray-450 mt-0.5">Calcul basé sur {studentCourses.length} matières</p>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3">
            {resultsPublished ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {metrics.percentage >= 50 ? (
                  <>
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
                    <span className="text-emerald-700">Admis à la classe supérieure</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 bg-red-500 rounded-full shrink-0" />
                    <span className="text-red-700">Ajournement (Remise à niveau requis)</span>
                  </>
                )}
              </div>
            ) : (
              <span className="text-[11px] font-medium text-amber-600 block leading-normal italic">
                ⚠️ En attente de publication des points officiels
              </span>
            )}
          </div>
        </div>

        {/* Leaderboard classroom position */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">Classement au Palmarès</span>
              <p className="text-2xl font-black text-gray-950 mt-1">
                {resultsPublished ? (
                  <>
                    {rankInfo.rank}<sup>er</sup> <span className="text-xs font-normal text-gray-400">sur {rankInfo.totalInClass}</span>
                  </>
                ) : (
                  'En attente'
                )}
              </p>
              <p className="text-[11px] text-gray-450 mt-0.5">Section : {selectedStudent.classLevel}</p>
            </div>
            <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-xs">
            <span className="text-gray-400">Directeur Académique:</span>
            <strong className="text-gray-800">{studentSchool?.directorName || 'Abbé Joseph'}</strong>
          </div>
        </div>

        {/* Tuition Fee state overview */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">Versement Caisse Minerval</span>
              <p className="text-2xl font-black font-mono tracking-tight text-gray-950 mt-1">
                ${totalMinervalPaid} <span className="text-xs text-gray-400 font-normal">/ ${minervalTarget} USD</span>
              </p>
              <p className="text-[11px] text-gray-450 mt-0.5">Solde dû de l'année scolaire</p>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-xs">
            <span className="text-gray-400">Statut Caisse:</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              totalMinervalPaid >= minervalTarget 
                ? 'bg-emerald-100 text-emerald-800' 
                : totalMinervalPaid > 0 
                ? 'bg-amber-100 text-amber-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {totalMinervalPaid >= minervalTarget 
                ? 'En Règle de Frais' 
                : totalMinervalPaid > 0 
                ? 'Solde Partiel' 
                : 'Non payé'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs list inside dashboard workspace */}
      <div className="flex border-b border-gray-200 gap-1.5 pb-px no-print">
        <button
          onClick={() => setActiveSubTab('dashboard')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'dashboard'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard Récapitulatif
        </button>
        <button
          onClick={() => setActiveSubTab('points')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'points'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
          }`}
        >
          <FileText className="w-4 h-4" />
          Fiche des cotes & Bulletin PDF
        </button>
        <button
          onClick={() => setActiveSubTab('classement')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'classement'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
          }`}
        >
          <Users className="w-4 h-4" />
          Classement scolaire
        </button>
        <button
          onClick={() => setActiveSubTab('finance')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'finance'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          Situation Financière
        </button>
        <button
          onClick={() => setActiveSubTab('history')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'history'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
          }`}
        >
          <History className="w-4 h-4 text-indigo-600" />
          Historique modifications
        </button>
        <button
          onClick={() => setActiveSubTab('profil')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'profil'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
          }`}
        >
          <UserCheck className="w-4 h-4 text-indigo-650" />
          Modifier mon Profil
        </button>
      </div>

      {/* Tab CONTENT area */}

      {/* Tab 0: Dashboard Récapitulatif */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Bento Grid layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Financial status recap */}
            <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">Solde financier actuel</span>
                  <span className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                    <DollarSign className="w-4 h-4" />
                  </span>
                </div>
                <h3 className="text-xl font-black text-gray-950 font-mono tracking-tight">
                  ${totalMinervalPaid} <span className="text-xs text-gray-400 font-normal">payés / ${minervalTarget} USD</span>
                </h3>
                
                {/* Visual balance progress bar */}
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, (totalMinervalPaid / minervalTarget) * 100)}%` }}
                  />
                </div>

                <div className="text-[11px] text-gray-500 mt-1 font-medium flex justify-between">
                  <span>Reste à payer :</span>
                  <strong className={minervalTarget - totalMinervalPaid > 0 ? "text-amber-600 font-bold" : "text-emerald-700 font-bold"}>
                    ${Math.max(0, minervalTarget - totalMinervalPaid)} USD
                  </strong>
                </div>
              </div>

              {/* Status Badge & details */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-500 font-medium font-sans">Statut global :</span>
                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                  totalMinervalPaid >= minervalTarget 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : totalMinervalPaid > 0 
                    ? 'bg-amber-100 text-amber-800' 
                    : 'bg-red-50 text-red-700 border border-red-100'
                }`}>
                  {totalMinervalPaid >= minervalTarget 
                    ? 'En Règle' 
                    : totalMinervalPaid > 0 
                    ? 'Incomplet (Acompte)' 
                    : 'Non Payé'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveSubTab('finance')}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-center"
              >
                <span>Accéder au relevé des frais</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Column 2: Attendance and Discipline Statistics */}
            <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-xs flex flex-col justify-between space-y-4">
              {(() => {
                // Compute actual attendance based on studentId
                const myAbs = disciplineRecords.filter(r => r.studentId === selectedStudent.id && r.type === 'ABSENCE').length;
                const myRet = disciplineRecords.filter(r => r.studentId === selectedStudent.id && r.type === 'RETARD').length;
                const mySanctions = disciplineRecords.filter(r => r.studentId === selectedStudent.id && r.type === 'SANCTION').length;
                
                // Attendance percentage calculation
                const attendanceRate = Math.max(0, 100 - (myAbs * 5) - (myRet * 1.5));
                
                return (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">Assiduité & discipline</span>
                        <span className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                          <Activity className="w-4 h-4" />
                        </span>
                      </div>
                      
                      <div className="flex items-baseline gap-1.5">
                        <h3 className="text-xl font-black text-gray-950 font-mono tracking-tight">
                          {attendanceRate.toFixed(0)}%
                        </h3>
                        <span className="text-xs text-gray-400">Taux d'assiduité</span>
                      </div>

                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            attendanceRate >= 90 
                              ? 'bg-emerald-500' 
                              : attendanceRate >= 75 
                              ? 'bg-amber-500' 
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${attendanceRate}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="bg-gray-50/55 p-2 rounded-xl text-center border border-gray-100">
                          <span className="text-[10px] text-gray-400 block font-medium">Absences</span>
                          <span className={`text-sm font-extrabold font-mono ${myAbs > 0 ? "text-amber-600" : "text-gray-700"}`}>
                            {myAbs} jour{myAbs > 1 ? 's' : ''}
                          </span>
                        </div>
                        <div className="bg-gray-50/55 p-2 rounded-xl text-center border border-gray-100">
                          <span className="text-[10px] text-gray-400 block font-medium">Retards</span>
                          <span className={`text-sm font-extrabold font-mono ${myRet > 0 ? "text-indigo-650" : "text-gray-700"}`}>
                            {myRet} retard{myRet > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-3 flex flex-col justify-start gap-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-gray-400">Appréciation discipline :</span>
                      <p className="text-[11px] leading-relaxed font-semibold text-gray-700">
                        {myAbs === 0 && mySanctions === 0 ? (
                          <span className="text-emerald-700">✓ Comportement exemplaire et assiduité irréprochable cette semaine.</span>
                        ) : mySanctions > 0 ? (
                          <span className="text-red-700">⚠️ Attention, des fiches disciplinaires négatives ont été signalées.</span>
                        ) : (
                          <span className="text-amber-700">ℹ️ Assiduité globale convenable. Attention à justifier toute absence.</span>
                        )}
                      </p>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Column 3: Academic summary */}
            <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">Performance académique</span>
                  <span className="p-2 bg-purple-50 text-purple-700 rounded-xl">
                    <Award className="w-4 h-4" />
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-xl font-mono font-black text-gray-950">
                    {resultsPublished ? `${metrics.percentage}%` : 'Saisie en cours'}
                  </span>
                </div>

                <div className="text-xs text-gray-500 font-medium mt-1">
                  {resultsPublished ? (
                    <div className="flex justify-between items-center text-[11px]">
                      <span>Rang en classe :</span>
                      <strong className="text-indigo-700 font-black flex items-center gap-0.5">
                        {rankInfo.rank}<sup>er</sup> <span className="font-normal text-gray-400">sur {rankInfo.totalInClass}</span>
                      </strong>
                    </div>
                  ) : (
                    <p className="text-[10px] text-amber-600 italic">
                      ⚠️ Les enseignants modifient actuellement la base des cotes scolaires.
                    </p>
                  )}
                </div>

                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="h-full bg-purple-500 rounded-full transition-all duration-500" 
                    style={{ width: `${resultsPublished ? metrics.percentage : 0}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-gray-500">Matières suivies :</span>
                  <strong className="text-gray-800">{studentCourses.length}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Verdict du Jury :</span>
                  <strong className="font-bold">
                    {resultsPublished ? (
                      metrics.percentage >= 50 ? (
                        <span className="text-emerald-700">Admis ✓</span>
                      ) : (
                        <span className="text-red-700">Ajourné ✗</span>
                      )
                    ) : (
                      <span className="text-amber-600 italic">Délibération</span>
                    )}
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveSubTab('points')}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-center shadow-xs"
              >
                <span>Consulter le Bulletin</span>
                <FileText className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

          {/* Latest Grades / Marks Grid row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Latest Marks Card Block */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-605" />
                  <h3 className="text-sm font-black text-gray-900 uppercase">Dernières Notes Reçues</h3>
                </div>
                <span className="text-[10px] bg-slate-50 px-2.5 py-1 rounded-full font-mono text-gray-500 font-bold">Points récents</span>
              </div>

              {!resultsPublished ? (
                <div className="py-12 text-center text-xs text-gray-400 font-medium">
                  Les notes ne sont pas encore publiées par l'Inspecteur Provincial pour l'année en cours.
                </div>
              ) : (
                <div className="space-y-3">
                  {studentCourses.slice(0, 5).map(course => {
                    const grade = grades.find(g => g.studentId === selectedStudent.id && g.courseId === course.id);
                    const points = grade ? grade.marksObtained : null;
                    const pctValue = points !== null ? (points / course.coefficient) * 100 : null;

                    return (
                      <div key={course.id} className="flex justify-between items-center p-3 rounded-xl hover:bg-gray-50 transition border border-gray-100">
                        <div className="truncate pr-2">
                          <span className="font-extrabold text-xs text-gray-905 block truncate">{course.name}</span>
                          <span className="text-[10px] text-gray-400 block font-mono">Maximum de branche: {course.coefficient} pts</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-mono font-black text-gray-950 block">
                            {points !== null ? `${points} / ${course.coefficient}` : '---'}
                          </span>
                          {pctValue !== null ? (
                            <span className={`text-[10.5px] font-mono font-bold ${pctValue >= 50 ? 'text-emerald-700' : 'text-red-700'}`}>
                              {pctValue.toFixed(0)}%
                            </span>
                          ) : (
                            <span className="text-gray-400">--</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {studentCourses.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setActiveSubTab('points')}
                      className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-850 hover:underline pt-2 inline-block cursor-pointer"
                    >
                      Voir toutes les notes ({studentCourses.length} matières) &rarr;
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Attendance & Disciplinary Event Log */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-605" />
                  <h3 className="text-sm font-black text-gray-900 uppercase">Registre de Présence & Absences</h3>
                </div>
                <span className="text-[10px] bg-slate-50 px-2.5 py-1 rounded-full font-mono text-gray-500 font-bold">Dossier de Vie Scolaire</span>
              </div>

              {(() => {
                const logs = disciplineRecords.filter(r => r.studentId === selectedStudent.id);
                
                if (logs.length === 0) {
                  return (
                    <div className="py-12 text-center text-xs text-gray-400 font-medium">
                      Aucun incident d'absence ou d'assiduité n'est actuellement inscrit au dossier de cet élève.
                    </div>
                  );
                }

                return (
                  <div className="space-y-3 max-h-76 overflow-y-auto pr-1">
                    {logs.map((log) => {
                      const isAbs = log.type === 'ABSENCE';
                      const isRet = log.type === 'RETARD';
                      const isRec = log.type === 'RECOMPENSE';
                      
                      return (
                        <div key={log.id} className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/40 hover:bg-white hover:shadow-xs transition space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider inline-block mb-1 border ${
                                isAbs 
                                  ? 'bg-rose-50 border-rose-100 text-rose-700 font-black' 
                                  : isRet 
                                  ? 'bg-amber-50 border-amber-100 text-amber-700 font-black'
                                  : isRec
                                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700 font-black'
                                  : 'bg-indigo-50 border-indigo-100 text-indigo-700 font-black'
                              }`}>
                                {log.category || log.type}
                              </span>
                              <h4 className="text-xs font-bold text-gray-900 leading-normal">{log.details}</h4>
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono shrink-0 font-medium">{log.date}</span>
                          </div>
                          
                          <div className="flex justify-between items-center text-[10px] text-gray-500 pt-1 border-t border-gray-100/60 border-dashed">
                            <span>Saisi par : <strong className="text-gray-700">{log.reporter}</strong></span>
                            {log.timestamp && <span className="font-mono text-gray-400">{log.timestamp.split(' ')[1] || ''}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

          </div>

          {/* Notifications & Contextual Alerts Section */}
          <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3.5">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-indigo-600 animate-pulse" />
                <h3 className="text-sm font-black text-gray-900 uppercase">Alertes de Dossier & Situation Financière</h3>
              </div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-mono font-bold">
                Centre de Notifications GEMA
              </span>
            </div>

            {(() => {
              // Filter notifications that are either general/broadcast (no recipientId) OR specific to the selected student
              const myNotifications = notifications.filter(n => !n.recipientId || n.recipientId === selectedStudent.id);
              
              if (myNotifications.length === 0) {
                return (
                  <div className="py-8 text-center text-xs text-gray-400 font-medium">
                    Aucune alerte récente concernant votre dossier ou votre solde financier.
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myNotifications.map((notif) => {
                    const isFinance = /finance|solde|frais|paiement|reçu/i.test(notif.title || notif.content || '');
                    return (
                      <div 
                        key={notif.id} 
                        className={`p-4 rounded-2xl border transition-all flex gap-3.5 ${
                          isFinance 
                            ? 'bg-emerald-50/40 border-emerald-150 hover:bg-emerald-50/80' 
                            : 'bg-indigo-50/40 border-indigo-150 hover:bg-indigo-50/80'
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl shrink-0 h-fit ${
                          isFinance ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                        }`}>
                          {isFinance ? <DollarSign className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between items-baseline gap-2">
                            <h4 className="text-xs font-black text-gray-900">{notif.title}</h4>
                            <span className="text-[9px] text-gray-400 font-mono font-medium shrink-0">{notif.timestamp}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-gray-650 font-medium">{notif.content}</p>
                          <div className="pt-1.5 flex items-center gap-1.5 text-[9.5px] text-gray-400 font-mono">
                            <span>Saisi par :</span>
                            <strong className="text-gray-700 font-bold">{notif.sender}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

        </div>
      )}

      {/* Tab CONTENT area */}

      {/* Tab 1: Bulletins and marks */}
      {activeSubTab === 'points' && (
        <div className="space-y-6">
          {!resultsPublished ? (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-2xl flex items-center gap-3 no-print">
              <AlertCircle className="w-8 h-8 text-amber-600 shrink-0" />
              <div>
                <h4 className="font-bold text-sm">Délibérations scolaires en cours...</h4>
                <p className="text-xs text-amber-700 mt-1">
                  Les enseignants modifient et codifient actuellement la base des cotes scolaires. 
                  Dès que l'Inspecteur Provincial publiera officiellement les bulletins, vous pourrez consulter l'intégralité des points obtenus par {selectedStudent.firstName} par branche d'étude ici-même.
                </p>
              </div>
            </div>
          ) : studentSchool?.isBlocked ? (
            <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-2xl flex items-center gap-3 no-print">
              <AlertCircle className="w-8 h-8 text-red-650 shrink-0" />
              <div>
                <h4 className="font-bold text-sm">Établissement temporairement bloqué</h4>
                <p className="text-xs text-red-700 mt-1">
                  Les résultats scolaires de l'établissement "{studentSchool.name}" sont suspendus par la direction académique provinciale pour régularisation administrative.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Actual bulletin render paper card sheet */}
              <div className="bg-white border text-gray-800 p-6 sm:p-8 rounded-3xl shadow-md space-y-6 max-w-4xl printable-document mx-auto">
                
                {/* Official Head */}
                <div className="flex flex-col sm:flex-row justify-between items-start border-b border-gray-300 pb-4 gap-4">
                  <div className="space-y-1">
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                      MINISTÈRE DE L'ENSEIGNEMENT PRIMAIRE, SECONDAIRE ET TECHNIQUE (EPST)
                    </h3>
                    <h4 className="text-xs font-black text-gray-900 uppercase">
                      RÉPUBLIQUE DÉMOCRATIQUE DU CONGO &bull; PROVINCE DU MANIEMA
                    </h4>
                    <p className="text-xs text-gray-650">
                      Établissement : <strong className="text-gray-900">{studentSchool?.name} ({studentSchool?.abbreviation})</strong>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="inline-block bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold px-3 py-1 rounded-full border border-indigo-200">
                      Matricule de l'Élève : {selectedStudent.matricule}
                    </span>
                  </div>
                </div>

                {/* Pupil profile row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Photo with frame */}
                  <div className="md:col-span-1 flex flex-col items-center justify-center bg-gray-50 border rounded-2xl p-4 space-y-1">
                    <img
                      src={selectedStudent.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'}
                      alt={`${selectedStudent.firstName}`}
                      className="w-24 h-24 rounded-2xl object-cover border-2 border-indigo-150 bg-white"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-[9px] font-mono text-gray-400 uppercase font-bold mt-1">Photo Identité Élève</span>
                  </div>

                  {/* Descriptions details */}
                  <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-gray-400">Nom complet de famille :</p>
                      <p className="font-bold text-gray-900 text-sm">{selectedStudent.lastName} {selectedStudent.postName} {selectedStudent.firstName}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Niveaux d'étude :</p>
                      <p className="font-bold text-gray-800 text-sm">{selectedStudent.classLevel}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Lieu & Date de Naissance :</p>
                      <p className="font-semibold text-gray-850">{selectedStudent.birthPlace || 'Kindu'}, le {selectedStudent.birthDate}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Sexe d'étudiant :</p>
                      <p className="font-semibold text-gray-850">{selectedStudent.sex === 'M' ? 'Masculin (M)' : 'Féminin (F)'}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Nom du Parent/Tuteur :</p>
                      <p className="font-semibold text-gray-850">{selectedStudent.parentName || 'Daniel KABUNDI (Père)'}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Chef de l'Établissement (Préfet) :</p>
                      <p className="font-semibold text-gray-850">{studentSchool?.directorName || 'Abbé Joseph'}</p>
                    </div>
                  </div>
                </div>

                {/* Courses points data list */}
                <div className="overflow-x-auto border rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest">
                        <th className="p-3">Branche académique (Matières)</th>
                        <th className="p-3 text-right">Maximum Possible (Points Max)</th>
                        <th className="p-3 text-right">Points Accordés</th>
                        <th className="p-3 text-right">Pourcentage / Evaluation</th>
                        <th className="p-3 text-right">Mention finale</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {studentCourses.map(course => {
                        const grade = grades.find(g => g.studentId === selectedStudent.id && g.courseId === course.id);
                        const points = grade ? grade.marksObtained : null;
                        const pctValue = points !== null ? (points / course.coefficient) * 100 : null;

                        let gradingType = 'Insuffisant';
                        if (pctValue !== null) {
                          if (pctValue >= 80) gradingType = 'Très Bien';
                          else if (pctValue >= 70) gradingType = 'Bien';
                          else if (pctValue >= 60) gradingType = 'Assez Bien';
                          else if (pctValue >= 50) gradingType = 'Passable';
                          else gradingType = 'Insuffisant';
                        }

                        return (
                          <tr key={course.id} className="hover:bg-gray-50/40">
                            <td className="p-3 font-semibold text-gray-900">{course.name}</td>
                            <td className="p-3 text-right font-mono text-gray-500">{course.coefficient} pts</td>
                            <td className="p-3 text-right font-mono font-bold text-indigo-950">
                              {points !== null ? `${points} pts` : 'Non disponible'}
                            </td>
                            <td className="p-3 text-right font-mono font-bold">
                              {pctValue !== null ? (
                                <span className={pctValue >= 50 ? 'text-emerald-700' : 'text-red-700'}>
                                  {pctValue.toFixed(1)}%
                                </span>
                              ) : (
                                <span className="text-gray-400">---</span>
                              )}
                            </td>
                            <td className="p-3 text-right font-medium">
                              <span className={`px-2 py-0.5 rounded text-[10px] ${
                                gradingType === 'Très Bien' || gradingType === 'Bien'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : gradingType === 'Assez Bien' || gradingType === 'Passable'
                                  ? 'bg-blue-50 text-blue-800'
                                  : 'bg-red-50 text-red-850'
                              }`}>
                                {gradingType}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Summary points details footer */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-dashed pt-5">
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Points Globaux:</span>
                    <p className="text-base font-black text-gray-900 font-mono mt-0.5">
                      {metrics.totalPoints} / {metrics.maxPoints} pts
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Moyenne Scolaire:</span>
                    <p className={`text-base font-black font-mono mt-0.5 ${metrics.percentage >= 50 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {metrics.percentage}%
                    </p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Classement Académique :</span>
                    <p className="text-base font-black text-gray-950 mt-0.5">
                      {rankInfo.rank}<sup>er</sup> <span className="text-xs font-normal text-gray-400">sur {rankInfo.totalInClass} élèves</span>
                    </p>
                  </div>
                </div>

                {/* Final verdict panel */}
                <div className="bg-slate-50 p-4 rounded-xl border border-dashed flex flex-col sm:flex-row justify-between items-center gap-4 no-print">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-indigo-700 shrink-0" />
                    <div className="text-xs text-slate-800">
                      <strong>Verdict Académique Final du Jury:</strong>
                      <p className="font-semibold text-[11px] text-slate-500 mt-0.5">
                        {metrics.percentage >= 50 
                          ? "FÉLICITATIONS ! Élève admis à la classe supérieure avec succès scolaire." 
                          : "Ajourné. Une réévaluation des cours d'évaluation est indispensable."}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handlePrintBulletin}
                    title="Sauvegarder et générer bulletin"
                    className="bg-indigo-700 hover:bg-indigo-805 text-white font-black text-xs px-4 py-2 rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Printer className="w-4 h-4" />
                    Télécharger Bulletin PDF
                  </button>
                </div>

                {/* Signatures & Certification block */}
                <div className="border-t border-gray-300 pt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-xs">
                  <div className="space-y-4">
                    <p className="font-bold text-gray-900 uppercase">Sceau de l'École</p>
                    <div className="w-20 h-20 mx-auto rounded-full border-4 border-double border-indigo-600/30 flex items-center justify-center text-indigo-600/60 font-serif text-[7.5px] font-black tracking-tight rotate-3">
                      EPST EPST<br/>{studentSchool?.abbreviation || 'SCH'}<br/>SEC SCEAU
                    </div>
                    <span className="text-[10px] text-gray-400 block pt-1.5 font-mono">Kindu, RDC</span>
                  </div>

                  <div className="space-y-4">
                    <p className="font-bold text-gray-900 uppercase">Signature du Tuteur</p>
                    <div className="h-16 flex items-end justify-center">
                      <span className="text-[10px] font-serif text-gray-400 italic">(Visée parentale)</span>
                    </div>
                    <p className="text-[10px] font-mono text-gray-500 border-t border-dashed pt-1 mx-4">
                      {selectedStudent.parentName || 'Daniel KABUNDI'}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <p className="font-bold text-gray-900 uppercase">Chef de l'Établissement</p>
                    <div className="h-16 flex flex-col justify-end items-center">
                      <p className="text-[11px] font-bold text-slate-800 leading-none">{studentSchool?.directorName || 'Abbé Joseph'}</p>
                      <span className="text-[8px] text-gray-400 block mt-1">Signé numériquement via GEMA</span>
                    </div>
                    <span className="text-[10px] text-gray-500 border-t border-dashed block mx-4 pt-1">
                      Directeur / Préfet
                    </span>
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>
      )}

      {/* Tab 2: Position ranking compare */}
      {activeSubTab === 'classement' && (
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs space-y-6">
          <div className="border-b pb-4">
            <h3 className="text-sm font-bold text-gray-950 uppercase tracking-wide">Classement Éducatif Global de la Division Co-scolaire</h3>
            <p className="text-xs text-gray-400 mt-1">
              Visualisez le taux de performance scolaire de votre enfant par rapport aux moyennes générales de ses camarades du niveau <strong className="text-gray-950">{selectedStudent.classLevel}</strong>.
            </p>
          </div>

          {!resultsPublished ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              ⚠️ Classements non disponibles. En attente de la publication finale des résultats par l'Inspecteur Provincial.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Core placement statistics card */}
              <div className="md:col-span-1 space-y-4">
                <div className="bg-indigo-50 border border-indigo-150 p-5 rounded-2xl text-center space-y-2.5">
                  <span className="text-[9px] font-mono font-bold text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Place Académique
                  </span>
                  
                  <div className="space-y-1">
                    <p className="text-4xl font-black text-indigo-900 font-mono tracking-tight">
                      {rankInfo.rank}<sup>er</sup>
                    </p>
                    <p className="text-xs text-slate-650 font-medium">Sur {rankInfo.totalInClass} étudiants inscrits</p>
                  </div>

                  <p className="text-[11px] leading-relaxed text-indigo-950 bg-white/70 p-2.5 rounded-lg border border-indigo-100 font-medium">
                    🏆 Félicitations ! Votre enfant est classé dans le <strong>Top Décile</strong> de réussite scolaire pour le trimestre écoulé.
                  </p>
                </div>

                <div className="bg-gray-50 p-4 border rounded-xl rounded-2xl space-y-3">
                  <h4 className="text-[10px] font-mono font-bold uppercase text-gray-500">Moyenne Générale des élèves:</h4>
                  
                  <div className="space-y-1.5 font-sans">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-405">Majore de classe :</span>
                      <strong className="text-emerald-700 font-black">81.4% (Daniel)</strong>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-405">Camarade Suivant :</span>
                      <strong className="text-gray-800 font-bold">50.0% (Jean-Pierre)</strong>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-405">Moyenne Classe :</span>
                      <strong className="text-blue-700 font-bold">57.1%</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Graphical representation comparing positions of students in class level */}
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
                  Représentation comparée des élèves de classe ({selectedStudent.classLevel})
                </h4>

                <div className="space-y-4 pt-1">
                  {students
                    .filter(s => s.classLevel === selectedStudent.classLevel && s.schoolId === selectedStudent.schoolId)
                    .map(s => {
                      const sSuccess = calculateStudentSuccess(s, courses, grades);
                      const isCurrent = s.id === selectedStudent.id;
                      
                      return (
                        <div key={s.id} className={`p-4 rounded-xl border ${
                          isCurrent 
                            ? 'bg-indigo-50/50 border-indigo-300 ring-1 ring-indigo-300' 
                            : 'bg-white border-gray-150'
                        } flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition`}>
                          
                          <div className="flex items-center gap-3 w-full sm:w-2/3">
                            <span className="text-xs font-mono font-bold text-gray-400">
                              #{calculateStudentRank(s.id, s.classLevel, s.schoolId, students, courses, grades).rank}
                            </span>
                            <img 
                              src={s.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'}
                              alt="student"
                              className="w-8 h-8 rounded-full object-cover border shrink-0"
                            />
                            <div className="truncate">
                              <span className="font-bold text-xs text-gray-900 block truncate leading-tight">
                                {s.firstName} {s.lastName} {isCurrent && <span className="text-[9px] bg-indigo-600 text-white font-mono px-1 pb-0.5 rounded ml-1 tracking-wider uppercase font-bold">MON ENFANT</span>}
                              </span>
                              <span className="text-[10px] text-gray-400 block font-mono">Code {s.matricule}</span>
                            </div>
                          </div>

                          <div className="w-full sm:w-1/3 space-y-1">
                            <div className="flex justify-between text-[10px] font-mono">
                              <span className="text-gray-400">Taux global de réussite:</span>
                              <strong className={sSuccess.percentage >= 50 ? 'text-emerald-700' : 'text-rose-700'}>
                                {sSuccess.percentage}%
                              </strong>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  sSuccess.percentage >= 50 ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' : 'bg-rose-500'
                                }`} 
                                style={{ width: `${sSuccess.percentage}%` }}
                              />
                            </div>
                          </div>

                        </div>
                      );
                    })}
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* Tab 3: Tuition and payments list */}
      {activeSubTab === 'finance' && (
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs space-y-6">
          <div className="border-b pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-sm font-bold text-gray-950 uppercase tracking-wide">État Financier & Relevé des Droits de Scolarité</h3>
              <p className="text-xs text-gray-400 mt-1">
                Aperçu en temps réel des versements effectués et des montants restant à acquitter pour l'année en cours.
              </p>
            </div>

            <div className="flex items-center gap-1.5 self-start sm:self-auto text-xs bg-emerald-50 border border-emerald-250 text-emerald-800 font-bold px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>GEMA Caisse Transparente</span>
            </div>
          </div>

          {/* Situation Financière Detail Board */}
          <div className="bg-gradient-to-br from-slate-50 to-indigo-50/20 p-5 rounded-2xl border border-indigo-100 space-y-4 no-print">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-4.5 h-4.5 text-indigo-700" />
                Situation Financière Récapitulative et Globale
              </h4>
              <span className="text-[10px] font-mono bg-indigo-150 text-indigo-800 px-2.5 py-1 rounded-md font-bold">
                Scolarité active
              </span>
            </div>

            {/* Global Summary Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-3xs flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">TOTAL DES FRAIS EXIGÉS</span>
                  <span className="text-xl font-extrabold text-slate-800 font-mono">${grandTotalExige}.00 USD</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-2">Cumul légal de l'ensemble des frais de session</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-3xs flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">TOTAL DES PAYEMENTS VERSEMENTS</span>
                  <span className="text-xl font-extrabold font-mono text-emerald-600">${grandTotalPaye}.00 USD</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-2">Total encaissé par le bureau financier</p>
              </div>

              <div className={`p-4 rounded-xl border shadow-3xs flex flex-col justify-between ${grandTotalSolde > 0 ? 'bg-amber-50/40 border-amber-200' : 'bg-emerald-50/40 border-emerald-250'}`}>
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">SOLDE TOTAL RESTE À PAYER</span>
                  <span className={`text-xl font-extrabold font-mono ${grandTotalSolde > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>${grandTotalSolde}.00 USD</span>
                </div>
                {grandTotalSolde > 0 ? (
                  <p className="text-[10px] text-amber-700 font-medium mt-2">Solde à acquitter par tranches ou en caisse</p>
                ) : (
                  <p className="text-[10px] text-emerald-805 font-bold mt-2">Félicitations, vous êtes entièrement en règle !</p>
                )}
              </div>
            </div>

            {/* Detailed Categories List */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
              {feeConfigs.map(fee => {
                const percent = Math.min(100, Math.round((fee.paye / fee.exige) * 100));
                const balance = Math.max(0, fee.exige - fee.paye);
                
                return (
                  <div key={fee.key} className="p-3.5 rounded-xl border border-slate-150 bg-white flex flex-col justify-between shadow-3xs hover:border-slate-300 transition">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[11px] font-black text-gray-800 leading-tight block">{fee.label}</span>
                        {percent >= 100 ? (
                          <span className="bg-emerald-100 text-emerald-805 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0">En règle</span>
                        ) : percent > 0 ? (
                          <span className="bg-amber-100 text-amber-850 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0">Acompte</span>
                        ) : (
                          <span className="bg-gray-100 text-gray-500 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0">Dû</span>
                        )}
                      </div>
                      <p className="text-[9px] text-gray-450 leading-tight">{fee.description}</p>
                    </div>

                    <div className="space-y-2 mt-4">
                      {/* Cost figures */}
                      <div className="flex justify-between items-end text-[10.5px]">
                        <div>
                          <span className="text-[8px] text-gray-400 block font-mono leading-none">PAYÉ</span>
                          <span className="font-bold text-emerald-700 font-mono">${fee.paye}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] text-gray-400 block font-mono leading-none">EXIGÉ</span>
                          <span className="font-semibold text-gray-500 font-mono">${fee.exige}</span>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${fee.color} rounded-full`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      {/* Remaining label */}
                      <div className="flex justify-between items-center text-[9px] font-mono pt-1 text-gray-450 border-t border-gray-150">
                        <span>Solde dû:</span>
                        <span className={balance > 0 ? "text-rose-600 font-bold" : "text-emerald-700 font-bold"}>
                          ${balance} USD
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Quick stats on payments */}
            <div className="md:col-span-1 space-y-4">
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4 shadow-sm">
                <span className="text-[9px] font-mono font-bold text-indigo-400 tracking-wider block uppercase">Acompte Global Trésorerie</span>
                
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400">Total payé à ce jour :</span>
                  <p className="text-2xl font-black font-mono text-emerald-400">${totalMinervalPaid} USD</p>
                </div>

                <div className="w-full h-1 bg-slate-850 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-405 rounded-full"
                    style={{ width: `${Math.min(100, (totalMinervalPaid / minervalTarget) * 100)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[10px] pt-1.5 text-slate-400 font-mono">
                  <span>Scolarité cible : ${minervalTarget} USD</span>
                  <span>Reste dû: <strong className="text-rose-400">${Math.max(0, minervalTarget - totalMinervalPaid)} USD</strong></span>
                </div>
              </div>

              <div className="bg-amber-100/50 p-4 rounded-xl text-[11px] text-amber-900 border border-amber-205 leading-relaxed space-y-1">
                <div className="flex items-center gap-1.5 font-bold uppercase text-[10px]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Régime de payement scolaire</span>
                </div>
                <p>
                  Les payements s'effectuent par tranche à la banque provinciale ou directement au guichet du bureau financier de <strong>{studentSchool?.abbreviation}</strong>. 
                  Dès encaissement par le comptable, votre relevé en ligne s'actualise automatiquement sous 15 minutes.
                </p>
              </div>
            </div>

            {/* List and receipts of student transactions paid */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
                Fiches d'encaissements enregistrées récemment ({studentTx.length})
              </h4>

              {studentTx.length === 0 ? (
                <div className="border border-dashed p-10 text-center rounded-2xl text-gray-400 text-xs">
                  Aucun mouvement de caisse enregistré pour cet élève cette année.
                </div>
              ) : (
                <div className="border rounded-2xl overflow-hidden bg-white shadow-xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-450 uppercase border-b tracking-wider">
                      <tr>
                        <th className="p-3">Référence Reçu</th>
                        <th className="p-3">Catégorie de Frais</th>
                        <th className="p-3">Montant Payé</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Bon d'Encaissement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-gray-750">
                      {studentTx.map(tx => (
                        <tr key={tx.id} className="hover:bg-gray-50/30">
                          <td className="p-3 font-mono font-bold text-indigo-700">{tx.receiptNumber || `N/A-${tx.id.substring(3, 6)}`}</td>
                          <td className="p-3 font-semibold">{tx.feeType}</td>
                          <td className="p-3 font-mono font-black text-emerald-700">+${tx.amount} USD</td>
                          <td className="p-3 font-mono text-gray-500">{tx.date}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[8.5px] font-bold uppercase ${
                              tx.status === 'Payé' ? 'bg-emerald-50 text-emerald-805 border' : 'bg-amber-50 text-amber-805 border'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => {
                                alert(`Impression du reçu officiel ${tx.receiptNumber || 'REC'} pour un montant de $${tx.amount} USD.`);
                                window.print();
                              }}
                              title="Imprimer le justificatif bancaire"
                              className="text-indigo-600 hover:text-indigo-850 hover:underline inline-flex items-center gap-1 font-bold cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              PDF Reçu
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {activeSubTab === 'history' && (
        <div className="bg-white border rounded-3xl p-6 space-y-6 shadow-xs animate-in fade-in duration-200">
          <div className="border-b pb-3.5 flex gap-3.5 items-center">
            <div className="p-2.5 bg-amber-50 text-amber-700 rounded-2xl">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase">Journal des Modifications Administratives de l'élève</h3>
              <p className="text-xs text-gray-500 mt-1">
                Visualisez l'historique complet de toutes les mises à jour effectuées sur le dossier scolaire de l'élève pour une transparence administrative totale.
              </p>
            </div>
          </div>

          <div className="bg-amber-50/40 border border-amber-200/50 rounded-2xl p-4 flex gap-3 text-xs text-amber-900">
            <History className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h4 className="font-bold uppercase tracking-wider text-[10px]">Principe de Transparence Mandatée</h4>
              <p className="mt-1 text-[11px] text-amber-800 leading-relaxed">
                Le système enregistre chaque altération de la fiche d'inscription ou du dossier civil de l'élève. Ce registre inaltérable permet de tracer qui a modifié quel champ, l'ancienne valeur et la nouvelle valeur, ainsi que la date exacte, éliminant tout risque de manipulation opaque.
              </p>
            </div>
          </div>

          {(() => {
            const logs = (modificationLogs || []).filter(
              l => l.targetId === selectedStudent.id && l.targetType === 'STUDENT'
            );
            if (logs.length === 0) {
              return (
                <div className="text-center py-8 text-gray-400 font-medium">
                  Aucun changement civil ou administratif n'a été enregistré sur la fiche de cet élève.
                </div>
              );
            }
            return (
              <div className="border rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b">
                    <tr>
                      <th className="p-3">Horloge / Date</th>
                      <th className="p-3">Opérateur Responsable</th>
                      <th className="p-3">Type d'accès</th>
                      <th className="p-3">Information Modifiée</th>
                      <th className="p-3">Ancien état</th>
                      <th className="p-3 text-right">Nouvel état</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-gray-700">
                    {logs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                        <td className="p-3 font-black text-slate-900">{log.changedBy}</td>
                        <td className="p-3">
                          <span className="bg-indigo-50 text-indigo-805 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase border border-indigo-150">
                            {log.userRole}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-semibold text-indigo-900">{log.changedField}</td>
                        <td className="p-3 text-red-650 max-w-[120px] truncate" title={log.oldValue || '—'}>{log.oldValue || '—'}</td>
                        <td className="p-3 text-right text-emerald-700 font-bold max-w-[120px] truncate" title={log.newValue || '—'}>{log.newValue || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}

        </div>
      )}

      {activeSubTab === 'profil' && (
        <div className="bg-white border rounded-3xl p-6 space-y-6 max-w-2xl mx-auto shadow-xs animate-in fade-in duration-200">
          <div className="border-b pb-3.5 flex gap-3.5 items-center bg-indigo-50/50 p-4 rounded-t-2xl">
            <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-2xl">
              <UserCheck className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase">Modifier mon profil d'élève / Parent</h3>
              <p className="text-xs text-gray-500 mt-1">
                Gérez vos coordonnées de contact parentales et votre mot de passe pour la connexion de l'élève.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            if (onUpdateStudents) {
              const updatedList = students.map(s => s.id === selectedStudent.id ? selectedStudent : s);
              onUpdateStudents(updatedList);
              alert("✅ Votre profil d'élève et les coordonnées de contact ont été mis à jour avec succès !");
            } else {
              alert("✅ Profil mis à jour localement !");
            }
          }} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-gray-500 block">Nom du tuteur responsable *</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-gray-200 p-2 text-xs rounded-lg font-bold"
                  value={selectedStudent.parentName || ''}
                  onChange={(e) => setSelectedStudent({...selectedStudent, parentName: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-gray-500 block">Téléphone de contact parent *</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-gray-200 p-2 text-xs rounded-lg font-bold"
                  value={selectedStudent.parentPhone || ''}
                  onChange={(e) => setSelectedStudent({...selectedStudent, parentPhone: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-gray-500 block">Email du parent</label>
                <input
                  type="email"
                  className="w-full bg-slate-50 border border-gray-200 p-2 text-xs rounded-lg font-bold"
                  value={selectedStudent.parentEmail || ''}
                  onChange={(e) => setSelectedStudent({...selectedStudent, parentEmail: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-gray-550 block">Adresse physique de résidence *</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-gray-200 p-2 text-xs rounded-lg font-bold"
                  value={selectedStudent.address || ''}
                  onChange={(e) => setSelectedStudent({...selectedStudent, address: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-1 border-t pt-3">
              <label className="text-[10px] uppercase text-gray-550 block">Changer mon mot de passe de connexion de l'élève *</label>
              <input
                type="text"
                required
                className="w-full bg-slate-50 border border-gray-200 p-2 text-xs rounded-lg font-mono font-bold text-indigo-700"
                value={selectedStudent.password || ''}
                onChange={(e) => setSelectedStudent({...selectedStudent, password: e.target.value})}
              />
            </div>

            <div className="pt-3">
              <button
                type="submit"
                className="w-full bg-indigo-650 text-white rounded-xl py-2.5 font-bold hover:bg-slate-900 transition cursor-pointer"
              >
                Sauvegarder mes modifications
              </button>
            </div>
          </form>
        </div>
      )}

      <InstructionModal 
        isOpen={showInstructionModal} 
        onClose={() => setShowInstructionModal(false)} 
      />

    </div>
  );
}
