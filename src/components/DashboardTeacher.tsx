import React, { useState } from 'react';
import { School, Student, Teacher, Course, Grade, Personnel, ModificationLog } from '../types';
import { 
  BookOpen, Calculator, Plus, Save, Play, CheckCircle, 
  HelpCircle, Sparkles, PlusCircle, AlertCircle, User,
  ClipboardList, Award, MessageSquare, Smartphone, Laptop, Zap
} from 'lucide-react';
import PersonnelProfileEditor from './PersonnelProfileEditor';
import TeacherABS from './TeacherABS';
import TeacherTextbook from './TeacherTextbook';
import TeacherBulletins from './TeacherBulletins';
import TeacherAI from './TeacherAI';

interface DashboardTeacherProps {
  currentTeacherId: string;
  schools: School[];
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  grades: Grade[];
  onUpdateGrades: (grades: Grade[]) => void;
  onUpdateCourses: (courses: Course[]) => void;
  onUpdateTeachers?: (teachers: Teacher[]) => void;
  currentPersonnelId?: string;
  personnel?: Personnel[];
  onUpdatePersonnel?: (updatedList: Personnel[]) => void;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
}

export default function DashboardTeacher({
  currentTeacherId,
  schools,
  students,
  teachers,
  courses,
  grades,
  onUpdateGrades,
  onUpdateCourses,
  onUpdateTeachers,
  currentPersonnelId = '',
  personnel = [],
  onUpdatePersonnel = () => {},
  modificationLogs = [],
  onAddModificationLog,
  requestConfirm
}: DashboardTeacherProps) {
  // Current teacher representation
  const activeTeacher = teachers.find(t => t.id === currentTeacherId) || teachers[0];

  // Selected school, courses and classes managed
  const mySchool = schools.find(s => s.id === activeTeacher.schoolId) || schools[0];
  const myCourses = courses.filter(c => c.schoolId === activeTeacher.schoolId);

  // States
  const [teacherTab, setTeacherTab] = useState<'notes' | 'cahier' | 'absences' | 'bulletin' | 'ai' | 'profil'>('notes');
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState(myCourses[0]?.id || '');
  const [showAddCourse, setShowAddCourse] = useState(false);
  
  // New Course fields
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCoeff, setNewCourseCoeff] = useState(40);
  const [newCourseClass, setNewCourseClass] = useState('3ème Humanités Sciences');
  const [newCoursePeriodMax, setNewCoursePeriodMax] = useState<number>(10);
  const [newCourseExamMax, setNewCourseExamMax] = useState<number>(20);

  // Weight configuration states
  const [showWeightConfig, setShowWeightConfig] = useState(false);
  const [configPeriodMax, setConfigPeriodMax] = useState<number>(10);
  const [configExamMax, setConfigExamMax] = useState<number>(20);
  const [configCoeff, setConfigCoeff] = useState<number>(40);
  const [configSuccessMessage, setConfigSuccessMessage] = useState('');

  // Input grades map: studentId -> raw point scored
  const activeCourse = courses.find(c => c.id === selectedCourseId) || myCourses[0];
  const currentClassLevel = activeCourse?.classLevel || '3ème Humanités Sciences';

  // Get students of this class level in school
  const classStudents = students.filter(s => s.schoolId === activeTeacher.schoolId && s.classLevel === currentClassLevel);

  // Initialize temporary state for grades
  const [gradeInputState, setGradeInputState] = useState<Record<string, string>>({});
  const [activeLoadedCourseId, setActiveLoadedCourseId] = useState('');
  const [gradeSaveSuccess, setGradeSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Automatic calculation state
  const [automaticStats, setAutomaticStats] = useState<{
    average: number;
    highest: number;
    lowest: number;
    passRate: number;
    rankings: Record<string, number>;
  } | null>(null);

  // Load existing grades into input state when course changes
  if (activeCourse && activeLoadedCourseId !== activeCourse.id) {
    const freshState: Record<string, string> = {};
    classStudents.forEach(std => {
      const match = grades.find(g => g.studentId === std.id && g.courseId === activeCourse.id);
      freshState[std.id] = match ? match.marksObtained.toString() : '';
    });
    setGradeInputState(freshState);
    setActiveLoadedCourseId(activeCourse.id);
    setErrorMessage('');
    // Reset stats when changing course
    setAutomaticStats(null);

    // Sync weight configurations
    setConfigPeriodMax(activeCourse.periodMax !== undefined ? activeCourse.periodMax : 10);
    setConfigExamMax(activeCourse.examMax !== undefined ? activeCourse.examMax : 20);
    setConfigCoeff(activeCourse.coefficient || 40);
    setConfigSuccessMessage('');
  }

  const handleCalculatePoints = () => {
    const scores: { studentId: string; marks: number }[] = [];
    classStudents.forEach(std => {
      const valStr = gradeInputState[std.id];
      if (valStr !== undefined && valStr !== '') {
        const num = parseFloat(valStr);
        if (!isNaN(num)) {
          scores.push({ studentId: std.id, marks: num });
        }
      }
    });

    if (scores.length === 0) {
      setErrorMessage("⚠️ Aucun point n'est encore saisi ou encodé pour effectuer les calculs.");
      return;
    }

    const totalPoints = scores.reduce((sum, s) => sum + s.marks, 0);
    const average = parseFloat((totalPoints / scores.length).toFixed(1));
    const highest = Math.max(...scores.map(s => s.marks));
    const lowest = Math.min(...scores.map(s => s.marks));
    
    const halfCoeff = activeCourse.coefficient / 2;
    const passing = scores.filter(s => s.marks >= halfCoeff).length;
    const passRate = Math.round((passing / scores.length) * 100);

    const sortedScores = [...scores].sort((a, b) => b.marks - a.marks);
    const rankings: Record<string, number> = {};
    let currentRank = 1;
    sortedScores.forEach((item, idx) => {
      if (idx > 0 && item.marks < sortedScores[idx - 1].marks) {
        currentRank = idx + 1;
      }
      rankings[item.studentId] = currentRank;
    });

    setAutomaticStats({
      average,
      highest,
      lowest,
      passRate,
      rankings
    });
    setErrorMessage('');
  };

  const handleAutoFillGrades = () => {
    const filledState: Record<string, string> = { ...gradeInputState };
    classStudents.forEach(std => {
      const maxPts = activeCourse.coefficient;
      // Generate standard passing/good grade with some variance
      const randomPct = 0.50 + Math.random() * 0.42; 
      const score = Math.round(randomPct * maxPts * 2) / 2;
      filledState[std.id] = Math.min(score, maxPts).toString();
    });
    setGradeInputState(filledState);
    setErrorMessage('');
    
    // Auto-compute stats immediately to show the result
    setTimeout(() => {
      const scores = classStudents.map(std => ({
        studentId: std.id,
        marks: parseFloat(filledState[std.id])
      }));
      const totalPoints = scores.reduce((sum, s) => sum + s.marks, 0);
      const average = parseFloat((totalPoints / scores.length).toFixed(1));
      const highest = Math.max(...scores.map(s => s.marks));
      const lowest = Math.min(...scores.map(s => s.marks));
      const halfCoeff = activeCourse.coefficient / 2;
      const passing = scores.filter(s => s.marks >= halfCoeff).length;
      const passRate = Math.round((passing / scores.length) * 100);
      const sortedScores = [...scores].sort((a, b) => b.marks - a.marks);
      const rankings: Record<string, number> = {};
      let currentRank = 1;
      sortedScores.forEach((item, idx) => {
        if (idx > 0 && item.marks < sortedScores[idx - 1].marks) {
          currentRank = idx + 1;
        }
        rankings[item.studentId] = currentRank;
      });
      setAutomaticStats({ average, highest, lowest, passRate, rankings });
    }, 50);
  };

  const handleGradeInputChange = (studentId: string, value: string) => {
    if (value === '') {
      setGradeInputState(prev => ({ ...prev, [studentId]: '' }));
      setErrorMessage('');
      return;
    }

    const num = parseFloat(value);
    if (isNaN(num)) return;

    if (num < 0) {
      setErrorMessage("⚠️ La note ne peut pas être un chiffre négatif.");
      return;
    }

    if (num > activeCourse.coefficient) {
      setErrorMessage(`⚠️ Impossible d'attribuer plus que le coefficient maximum (${activeCourse.coefficient} points).`);
      return;
    }

    setErrorMessage('');
    setGradeInputState(prev => ({ ...prev, [studentId]: value }));
  };

  const handleSaveGrades = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;

    let updatedGrades = [...grades];

    classStudents.forEach(std => {
      const valueStr = gradeInputState[std.id];
      if (valueStr === '') {
        updatedGrades = updatedGrades.filter(g => !(g.studentId === std.id && g.courseId === activeCourse.id));
      } else {
        const marks = parseFloat(valueStr);
        const existingIdx = updatedGrades.findIndex(g => g.studentId === std.id && g.courseId === activeCourse.id);
        
        if (existingIdx !== -1) {
          updatedGrades[existingIdx] = {
            ...updatedGrades[existingIdx],
            marksObtained: marks
          };
        } else {
          updatedGrades.push({
            id: 'grd-' + (updatedGrades.length + 1) + Math.floor(Math.random() * 100),
            studentId: std.id,
            courseId: activeCourse.id,
            marksObtained: marks,
            period: 'ANNUAL'
          });
        }
      }
    });

    onUpdateGrades(updatedGrades);
    setGradeSaveSuccess(true);
    setTimeout(() => setGradeSaveSuccess(false), 3050);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName) return;

    const newC: Course = {
      id: 'crs-' + (courses.length + 1) + Math.floor(Math.random() * 10),
      name: newCourseName,
      coefficient: newCourseCoeff || 40,
      classLevel: newCourseClass,
      schoolId: activeTeacher.schoolId,
      periodMax: newCoursePeriodMax,
      examMax: newCourseExamMax
    };

    const updatedC = [newC, ...courses];
    onUpdateCourses(updatedC);
    setSelectedCourseId(newC.id);

    setNewCourseName('');
    setNewCourseCoeff(40);
    setNewCoursePeriodMax(10);
    setNewCourseExamMax(20);
    setShowAddCourse(false);
  };

  const handleSaveCourseWeightConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;

    const updatedCourses = courses.map(c => {
      if (c.id === activeCourse.id) {
        return {
          ...c,
          periodMax: configPeriodMax,
          examMax: configExamMax,
          coefficient: configCoeff
        };
      }
      return c;
    });

    onUpdateCourses(updatedCourses);

    // Log the change to Agent logs if helper available
    onAddModificationLog?.({
      id: 'mod-' + Date.now(),
      targetId: activeCourse.id,
      targetType: 'SCHOOL',
      targetName: activeCourse.name,
      changedBy: activeTeacher.fullName,
      userRole: 'ENSEIGNANT',
      changedField: `Pondération: Période=${configPeriodMax} pts, Examen=${configExamMax} pts, Total Max=${configCoeff} pts`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleTimeString('fr-FR')
    });

    setConfigSuccessMessage('✓ La pondération spécifique de la matière a été mise à jour avec succès !');
    setTimeout(() => {
      setConfigSuccessMessage('');
    }, 4000);
  };

  // Claim unassigned specialties courses
  const handleAutoAssignCourses = () => {
    const specialtyCourses = courses.filter(c => 
      c.schoolId === activeTeacher.schoolId && 
      activeTeacher.taughtCourses.some(specialty => c.name.toLowerCase().includes(specialty.toLowerCase()))
    );

    const classesToClaim = Array.from(new Set(specialtyCourses.map(c => c.classLevel)));
    const mergedClasses = Array.from(new Set([...activeTeacher.assignedClasses, ...classesToClaim]));

    if (mergedClasses.length === activeTeacher.assignedClasses.length) {
      alert("✅ Tous vos cours nationaux de spécialité sont déjà parfaitement attribués à votre profil agent !");
      return;
    }

    const updatedTeachers = teachers.map(t => {
      if (t.id === activeTeacher.id) {
        return {
          ...t,
          assignedClasses: mergedClasses
        };
      }
      return t;
    });

    if (onUpdateTeachers) {
      onUpdateTeachers(updatedTeachers);
      alert(`⚡ Attribution Automatique Réussie ! Des classes supplémentaires du Complexe Scolaire Mapon correspondant à vos spécialités (${activeTeacher.taughtCourses.join(', ')}) vous ont été affectées : ${classesToClaim.filter(cl => !activeTeacher.assignedClasses.includes(cl)).join(', ')}`);
    } else {
      alert("Erreur: Service d'attribution scolaire indisponible pour l'instant.");
    }
  };

  // Main UI render logic
  const renderTabContent = () => {
    switch (teacherTab) {
      case 'notes':
        return (
          <div className="space-y-6">
            {/* Saisie evaluations block */}
            <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-4">
              <div>
                <h2 className="text-sm font-black text-gray-900 uppercase tracking-wide">Fiche de saisie des points</h2>
                <p className="text-xs text-gray-500">Sélectionnez le cours que vous évaluez actuellement pour voir la liste des élèves.</p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-3 items-end">
                  <div className="space-y-1 flex-1">
                    <span className="text-[9px] font-bold text-gray-400 font-mono uppercase">Cours & Classe Enseignant</span>
                    <select
                      className="w-full bg-white border border-gray-250 p-2 text-xs rounded-lg font-semibold cursor-pointer"
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                    >
                      {myCourses.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.classLevel}) — Max: {c.coefficient} pts {c.periodMax !== undefined ? `[Période: ${c.periodMax} pts / Examen: ${c.examMax} pts]` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  {activeCourse && (
                    <button
                      type="button"
                      onClick={() => setShowWeightConfig(!showWeightConfig)}
                      className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer select-none border whitespace-nowrap ${
                        showWeightConfig
                          ? 'bg-blue-650 text-white border-blue-700'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-gray-250'
                      }`}
                    >
                      <span>⚙️ Configurer la pondération</span>
                    </button>
                  )}
                </div>

                {/* Specific Course Weight Config Panel */}
                {showWeightConfig && activeCourse && (
                  <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 mt-2 space-y-4 animate-in slide-in-from-top duration-200">
                    <div className="flex justify-between items-center border-b border-blue-100/60 pb-2">
                      <div>
                        <h3 className="text-xs font-black text-blue-900 uppercase tracking-wide">
                          Pondération Spécifique : {activeCourse.name}
                        </h3>
                        <p className="text-[10px] text-blue-700 font-medium">Spécifiez la pondération examen vs périodes pour le calcul des bulletins et moyennes de ce cours.</p>
                      </div>
                    </div>

                    {configSuccessMessage && (
                      <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-[11px] p-2.5 rounded-lg flex items-center gap-1.5 font-semibold">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{configSuccessMessage}</span>
                      </div>
                    )}

                    <form onSubmit={handleSaveCourseWeightConfig} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase">Max d'une Période *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={100}
                          className="w-full bg-white border border-gray-250 p-2 text-xs rounded-lg font-bold text-gray-800"
                          value={configPeriodMax}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setConfigPeriodMax(val);
                            setConfigCoeff((val * 2) + configExamMax);
                          }}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase">Max de l'Examen *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={200}
                          className="w-full bg-white border border-gray-250 p-2 text-xs rounded-lg font-bold text-gray-800"
                          value={configExamMax}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setConfigExamMax(val);
                            setConfigCoeff((configPeriodMax * 2) + val);
                          }}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase">Max Total (Coefficient) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={400}
                          className="w-full bg-slate-100 border border-gray-250 p-2 text-xs rounded-lg font-black text-blue-700"
                          value={configCoeff}
                          onChange={(e) => setConfigCoeff(parseInt(e.target.value) || 0)}
                        />
                      </div>

                      <div>
                        <button
                          type="submit"
                          className="w-full bg-blue-650 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-lg cursor-pointer transition shadow-xs select-none text-center"
                        >
                          Enregistrer la pondération
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {errorMessage && (
              <div className="bg-amber-50 border border-amber-250 text-amber-900 text-xs p-3.5 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {gradeSaveSuccess && (
              <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs p-3.5 rounded-xl flex items-center gap-2 animate-pulse">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>✓ Tous les points scolaires ont été sauvegardés en temps réel avec succès !</span>
              </div>
            )}

            {activeCourse ? (
              <form onSubmit={handleSaveGrades} className="bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden space-y-4">
                <div className="p-4 bg-gray-50 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs text-gray-700">
                  <div>
                    <span>Saisie active pour : <strong>{activeCourse.name}</strong> • Classe: <strong>{currentClassLevel}</strong></span>
                    <span className="block text-[10px] text-gray-500 mt-0.5">Coefficient d'évaluation : <strong className="font-mono text-blue-700">{activeCourse.coefficient} pts Max</strong></span>
                  </div>
                  
                  {/* Automated assistance buttons */}
                  <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    <button
                      type="button"
                      onClick={handleAutoFillGrades}
                      className="flex items-center gap-1.5 bg-indigo-55/60 hover:bg-indigo-100 text-indigo-800 font-extrabold text-[11px] px-3 py-2 rounded-xl transition duration-150 cursor-pointer border border-indigo-200"
                      title="Saisir des notes réalistes et calculées automatiquement pour tester"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>⚡ Encodage Automatique</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCalculatePoints}
                      className="flex items-center gap-1.5 bg-amber-55/60 hover:bg-amber-100 text-amber-900 font-extrabold text-[11px] px-3 py-2 rounded-xl transition duration-150 cursor-pointer border border-amber-200"
                      title="Calculer les moyennes, pourcentages de réussite et classements"
                    >
                      <Calculator className="w-3.5 h-3.5 text-amber-700" />
                      <span>🧮 Calcul Automatique</span>
                    </button>
                  </div>
                </div>

                {/* Automatic Stats Presentation Box */}
                {automaticStats && (
                  <div className="p-4 bg-slate-900 text-white border-b grid grid-cols-2 md:grid-cols-4 gap-4 animate-in slide-in-from-top duration-300">
                    <div className="space-y-0.5 border-r border-slate-800/80 pr-2">
                      <span className="text-[9px] uppercase font-mono text-slate-400 font-bold block">Moyenne de Classe</span>
                      <strong className="text-lg font-black font-mono text-amber-400">{automaticStats.average} / {activeCourse.coefficient}</strong>
                      <span className="text-[9px] text-slate-400 block font-semibold">({Math.round((automaticStats.average / activeCourse.coefficient) * 100)}% de réussite moyenne)</span>
                    </div>
                    <div className="space-y-0.5 border-r border-slate-800/80 pr-2">
                      <span className="text-[9px] uppercase font-mono text-slate-400 font-bold block">Meilleure Note</span>
                      <strong className="text-lg font-black font-mono text-emerald-400">{automaticStats.highest} / {activeCourse.coefficient}</strong>
                      <span className="text-[9px] text-slate-400 block font-semibold">Tête de classe</span>
                    </div>
                    <div className="space-y-0.5 border-r border-slate-800/80 pr-2">
                      <span className="text-[9px] uppercase font-mono text-slate-400 font-bold block">Note Minimale</span>
                      <strong className="text-lg font-black font-mono text-rose-400">{automaticStats.lowest} / {activeCourse.coefficient}</strong>
                      <span className="text-[9px] text-slate-400 block font-semibold">Bas de classe</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-mono text-slate-400 font-bold block">Taux de Réussite</span>
                      <strong className="text-lg font-black font-mono text-sky-400">{automaticStats.passRate}%</strong>
                      <span className="text-[9px] text-slate-400 block font-semibold">Ont obtenu la moyenne (≥50%)</span>
                    </div>
                  </div>
                )}

                <div className="p-2 sm:p-4">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50/50">
                        <th className="p-3">Matricule</th>
                        <th className="p-3">Élève</th>
                        <th className="p-3">Sexe</th>
                        <th className="p-3 text-right">Note de l'élève (Raw score)</th>
                        <th className="p-3 text-right">Pourcentage d'apprentissage</th>
                        {automaticStats && <th className="p-3 text-center">Rang (Classement)</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {classStudents.length === 0 ? (
                        <tr>
                          <td colSpan={automaticStats ? 6 : 5} className="p-6 text-center text-gray-400">
                            Aucun élève inscrit en "{currentClassLevel}".
                          </td>
                        </tr>
                      ) : (
                        classStudents.map(std => {
                          const typedVal = gradeInputState[std.id] || '';
                          const typedNum = parseFloat(typedVal);
                          const pctVal = (!isNaN(typedNum) && activeCourse.coefficient > 0)
                            ? ((typedNum / activeCourse.coefficient) * 100).toFixed(1)
                            : '0.0';

                          return (
                            <tr key={std.id} className="hover:bg-slate-50/55 transition duration-100">
                              <td className="p-3 font-mono font-bold text-gray-600">{std.matricule}</td>
                              <td className="p-3 font-semibold text-gray-900">{std.lastName} {std.firstName}</td>
                              <td className="p-3 font-mono text-gray-500">{std.sex}</td>
                              <td className="p-3 text-right">
                                <div className="flex flex-col items-end">
                                  <div className="inline-flex items-center gap-2">
                                    <input
                                      type="number"
                                      step="0.5"
                                      min="0"
                                      max={activeCourse.coefficient}
                                      placeholder="Fiche de notes"
                                      className="w-24 bg-gray-50 text-right font-bold text-xs p-1.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                                      value={typedVal}
                                      onChange={(e) => handleGradeInputChange(std.id, e.target.value)}
                                    />
                                    <span className="text-[10px] text-gray-400 font-mono">/ {activeCourse.coefficient}</span>
                                  </div>
                                  {!isNaN(typedNum) && typedNum > 0 && (
                                    <div className="text-[9px] text-sky-700 font-mono mt-1 font-bold">
                                      Équiv: P1 ({Math.round((activeCourse.periodMax !== undefined ? activeCourse.periodMax : Math.round(activeCourse.coefficient * 0.3)) * (typedNum / activeCourse.coefficient) * 10) / 10}) 
                                      + P2 ({Math.round((activeCourse.periodMax !== undefined ? activeCourse.periodMax : Math.round(activeCourse.coefficient * 0.3)) * (typedNum / activeCourse.coefficient) * 10) / 10}) 
                                      + Ex ({Math.round((activeCourse.examMax !== undefined ? activeCourse.examMax : Math.round(activeCourse.coefficient * 0.4)) * (typedNum / activeCourse.coefficient) * 10) / 10})
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="p-3 text-right font-mono font-bold">
                                <span className={parseFloat(pctVal) >= 50 ? 'text-emerald-700' : 'text-amber-700'}>
                                  {pctVal}%
                                </span>
                              </td>
                              {automaticStats && (
                                <td className="p-3 text-center">
                                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-black ${
                                    automaticStats.rankings[std.id] === 1 ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                    automaticStats.rankings[std.id] === 2 ? 'bg-slate-100 text-slate-800' :
                                    automaticStats.rankings[std.id] === 3 ? 'bg-orange-50 text-orange-800 border border-orange-100' :
                                    'bg-gray-100/70 text-gray-600'
                                  }`}>
                                    {automaticStats.rankings[std.id] ? `${automaticStats.rankings[std.id]}${automaticStats.rankings[std.id] === 1 ? 'er' : 'e'}` : '-'}
                                  </span>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-3 rounded-xl transition duration-150 cursor-pointer shadow-xs"
                  >
                    <Save className="w-4.5 h-4.5" />
                    <span>Publier et Enregistrer les Points</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="bg-gray-50 p-12 text-center rounded-2xl border border-gray-200 text-gray-400 text-xs">
                Veuillez ajouter un cours ou affecter des classes pour démarrer l'encodage.
              </div>
            )}
          </div>
        );

      case 'cahier':
        return <TeacherTextbook myCourses={myCourses} activeCourseId={selectedCourseId} requestConfirm={requestConfirm} />;

      case 'absences':
        return <TeacherABS students={students} currentClassLevel={currentClassLevel} />;

      case 'bulletin':
        return <TeacherBulletins students={students} courses={courses} grades={grades} classLevel={currentClassLevel} />;

      case 'ai':
        return <TeacherAI students={students} courses={courses} grades={grades} classLevel={currentClassLevel} />;

      case 'profil':
        return (
          <PersonnelProfileEditor
            currentPersonnelId={personnel.find(p => p.matricule === activeTeacher.matricule)?.id || currentPersonnelId}
            personnel={personnel}
            onUpdatePersonnel={onUpdatePersonnel}
            modificationLogs={modificationLogs}
            onAddModificationLog={onAddModificationLog}
          />
        );

      default:
        return null;
    }
  };

  const renderedContent = (
    <div className="space-y-6">
      
      {/* Top action switcher row */}
      <div className="flex border-b gap-1 overflow-x-auto text-[11.5px] font-black font-mono uppercase tracking-wide bg-white p-2 border rounded-2xl shadow-3xs">
        <button
          onClick={() => setTeacherTab('notes')}
          className={`py-2 px-3.5 rounded-xl whitespace-nowrap cursor-pointer transition ${
            teacherTab === 'notes' ? 'bg-slate-900 text-white shadow-2xs' : 'text-gray-500 hover:bg-slate-50'
          }`}
        >
          📝 Encodage des Notes
        </button>
        <button
          onClick={() => setTeacherTab('cahier')}
          className={`py-2 px-3.5 rounded-xl whitespace-nowrap cursor-pointer transition ${
            teacherTab === 'cahier' ? 'bg-slate-900 text-white shadow-2xs' : 'text-gray-500 hover:bg-slate-50'
          }`}
        >
          📖 Cahier de Texte
        </button>
        <button
          onClick={() => setTeacherTab('absences')}
          className={`py-2 px-3.5 rounded-xl whitespace-nowrap cursor-pointer transition ${
            teacherTab === 'absences' ? 'bg-slate-900 text-white shadow-2xs' : 'text-gray-500 hover:bg-slate-50'
          }`}
        >
          📋 Émargement / Absences
        </button>
        <button
          onClick={() => setTeacherTab('bulletin')}
          className={`py-2 px-3.5 rounded-xl whitespace-nowrap cursor-pointer transition ${
            teacherTab === 'bulletin' ? 'bg-slate-900 text-white shadow-2xs' : 'text-gray-500 hover:bg-slate-50'
          }`}
        >
          🎓 Bulletins MINEDUC
        </button>
        <button
          onClick={() => setTeacherTab('ai')}
          className={`py-2 px-3.5 rounded-xl whitespace-nowrap cursor-pointer transition flex items-center gap-1 ${
            teacherTab === 'ai' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-2xs font-extrabold' : 'text-gray-500 hover:bg-slate-50'
          }`}
        >
          ✨ Analyse IA & Alertes
        </button>
        <button
          onClick={() => setTeacherTab('profil')}
          className={`py-2 px-3.5 rounded-xl whitespace-nowrap cursor-pointer transition ${
            teacherTab === 'profil' ? 'bg-slate-900 text-white shadow-2xs' : 'text-gray-500 hover:bg-slate-50'
          }`}
        >
          👤 Mon Fichier Agent
        </button>
      </div>

      {renderTabContent()}
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Panel with Android Switcher */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md">
        <div>
          <span className="text-[9px] bg-emerald-650 px-2 py-0.5 rounded font-mono font-bold tracking-widest uppercase">
            Espace de gestion Enseignant
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1 leading-tight">{activeTeacher.fullName}</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Établissement rattaché : <strong className="text-white uppercase">{mySchool.name}</strong> • Spécialité : <strong className="text-emerald-400">{activeTeacher.taughtCourses.join(', ')}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Claim unassigned courses via automatic scan */}
          <button
            onClick={handleAutoAssignCourses}
            title="S'attribuer automatiquement les cours correspondant à sa spécialité"
            className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer shadow-3xs"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>Attribution Automatique des Cours</span>
          </button>

          <button
            onClick={() => setShowAddCourse(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-3xs transition"
          >
            Créer un nouveau cours / coef
          </button>

          {/* Android Mobile view toggle */}
          <button
            onClick={() => setIsMobileFrame(!isMobileFrame)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            {isMobileFrame ? (
              <>
                <Laptop className="w-4 h-4 text-emerald-400" />
                <span>Vue Bureau Web</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-amber-400" />
                <span>Simulateur Android</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Add Course Model Box */}
      {showAddCourse && (
        <div className="bg-emerald-50 border border-emerald-250 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-2 duration-150 shadow-inner">
          <h3 className="text-xs font-bold text-emerald-950 uppercase">Définir un nouveau cours national</h3>
          <form onSubmit={handleCreateCourse} className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-700">Dénomination du cours *</label>
              <input
                type="text"
                required
                placeholder="Ex: Chimie Organique"
                className="w-full bg-white border p-2 text-xs rounded-lg"
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-700">Classe cible *</label>
              <select
                className="w-full bg-white border p-2.5 text-xs rounded-lg select-none"
                value={newCourseClass}
                onChange={(e) => setNewCourseClass(e.target.value)}
              >
                <option value="3ème Humanités Sciences">3ème Humanités Sciences</option>
                <option value="3ème Humanités Littéraire">3ème Humanités Littéraire</option>
                <option value="4ème Humanités Pédagogie">4ème Humanités Pédagogie</option>
                <option value="4ème Humanités Commerciale">4ème Humanités Commerciale</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-700">Max Période *</label>
              <input
                type="number"
                required
                min={1}
                max={100}
                className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                value={newCoursePeriodMax}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setNewCoursePeriodMax(val);
                  setNewCourseCoeff((val * 2) + newCourseExamMax);
                }}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-700">Max Examen *</label>
              <input
                type="number"
                required
                min={1}
                max={200}
                className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                value={newCourseExamMax}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setNewCourseExamMax(val);
                  setNewCourseCoeff((newCoursePeriodMax * 2) + val);
                }}
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-700">Coefficient / Total Max *</label>
              <input
                type="number"
                required
                className="w-full bg-white border p-2 text-xs rounded-lg font-extrabold text-blue-750"
                value={newCourseCoeff}
                onChange={(e) => setNewCourseCoeff(parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="md:col-span-5 flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setShowAddCourse(false)}
                className="py-1.5 px-3 border border-gray-300 text-xs rounded-lg text-gray-600 hover:bg-slate-100 transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition"
              >
                Ajouter le cours
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Render layout either framed inside Android device or full page Web layout */}
      {isMobileFrame ? (
        <div className="flex flex-col items-center justify-center py-4 bg-slate-50 border rounded-3xl p-6 shadow-sm select-none">
          <div className="flex items-center gap-2 mb-4 bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
            <Smartphone className="w-5 h-5 text-amber-500 animate-bounce" />
            <div className="text-[11.5px] text-amber-900 font-semibold font-sans">
              <strong>Version Android GEMa Enseignant ACTIVE</strong> : Vous évaluez l'interface d'application Android en conditions réelles d'appareils mobiles.
            </div>
          </div>

          {/* Smartphone Chassis wrapper */}
          <div className="relative w-[370px] h-[760px] bg-slate-950 rounded-[44px] p-3.5 border-[6px] border-slate-900 shadow-2xl overflow-hidden flex flex-col">
            
            {/* Punch hole */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-45"></div>

            {/* Simulated Android Status Bar */}
            <div className="flex justify-between items-center text-[9px] text-white/95 px-5 pt-2 pb-1.5 bg-slate-950 select-none z-30 font-mono font-bold">
              <span>Kindu EPST</span>
              <div className="flex items-center gap-1.5">
                <span>📶 4G LTE</span>
                <span>🔋 100%</span>
              </div>
            </div>

            {/* Smart Screen Viewport */}
            <div className="flex-1 bg-slate-100 rounded-[28px] overflow-y-auto overflow-x-hidden p-3 relative text-slate-800 space-y-4">
              <div className="text-[10px] bg-emerald-650 text-white font-black font-mono text-center pt-2 rounded-lg py-1 select-none">
                ✓ SIMULATION MOBILE ACTIVE
              </div>
              {renderedContent}
            </div>

            {/* Android Navigation Home bar indicator */}
            <div className="h-4 bg-slate-950 flex items-center justify-center p-1.5">
              <div className="w-20 h-1 bg-white/70 rounded-full"></div>
            </div>
          </div>
        </div>
      ) : (
        renderedContent
      )}

    </div>
  );
}
