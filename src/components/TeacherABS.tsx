import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { 
  ClipboardList, Check, X, Clock, Download, FileSpreadsheet, 
  Printer, Calendar, Users, BookOpen, FileText, BarChart2,
  TrendingUp, Award, AlertTriangle, ArrowRight, UserCheck, CheckCircle
} from 'lucide-react';

interface TeacherABSProps {
  students: Student[];
  currentClassLevel?: string;
  allowClassSelection?: boolean;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'P' | 'A' | 'R'; // Present, Absent, Retard
  period: string; // Matinée, Après-midi
}

export default function TeacherABS({ 
  students, 
  currentClassLevel = '', 
  allowClassSelection = false 
}: TeacherABSProps) {
  
  // Tab within attendance panel
  const [absTab, setAbsTab] = useState<'daily' | 'monthly'>('daily');

  // Find all unique class levels from the student list
  const availableClasses = Array.from(new Set(students.map(s => s.classLevel)))
    .filter(Boolean)
    .sort();

  // Active selected class state
  const [activeClass, setActiveClass] = useState(
    currentClassLevel || availableClasses[0] || ''
  );

  // Sync state if prop changes (and selection is locked)
  useEffect(() => {
    if (!allowClassSelection && currentClassLevel) {
      setActiveClass(currentClassLevel);
    }
  }, [currentClassLevel, allowClassSelection]);

  // General Daily States
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedPeriod, setSelectedPeriod] = useState('Matinée');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Filter students for active class
  const classStudents = students.filter(s => s.classLevel === activeClass);

  // Load attendance from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('gema_teacher_attendance');
    if (stored) {
      try {
        setAttendance(JSON.parse(stored));
      } catch (e) {
        console.error('Erreur chargement des présences', e);
      }
    }
  }, []);

  // Sync attendance status helper
  const getStudentStatus = (studentId: string): 'P' | 'A' | 'R' => {
    const record = attendance.find(
      r => r.studentId === studentId && r.date === selectedDate && r.period === selectedPeriod
    );
    return record ? record.status : 'P'; // Default is Present
  };

  const handleStatusChange = (studentId: string, status: 'P' | 'A' | 'R') => {
    setAttendance(prev => {
      const filtered = prev.filter(
        r => !(r.studentId === studentId && r.date === selectedDate && r.period === selectedPeriod)
      );
      const updated = [
        ...filtered,
        {
          id: `att-${studentId}-${selectedDate}-${selectedPeriod}`,
          studentId,
          date: selectedDate,
          period: selectedPeriod,
          status
        }
      ];
      localStorage.setItem('gema_teacher_attendance', JSON.stringify(updated));
      return updated;
    });
  };

  // Save/Validate function that writes record for ALL active class students
  const handleSaveAttendance = () => {
    setAttendance(prev => {
      const updated = [...prev];
      classStudents.forEach(std => {
        const existingIdx = updated.findIndex(
          r => r.studentId === std.id && r.date === selectedDate && r.period === selectedPeriod
        );
        const currentStatus = getStudentStatus(std.id);
        const record: AttendanceRecord = {
          id: `att-${std.id}-${selectedDate}-${selectedPeriod}`,
          studentId: std.id,
          date: selectedDate,
          period: selectedPeriod,
          status: currentStatus
        };
        if (existingIdx > -1) {
          updated[existingIdx] = record;
        } else {
          updated.push(record);
        }
      });
      localStorage.setItem('gema_teacher_attendance', JSON.stringify(updated));
      return updated;
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Compute daily stats
  const total = classStudents.length;
  const presentCount = classStudents.filter(s => getStudentStatus(s.id) === 'P').length;
  const absentCount = classStudents.filter(s => getStudentStatus(s.id) === 'A').length;
  const retardCount = classStudents.filter(s => getStudentStatus(s.id) === 'R').length;
  const presenceRate = total > 0 ? ((presentCount + retardCount) / total * 100).toFixed(0) : '0';

  // Export Daily list to CSV
  const handleExportCSV = () => {
    const headers = ["Matricule", "Nom Complet", "Sexe", "Statut de Presence", "Date", "Periode"];
    const rows = classStudents.map(std => {
      const st = getStudentStatus(std.id);
      const word = st === 'P' ? 'Présent' : st === 'A' ? 'Absent' : 'En Retard';
      return [
        std.matricule,
        `${std.lastName} ${std.postName || ''} ${std.firstName}`,
        std.sex,
        word,
        selectedDate,
        selectedPeriod
      ];
    });

    const csvContent = "\uFEFF" + [headers, ...rows].map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `GEMA_Registre_Presences_${activeClass.replace(/\s+/g, '_')}_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ----------------------------------------
  // MONTHLY REPORT CONFIG & CALCULATIONS
  // ----------------------------------------
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedReportYear, setSelectedReportYear] = useState(currentYear);
  const [selectedReportPeriod, setSelectedReportPeriod] = useState<string>('all'); // 'all', 'Matinée', 'Après-midi'

  const monthsFr = [
    { value: 1, label: 'Janvier' },
    { value: 2, label: 'Février' },
    { value: 3, label: 'Mars' },
    { value: 4, label: 'Avril' },
    { value: 5, label: 'Mai' },
    { value: 6, label: 'Juin' },
    { value: 7, label: 'Juillet' },
    { value: 8, label: 'Août' },
    { value: 9, label: 'Septembre' },
    { value: 10, label: 'Octobre' },
    { value: 11, label: 'Novembre' },
    { value: 12, label: 'Décembre' }
  ];

  // target YYYY-MM
  const targetYearMonthPrefix = `${selectedReportYear}-${String(selectedMonth).padStart(2, '0')}`;

  // Filter attendance records to find sessions for our class & selected parameters
  const monthlyRecords = attendance.filter(r => {
    const isOfClassStudent = classStudents.some(s => s.id === r.studentId);
    const matchesYearMonth = r.date.startsWith(targetYearMonthPrefix);
    const matchesPeriod = selectedReportPeriod === 'all' || r.period === selectedReportPeriod;
    return isOfClassStudent && matchesYearMonth && matchesPeriod;
  });

  // Calculate unique sessions: each date + period combination represents a session
  const uniqueSessions = Array.from(new Set(monthlyRecords.map(r => `${r.date}#${r.period}`)));
  const totalSessions = uniqueSessions.length;

  // Calculate statistics per student
  const studentStats = classStudents.map(student => {
    const studentRecords = monthlyRecords.filter(r => r.studentId === student.id);
    
    const presentCount = studentRecords.filter(r => r.status === 'P').length;
    const retardCount = studentRecords.filter(r => r.status === 'R').length;
    const absentCount = studentRecords.filter(r => r.status === 'A').length;
    
    // Fallback if records are unvalidated/missing for certain sessions
    // If we have totalSessions > 0, the maximum possible sessions is totalSessions.
    // If we don't have records, they are considered absent or not calculated.
    // Let's compute rate based on totalSessions
    const rate = totalSessions > 0 
      ? Math.round(((presentCount + retardCount) / totalSessions) * 100) 
      : 100;

    return {
      student,
      presentCount,
      retardCount,
      absentCount,
      rate
    };
  });

  // Compute aggregated class statistics
  const averageRate = studentStats.length > 0 
    ? Math.round(studentStats.reduce((sum, s) => sum + s.rate, 0) / studentStats.length) 
    : 0;

  const sortedByRateDesc = [...studentStats].sort((a, b) => b.rate - a.rate);
  const bestStudent = sortedByRateDesc.length > 0 && totalSessions > 0 ? sortedByRateDesc[0] : null;
  const worstStudent = sortedByRateDesc.length > 0 && totalSessions > 0 ? sortedByRateDesc[sortedByRateDesc.length - 1] : null;

  // Export Monthly report to CSV
  const handleExportMonthlyCSV = () => {
    const headers = [
      "Matricule", 
      "Nom Complet", 
      "Sexe", 
      "Présences (P)", 
      "Retards (R)", 
      "Absences (A)", 
      "Sessions Totales", 
      "Taux d'Assiduité (%)", 
      "Appréciation"
    ];
    
    const rows = studentStats.map(stat => {
      const appreciation = stat.rate >= 95 ? 'Excellent' : stat.rate >= 85 ? 'Régulier' : stat.rate >= 75 ? 'Moyen' : 'À surveiller';
      return [
        stat.student.matricule,
        `${stat.student.lastName} ${stat.student.postName || ''} ${stat.student.firstName}`,
        stat.student.sex,
        stat.presentCount,
        stat.retardCount,
        stat.absentCount,
        totalSessions,
        `${stat.rate}%`,
        appreciation
      ];
    });

    const csvContent = "\uFEFF" + [headers, ...rows].map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `GEMA_Rapport_Assiduite_${activeClass.replace(/\s+/g, '_')}_${selectedReportYear}_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-6">
      
      {/* Top Controls Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
        <div>
          <h2 className="text-sm font-black text-gray-900 uppercase flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-600" />
            <span>Gestion d'Assiduité & Présences</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Visualisez, suivez les présences quotidiennes ou générez des synthèses mensuelles par classe.
          </p>
        </div>

        {/* Class Selection & Tabs */}
        <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
          {allowClassSelection && (
            <div className="flex items-center gap-1.5 bg-gray-50 border px-3 py-1 rounded-xl">
              <span className="text-[10px] font-bold text-gray-450 uppercase font-mono">Classe :</span>
              <select
                className="bg-transparent font-bold text-xs focus:outline-none cursor-pointer text-gray-800"
                value={activeClass}
                onChange={(e) => setActiveClass(e.target.value)}
              >
                {availableClasses.map(cl => (
                  <option key={cl} value={cl}>{cl}</option>
                ))}
              </select>
            </div>
          )}

          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setAbsTab('daily')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                absTab === 'daily' 
                  ? 'bg-white text-gray-950 shadow-xs' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Appel du Jour
            </button>
            <button
              onClick={() => setAbsTab('monthly')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                absTab === 'monthly' 
                  ? 'bg-white text-gray-950 shadow-xs' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Rapport Mensuel
            </button>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* DAILY ROLL-CALL TAB */}
      {/* ---------------------------------------------------- */}
      {absTab === 'daily' && (
        <div className="space-y-6">
          
          {/* Daily Configurations Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono">Date de l'appel</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  className="w-full bg-white border border-gray-200 p-2 pl-9 rounded-lg text-xs font-semibold focus:outline-none"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono">Période / Tranche horaire</label>
              <select
                className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-semibold focus:outline-none"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                <option value="Matinée">Matinée (07h30 - 12h00)</option>
                <option value="Après-midi">Après-midi (12h30 - 16h00)</option>
                <option value="Heure de Rattrapage">Rattrapage / Pratique</option>
              </select>
            </div>

            <div className="flex items-end">
              <div className="w-full bg-emerald-600 text-white rounded-lg p-2.5 flex items-center justify-between text-xs shadow-xs">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>Présence aujourd'hui :</span>
                </div>
                <strong className="text-sm font-black font-mono">{presenceRate}%</strong>
              </div>
            </div>
          </div>

          {/* Quick Stats Widgets */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-center">
              <div className="text-[10px] font-bold text-blue-500 font-mono uppercase">Effectif Total</div>
              <div className="text-lg font-black text-blue-900 font-mono mt-0.5">{total}</div>
            </div>
            <div className="p-3 bg-emerald-50/55 border border-emerald-100 rounded-xl text-center">
              <div className="text-[10px] font-bold text-emerald-600 font-mono uppercase">Présents</div>
              <div className="text-lg font-black text-emerald-900 font-mono mt-0.5">{presentCount}</div>
            </div>
            <div className="p-3 bg-amber-50/55 border border-amber-100 rounded-xl text-center">
              <div className="text-[10px] font-bold text-amber-600 font-mono uppercase">En retard</div>
              <div className="text-lg font-black text-amber-900 font-mono mt-0.5">{retardCount}</div>
            </div>
            <div className="p-3 bg-rose-50/55 border border-rose-100 rounded-xl text-center">
              <div className="text-[10px] font-bold text-rose-600 font-mono uppercase">Absents</div>
              <div className="text-lg font-black text-rose-900 font-mono mt-0.5">{absentCount}</div>
            </div>
          </div>

          {saveSuccess && (
            <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs p-3.5 rounded-xl text-center font-bold animate-pulse">
              ✓ Feuille de présence enregistrée et validée pour "{activeClass}" dans le registre d'établissement !
            </div>
          )}

          {/* Daily Table List */}
          <div className="overflow-x-auto rounded-xl border border-gray-150">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50/70">
                  <th className="p-3">Matricule</th>
                  <th className="p-3">Élève</th>
                  <th className="p-3">Sexe</th>
                  <th className="p-3 text-center">Pointage de Présence</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {classStudents.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-400">
                      Aucun élève inscrit en "{activeClass}".
                    </td>
                  </tr>
                ) : (
                  classStudents.map(std => {
                    const currentStatus = getStudentStatus(std.id);

                    return (
                      <tr key={std.id} className="hover:bg-slate-50/40 transition">
                        <td className="p-3 font-mono font-bold text-gray-500">{std.matricule}</td>
                        <td className="p-3 font-semibold text-gray-900">
                          {std.lastName} {std.postName || ''} {std.firstName}
                        </td>
                        <td className="p-3 font-mono text-gray-500">{std.sex}</td>
                        <td className="p-3 text-center">
                          <div className="inline-flex items-center gap-1 bg-gray-100 rounded-xl border p-1">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(std.id, 'P')}
                              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer ${
                                currentStatus === 'P'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-gray-500 hover:bg-gray-200'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>PRÉSENT</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(std.id, 'R')}
                              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer ${
                                currentStatus === 'R'
                                  ? 'bg-amber-500 text-white shadow-xs'
                                  : 'text-gray-500 hover:bg-gray-200'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>RETARD</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(std.id, 'A')}
                              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer ${
                                currentStatus === 'A'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-gray-500 hover:bg-gray-200'
                              }`}
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>ABSENT</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Action Footer */}
          <div className="flex justify-between items-center pt-2">
            <div className="flex gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 border border-emerald-250 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exporter CSV</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimer la feuille</span>
              </button>
            </div>

            <button
              onClick={handleSaveAttendance}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              Sauvegarder l'appel
            </button>
          </div>

        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MONTHLY ATTENDANCE REPORT TAB */}
      {/* ---------------------------------------------------- */}
      {absTab === 'monthly' && (
        <div className="space-y-6">
          
          {/* Report Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono">Mois d'étude</label>
              <select
                className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-semibold focus:outline-none"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
              >
                {monthsFr.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono">Année civile</label>
              <select
                className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-semibold focus:outline-none"
                value={selectedReportYear}
                onChange={(e) => setSelectedReportYear(Number(e.target.value))}
              >
                <option value={currentYear}>{currentYear}</option>
                <option value={currentYear - 1}>{currentYear - 1}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono">Créneau Horaire</label>
              <select
                className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-semibold focus:outline-none"
                value={selectedReportPeriod}
                onChange={(e) => setSelectedReportPeriod(e.target.value)}
              >
                <option value="all">Tous les créneaux</option>
                <option value="Matinée">Matinée uniquement</option>
                <option value="Après-midi">Après-midi uniquement</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleExportMonthlyCSV}
                disabled={totalSessions === 0}
                className={`w-full flex justify-center items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition ${
                  totalSessions > 0 
                    ? 'bg-indigo-650 hover:bg-indigo-700 text-white cursor-pointer shadow-xs' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed border'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exporter le Rapport (.CSV)</span>
              </button>
            </div>
          </div>

          {/* Monthly Aggregated Metrics */}
          {totalSessions > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Avg Attendance */}
              <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">Assiduité Moyenne de Classe</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-gray-900 font-mono">{averageRate}%</span>
                    <span className="text-[10px] text-gray-500">présence générale</span>
                  </div>
                  <span className="text-[9px] text-gray-400 block mt-1 font-semibold">
                    Sur {totalSessions} sessions au total enregistrées
                  </span>
                </div>
                <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>

              {/* Best Student */}
              <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">Major de l'Assiduité</span>
                  <div className="flex flex-col mt-1">
                    <span className="text-sm font-bold text-emerald-800 line-clamp-1">
                      {bestStudent ? `${bestStudent.student.lastName} ${bestStudent.student.firstName}` : "Aucun"}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono mt-0.5">
                      Taux individuel : <strong className="font-mono text-emerald-600">{bestStudent?.rate}%</strong>
                    </span>
                  </div>
                  <span className="text-[9px] text-emerald-600 flex items-center gap-1 mt-1.5 font-bold uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5" /> Félicitations
                  </span>
                </div>
                <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                  <UserCheck className="w-6 h-6" />
                </div>
              </div>

              {/* Worst Student */}
              <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">Élève le plus absent</span>
                  <div className="flex flex-col mt-1">
                    <span className="text-sm font-bold text-rose-800 line-clamp-1">
                      {worstStudent ? `${worstStudent.student.lastName} ${worstStudent.student.firstName}` : "Aucun"}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono mt-0.5">
                      Taux d'assiduité : <strong className="font-mono text-rose-600">{worstStudent?.rate}%</strong>
                    </span>
                  </div>
                  <span className="text-[9px] text-rose-600 flex items-center gap-1 mt-1.5 font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" /> Suivi requis
                  </span>
                </div>
                <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
                  <X className="w-6 h-6" />
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 text-center text-amber-800 flex flex-col items-center justify-center space-y-2">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
              <h4 className="text-sm font-bold uppercase tracking-wide">Aucune session enregistrée</h4>
              <p className="text-xs text-amber-700 max-w-md">
                Aucun appel n'a été validé pour la classe <strong>{activeClass}</strong> durant le mois de <strong>{monthsFr.find(m => m.value === selectedMonth)?.label} {selectedReportYear}</strong>. Passez sur l'onglet <strong>Appel du Jour</strong> pour saisir et valider vos premiers registres d'appel !
              </p>
            </div>
          )}

          {/* Monthly Detailed Table */}
          {totalSessions > 0 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-gray-800 flex items-center gap-1.5 uppercase font-mono">
                  <FileText className="w-4 h-4 text-indigo-650" />
                  <span>Registre d'Assiduité par Élève • {monthsFr.find(m => m.value === selectedMonth)?.label}</span>
                </h3>
                <span className="text-[10px] text-gray-400 font-mono bg-gray-100 border px-2 py-0.5 rounded-lg">
                  {totalSessions} Session(s) de présence au total
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-150">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50/70">
                      <th className="p-3">Matricule</th>
                      <th className="p-3">Nom de l'Élève</th>
                      <th className="p-3">Sexe</th>
                      <th className="p-3 text-center">Présent (P)</th>
                      <th className="p-3 text-center">En Retard (R)</th>
                      <th className="p-3 text-center">Absent (A)</th>
                      <th className="p-3 text-right">Assiduité (%)</th>
                      <th className="p-3 text-center">Statut d'Assiduité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-gray-700">
                    {studentStats.map(stat => {
                      // Status thresholds
                      const getStatusInfo = (rate: number) => {
                        if (rate >= 95) return { label: 'Excellent', color: 'bg-emerald-50 text-emerald-800 border-emerald-150' };
                        if (rate >= 85) return { label: 'Régulier', color: 'bg-indigo-50 text-indigo-800 border-indigo-150' };
                        if (rate >= 75) return { label: 'Moyen', color: 'bg-amber-50 text-amber-800 border-amber-150' };
                        return { label: 'À surveiller', color: 'bg-rose-50 text-rose-800 border-rose-150' };
                      };

                      const status = getStatusInfo(stat.rate);

                      return (
                        <tr key={stat.student.id} className="hover:bg-slate-50/40 transition">
                          <td className="p-3 font-mono font-bold text-gray-400">{stat.student.matricule}</td>
                          <td className="p-3 font-semibold text-gray-900">
                            {stat.student.lastName} {stat.student.postName || ''} {stat.student.firstName}
                          </td>
                          <td className="p-3 font-mono text-gray-400">{stat.student.sex}</td>
                          <td className="p-3 text-center font-bold text-emerald-600 font-mono">{stat.presentCount}</td>
                          <td className="p-3 text-center font-bold text-amber-600 font-mono">{stat.retardCount}</td>
                          <td className="p-3 text-center font-bold text-rose-600 font-mono">{stat.absentCount}</td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <span className="font-mono font-bold text-gray-950">{stat.rate}%</span>
                              <div className="w-16 bg-gray-100 rounded-full h-1.5 overflow-hidden hidden sm:block">
                                <div 
                                  className={`h-full ${
                                    stat.rate >= 95 ? 'bg-emerald-500' :
                                    stat.rate >= 85 ? 'bg-indigo-500' :
                                    stat.rate >= 75 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${Math.min(stat.rate, 100)}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold border ${status.color}`}>
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Print Button Area */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer le Registre Mensuel</span>
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
