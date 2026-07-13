import React, { useState } from 'react';
import { School, Student, Course, Grade, CourseExam, Personnel, ModificationLog, Teacher, getSchoolClasses } from '../types';
import { calculateStudentSuccess } from '../mockData';
import { 
  GraduationCap, ClipboardList, BookOpen, Layers, Plus, 
  Trash2, AlertTriangle, CheckCircle, TrendingUp, Filter, BarChart3, User, UserCheck, Sliders, X, Check
} from 'lucide-react';
import PersonnelProfileEditor from './PersonnelProfileEditor';

interface DashboardStudiesProps {
  currentSchoolId: string;
  schools: School[];
  students: Student[];
  courses: Course[];
  grades: Grade[];
  onUpdateCourses: (courses: Course[]) => void;
  onUpdateStudents: (students: Student[]) => void;
  onUpdateGrades: (grades: Grade[]) => void;
  currentPersonnelId?: string;
  personnel?: Personnel[];
  onUpdatePersonnel?: (updatedList: Personnel[]) => void;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
  teachers?: Teacher[];
  onUpdateTeachers?: (teachers: Teacher[]) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
  onLogDeletion?: (targetId: string, targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE', targetName: string, oldValue?: string, changedBy?: string, userRole?: string, deletedObject?: any) => void;
}

export default function DashboardStudies({
  currentSchoolId,
  schools,
  students,
  courses,
  grades,
  onUpdateCourses,
  onUpdateStudents,
  onUpdateGrades,
  currentPersonnelId = '',
  personnel = [],
  onUpdatePersonnel = () => {},
  modificationLogs = [],
  onAddModificationLog,
  teachers = [],
  onUpdateTeachers,
  requestConfirm,
  onLogDeletion
}: DashboardStudiesProps) {
  const mySchool = schools.find(s => s.id === currentSchoolId) || schools[0];
  const myUser = personnel.find(p => p.id === currentPersonnelId);
  const userRole = myUser?.role || 'DIRECTEUR_ETUDES';
  const [studiesTab, setStudiesTab] = useState<'classes' | 'cours' | 'evaluation' | 'taux' | 'profil'>('classes');

  // Course additions
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCName, setNewCName] = useState('');
  const [newCPeriodMax, setNewCPeriodMax] = useState<number>(10);
  const [newCExamMax, setNewCExamMax] = useState<number>(20);
  const [newCCoeff, setNewCCoeff] = useState<number>(40);
  const [newCClass, setNewCClass] = useState(() => {
    return getSchoolClasses(mySchool)[0] || '3ème Humanités Sciences';
  });

  // Course attribution (assignment) states
  const [showAssignCourse, setShowAssignCourse] = useState(false);
  const schoolTeachers = teachers.filter(t => t.schoolId === mySchool.id);
  const schoolClassesList = getSchoolClasses(mySchool);
  const schoolOptionsList = mySchool.options && mySchool.options.length > 0
    ? mySchool.options
    : ['Sciences', 'Pédagogie Générale', 'Commerciale et Gestion', 'Littéraire'];

  const [selectedAssignTeacherId, setSelectedAssignTeacherId] = useState(() => schoolTeachers[0]?.id || '');
  const [selectedAssignClass, setSelectedAssignClass] = useState(() => schoolClassesList[0] || '');
  const [selectedAssignOption, setSelectedAssignOption] = useState(() => schoolOptionsList[0] || '');
  const [selectedAssignCourseId, setSelectedAssignCourseId] = useState('');
  const [assignSuccessMessage, setAssignSuccessMessage] = useState('');

  // Exam list simulation state
  const [exams, setExams] = useState<CourseExam[]>([
    { id: 'ex-1', schoolId: mySchool.id, courseId: 'crs-1', className: getSchoolClasses(mySchool)[0] || '3ème Humanités Sciences', term: 'P1', date: '2026-06-15', status: 'PLANIFIE' },
    { id: 'ex-2', schoolId: mySchool.id, courseId: 'crs-2', className: getSchoolClasses(mySchool)[0] || '3ème Humanités Sciences', term: 'P2', date: '2026-06-18', status: 'PLANIFIE' },
    { id: 'ex-3', schoolId: mySchool.id, courseId: 'crs-3', className: getSchoolClasses(mySchool)[0] || '3ème Humanités Sciences', term: 'EXAMEN', date: '2026-06-25', status: 'PLANIFIE' }
  ]);
  const [newExCourse, setNewExCourse] = useState('crs-1');
  const [newExTerm, setNewExTerm] = useState<'P1' | 'P2' | 'EXAMEN'>('P1');
  const [newExDate, setNewExDate] = useState('2026-06-20');
  const [newExClass, setNewExClass] = useState(() => {
    return getSchoolClasses(mySchool)[0] || '3ème Humanités Sciences';
  });
  const [showAddExam, setShowAddExam] = useState(false);

  // Filters
  const [selectedClassFilter, setSelectedClassFilter] = useState(() => {
    return getSchoolClasses(mySchool)[0] || '3ème Humanités Sciences';
  });

  // Scope computations
  const myStudents = students.filter(s => s.schoolId === mySchool.id);
  const myCourses = courses.filter(c => c.schoolId === mySchool.id);
  const classStudents = myStudents.filter(s => s.classLevel === selectedClassFilter);

  // Average calculations
  const classStudentAverages = classStudents.map(student => {
    const success = calculateStudentSuccess(student, courses, grades);
    return {
      student,
      success
    };
  });

  const totalClassSuccessesCount = classStudentAverages.filter(item => item.success.percentage >= 50).length;
  const classSuccessRatePercent = classStudentAverages.length > 0 
    ? Math.round((totalClassSuccessesCount / classStudentAverages.length) * 100)
    : 0;

  const schoolOverallAveragesSum = myStudents.map(student => calculateStudentSuccess(student, courses, grades).percentage);
  const schoolOverallAvg = schoolOverallAveragesSum.length > 0
    ? parseFloat((schoolOverallAveragesSum.reduce((acc, v) => acc + v, 0) / schoolOverallAveragesSum.length).toFixed(1))
    : 0;

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCName) return;
    const newCourse: Course = {
      id: 'crs-' + (courses.length + 1) + Math.floor(Math.random() * 10),
      name: newCName,
      coefficient: newCCoeff,
      classLevel: newCClass,
      schoolId: mySchool.id,
      periodMax: newCPeriodMax,
      examMax: newCExamMax
    };
    onUpdateCourses([newCourse, ...courses]);
    setNewCName('');
    setNewCPeriodMax(10);
    setNewCExamMax(20);
    setNewCCoeff(40);
    setShowAddCourse(false);
  };

  const handleDeleteCourse = (id: string) => {
    const courseObj = courses.find(c => c.id === id);
    const courseName = courseObj ? courseObj.name : 'Cours inconnu';

    const performDelete = () => {
      onUpdateCourses(courses.filter(c => c.id !== id));
      if (onLogDeletion) {
        onLogDeletion(
          id,
          'COURSE',
          courseName,
          courseObj ? `Classe: ${courseObj.classLevel}, Coeff: ${courseObj.coefficient}` : undefined,
          myUser?.fullName,
          userRole,
          courseObj
        );
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression de Cours",
        `Voulez-vous vraiment supprimer définitivement le cours "${courseName}" de la grille horaire ?`,
        courseName,
        "COURS",
        performDelete
      );
    } else if (confirm('Voulez-vous supprimer ce cours de la liste des cours ?')) {
      performDelete();
    }
  };

  const handleAssignCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignTeacherId || !selectedAssignCourseId) return;

    const teacherObj = schoolTeachers.find(t => t.id === selectedAssignTeacherId);
    const courseObj = myCourses.find(c => c.id === selectedAssignCourseId);

    if (!teacherObj || !courseObj) return;

    // 1. Update course list
    const updatedCourses = courses.map(c => {
      if (c.id === selectedAssignCourseId) {
        return {
          ...c,
          teacherId: teacherObj.id,
          teacherName: teacherObj.fullName
        };
      }
      return c;
    });
    onUpdateCourses(updatedCourses);

    // 2. Update teachers list
    const isTroncCommun = selectedAssignClass.includes('7ème') || 
                          selectedAssignClass.includes('8ème') || 
                          selectedAssignClass.includes('EB') || 
                          selectedAssignClass.includes('Primaire');
    const targetClassLevel = isTroncCommun 
      ? selectedAssignClass 
      : `${selectedAssignClass} ${selectedAssignOption}`;

    const updatedTeachers = teachers.map(t => {
      if (t.id === selectedAssignTeacherId) {
        const updatedTaught = t.taughtCourses.includes(courseObj.name) 
          ? t.taughtCourses 
          : [...t.taughtCourses, courseObj.name];
        const updatedClasses = t.assignedClasses.includes(targetClassLevel) 
          ? t.assignedClasses 
          : [...t.assignedClasses, targetClassLevel];
        return {
          ...t,
          taughtCourses: updatedTaught,
          assignedClasses: updatedClasses
        };
      }
      return t;
    });

    if (onUpdateTeachers) {
      onUpdateTeachers(updatedTeachers);
    }

    // 3. Add modification log
    onAddModificationLog?.({
      id: 'mod-' + Date.now(),
      targetId: selectedAssignCourseId,
      targetType: 'SCHOOL',
      targetName: courseObj.name,
      changedBy: 'Directeur des Études',
      userRole: 'DIRECTEUR_ETUDES',
      changedField: 'Attribution de cours',
      oldValue: courseObj.teacherName || 'Aucun enseignant',
      newValue: teacherObj.fullName,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleTimeString()
    });

    setAssignSuccessMessage(`Le cours ${courseObj.name} (${targetClassLevel}) a été attribué avec succès à ${teacherObj.fullName} !`);
    setTimeout(() => setAssignSuccessMessage(''), 5000);
    setShowAssignCourse(false);
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    const newExam: CourseExam = {
      id: 'ex-' + Date.now(),
      schoolId: mySchool.id,
      courseId: newExCourse,
      className: newExClass,
      term: newExTerm,
      date: newExDate,
      status: 'PLANIFIE'
    };
    setExams([newExam, ...exams]);
    setShowAddExam(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Moyenne Générale École</span>
          <p className="text-xl font-bold font-sans text-gray-950 mt-1">{schoolOverallAvg}%</p>
          <span className="text-[9px] text-emerald-600 block mt-1">Conforme aux standards provinciaux</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Taux de Réussite ({selectedClassFilter})</span>
          <p className="text-xl font-bold font-sans text-blue-600 mt-1">{classSuccessRatePercent}%</p>
          <span className="text-[9px] text-gray-400 block mt-1">{totalClassSuccessesCount} admis sur {classStudents.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Classes Structurées</span>
          <p className="text-xl font-bold font-sans text-gray-950 mt-1">4 humanités</p>
          <span className="text-[9px] text-gray-400 block mt-1">Sections Commerciale & Sciences</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Cours programmés</span>
          <p className="text-xl font-bold font-sans text-gray-950 mt-1">{myCourses.length} matières</p>
          <span className="text-[9px] text-gray-400 block mt-1">Coefficients gérés</span>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b gap-1 overflow-x-auto text-xs font-bold shrink-0">
        {[
          { id: 'classes', label: 'Classes & Classements', icon: Layers },
          { id: 'cours', label: 'Gestion des Cours', icon: BookOpen },
          { id: 'evaluation', label: 'Examens & Évaluations', icon: ClipboardList },
          { id: 'taux', label: 'Taux de Réussite Globale', icon: BarChart3 },
          { id: 'profil', label: 'Mon Profil d\'Agent', icon: User }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setStudiesTab(tab.id as any)}
              className={`flex items-center gap-1.5 py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
                studiesTab === tab.id
                  ? 'border-blue-650 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Classes and Rankings view */}
      {studiesTab === 'classes' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-bold text-gray-700">Filtrer par Classe d'étude :</span>
              <select
                className="bg-gray-100 border p-1 rounded-md text-xs font-bold"
                value={selectedClassFilter}
                onChange={(e) => setSelectedClassFilter(e.target.value)}
              >
                {mySchool.classes && mySchool.classes.length > 0 ? (
                  mySchool.classes.map((cls, idx) => (
                    <option key={idx} value={cls}>{cls}</option>
                  ))
                ) : (
                  <>
                    <option value="3ème Humanités Sciences">3ème Humanités Sciences</option>
                    <option value="3ème Humanités Littéraire">3ème Humanités Littéraire</option>
                    <option value="4ème Humanités Pédagogie">4ème Humanités Pédagogie</option>
                    <option value="4ème Humanités Commerciale">4ème Humanités Commerciale</option>
                  </>
                )}
              </select>
            </div>
            <span className="text-[10px] font-mono text-gray-400">Ordre de mérite de l'année scolaire 2026</span>
          </div>

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b">
                <tr>
                  <th className="p-3">Rang</th>
                  <th className="p-3">Num Matricule</th>
                  <th className="p-3">Nom complet de l'élève</th>
                  <th className="p-3">Sexe</th>
                  <th className="p-3 text-right">Points obtenus / Max</th>
                  <th className="p-3 text-right">Moyenne (%)</th>
                  <th className="p-3 text-right">Décision académique</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {classStudentAverages.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-400">Aucun élève inscrit ou noté dans cette classe.</td>
                  </tr>
                ) : (
                  // Sort descending by percentage
                  classStudentAverages
                    .sort((a, b) => b.success.percentage - a.success.percentage)
                    .map((item, idx) => {
                      const isPassing = item.success.percentage >= 50;
                      return (
                        <tr key={item.student.id} className="hover:bg-gray-50/50">
                          <td className="p-3 font-mono font-bold">
                            {idx + 1}<sup>er</sup>
                          </td>
                          <td className="p-3 font-mono text-blue-700 font-bold">{item.student.matricule}</td>
                          <td className="p-3 font-bold">{item.student.lastName} {item.student.firstName}</td>
                          <td className="p-3 font-mono text-center">{item.student.sex}</td>
                          <td className="p-3 text-right font-mono font-medium">{item.success.totalPoints} / {item.success.maxPoints}</td>
                          <td className="p-3 text-right font-mono font-black text-gray-900">{item.success.percentage}%</td>
                          <td className="p-3 text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isPassing ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                            }`}>
                              {isPassing ? 'Admis(e)' : 'Ajourné(e)'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Courses management tab */}
      {studiesTab === 'cours' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-2xl border gap-3">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase text-gray-500">Matières Scolaires & Coefficients</h3>
              <p className="text-[11px] text-gray-400 font-medium">Configurez les maximums de points cumulatifs par matière enseignée.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAssignCourse(!showAssignCourse);
                  setShowAddCourse(false);
                }}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg text-center transition cursor-pointer shadow-xs select-none ${
                  showAssignCourse 
                    ? 'bg-teal-700 text-white' 
                    : 'bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Attribution de cours
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddCourse(!showAddCourse);
                  setShowAssignCourse(false);
                }}
                className="flex items-center gap-1 bg-blue-650 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg text-center cursor-pointer transition shadow-xs select-none"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter une matière
              </button>
            </div>
          </div>

          {assignSuccessMessage && (
            <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs rounded-xl p-3 flex items-center gap-2 font-semibold">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>{assignSuccessMessage}</span>
            </div>
          )}

          {showAssignCourse && (
            <form onSubmit={handleAssignCourse} className="bg-teal-50/45 border border-teal-200/60 p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-4 border-b border-teal-200/40 pb-2">
                <h4 className="text-xs font-black text-teal-900 uppercase tracking-wide flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-teal-700" />
                  Attribution Directe de Cours aux Enseignants
                </h4>
                <p className="text-[11px] text-teal-700 font-medium">Assignez des matières à vos enseignants qualifiés de l'établissement.</p>
              </div>

              {/* 1. Select Teacher */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">1. Enseignant Titulaire *</label>
                <select
                  required
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-semibold text-gray-800 focus:outline-none focus:border-teal-500"
                  value={selectedAssignTeacherId}
                  onChange={(e) => {
                    setSelectedAssignTeacherId(e.target.value);
                  }}
                >
                  <option value="">-- Choisir un enseignant --</option>
                  {schoolTeachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.taughtCourses.join(', ') || 'Général'})
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Select Class */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">2. Classe cible *</label>
                <select
                  required
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold text-gray-800 focus:outline-none focus:border-teal-500"
                  value={selectedAssignClass}
                  onChange={(e) => {
                    setSelectedAssignClass(e.target.value);
                    setSelectedAssignCourseId(''); // Reset selected course on class change
                  }}
                >
                  <option value="">-- Choisir la classe --</option>
                  {schoolClassesList.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              {/* 3. Select Option */}
              {(() => {
                const isTroncCommun = selectedAssignClass.includes('7ème') || 
                                      selectedAssignClass.includes('8ème') || 
                                      selectedAssignClass.includes('EB') || 
                                      selectedAssignClass.includes('Primaire');
                return (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">3. Option d'étude *</label>
                    <select
                      required
                      disabled={isTroncCommun}
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold text-gray-800 focus:outline-none focus:border-teal-500 disabled:bg-gray-100 disabled:opacity-50"
                      value={isTroncCommun ? 'Tronc Commun' : selectedAssignOption}
                      onChange={(e) => {
                        setSelectedAssignOption(e.target.value);
                        setSelectedAssignCourseId(''); // Reset selected course on option change
                      }}
                    >
                      {isTroncCommun ? (
                        <option value="Tronc Commun">Tronc Commun (Sans Option)</option>
                      ) : (
                        <>
                          <option value="">-- Choisir l'option --</option>
                          {schoolOptionsList.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>
                );
              })()}

              {/* 4. Select Course */}
              {(() => {
                const isTroncCommun = selectedAssignClass.includes('7ème') || 
                                      selectedAssignClass.includes('8ème') || 
                                      selectedAssignClass.includes('EB') || 
                                      selectedAssignClass.includes('Primaire');
                const targetClassLevel = isTroncCommun 
                  ? selectedAssignClass 
                  : `${selectedAssignClass} ${selectedAssignOption}`;

                const availableCourses = myCourses.filter(c => c.classLevel === targetClassLevel);

                return (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">4. Matière / Cours *</label>
                    <select
                      required
                      disabled={!selectedAssignClass}
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold text-gray-800 focus:outline-none focus:border-teal-500 disabled:bg-gray-100 disabled:opacity-50"
                      value={selectedAssignCourseId}
                      onChange={(e) => setSelectedAssignCourseId(e.target.value)}
                    >
                      <option value="">-- Choisir le cours --</option>
                      {availableCourses.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.coefficient} pts) {c.teacherName ? `[Par: ${c.teacherName}]` : '[Libre]'}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })()}

              {(() => {
                const isTroncCommun = selectedAssignClass.includes('7ème') || 
                                      selectedAssignClass.includes('8ème') || 
                                      selectedAssignClass.includes('EB') || 
                                      selectedAssignClass.includes('Primaire');
                const targetClassLevel = isTroncCommun 
                  ? selectedAssignClass 
                  : `${selectedAssignClass} ${selectedAssignOption}`;
                const availableCourses = myCourses.filter(c => c.classLevel === targetClassLevel);

                if (selectedAssignClass && availableCourses.length === 0) {
                  return (
                    <div className="sm:col-span-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] font-bold text-amber-700 font-sans">
                      ⚠️ Aucun cours n'est configuré pour la classe : <strong>{targetClassLevel}</strong>. Veuillez d'abord ajouter une matière sous l'onglet "Ajouter une matière".
                    </div>
                  );
                }
                return null;
              })()}

              <div className="sm:col-span-4 flex justify-end gap-2 text-xs pt-2 border-t border-teal-200/40">
                <button
                  type="button"
                  onClick={() => setShowAssignCourse(false)}
                  className="px-3 py-1.5 bg-white border hover:bg-gray-100 font-bold rounded-lg cursor-pointer text-gray-700 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={!selectedAssignTeacherId || !selectedAssignCourseId}
                  className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold rounded-lg cursor-pointer transition shadow-xs"
                >
                  Valider l'Attribution du Cours
                </button>
              </div>
            </form>
          )}

          {showAddCourse && (
            <form onSubmit={handleAddCourseSubmit} className="bg-gray-50 border border-gray-200 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-5 border-b border-gray-200/60 pb-2 mb-1">
                <h4 className="text-xs font-black text-gray-700 uppercase tracking-wide flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-blue-650" />
                  Création de Matière avec Grilles de Pondérations
                </h4>
                <p className="text-[11px] text-gray-400 font-medium">Définissez les cotes maximales de la période et de l'examen pour le calcul automatique des totaux.</p>
              </div>

              {/* 1. Course Title */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Intitulé du Cours *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mathématiques, Français"
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-semibold text-gray-800"
                  value={newCName}
                  onChange={(e) => setNewCName(e.target.value)}
                />
              </div>

              {/* 2. Target Class */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono font-bold text-gray-555 uppercase">Classe concernée *</label>
                <select
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold text-gray-800"
                  value={newCClass}
                  onChange={(e) => setNewCClass(e.target.value)}
                >
                  {schoolClassesList.map((cls, idx) => (
                    <option key={idx} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              {/* 3. Periodic Max */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-555 uppercase">Max Période *</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={100}
                  placeholder="Ex: 10"
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold text-gray-800"
                  value={newCPeriodMax}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setNewCPeriodMax(val);
                    setNewCCoeff((val * 2) + newCExamMax);
                  }}
                />
              </div>

              {/* 4. Exam Max */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-555 uppercase">Max Examen *</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={200}
                  placeholder="Ex: 20"
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold text-gray-800"
                  value={newCExamMax}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setNewCExamMax(val);
                    setNewCCoeff((newCPeriodMax * 2) + val);
                  }}
                />
              </div>

              {/* 5. Total Coefficient */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono font-bold text-gray-555 uppercase">Maximum Total (Coefficient) *</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    required
                    min={1}
                    max={400}
                    className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-black text-blue-700"
                    value={newCCoeff}
                    onChange={(e) => setNewCCoeff(parseInt(e.target.value) || 0)}
                  />
                  <div className="text-[9px] text-gray-400 self-center font-semibold leading-tight">
                    (Standard : 2 × Période + Examen)
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 flex justify-end gap-2 text-xs pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowAddCourse(false)}
                  className="px-3 py-1.5 bg-white border hover:bg-gray-100 font-bold rounded-lg cursor-pointer text-gray-700 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-650 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer transition shadow-xs"
                >
                  Enregistrer la Matière
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b font-mono font-bold text-[10px] text-gray-500 uppercase tracking-widest">
                <tr>
                  <th className="p-3">Intitulé de la matière</th>
                  <th className="p-3">Classe Level</th>
                  <th className="p-3 text-right">Max Période</th>
                  <th className="p-3 text-right">Max Examen</th>
                  <th className="p-3 text-right">Coefficient (Total Max)</th>
                  <th className="p-3 text-center">Enseignant Titulaire</th>
                  <th className="p-3 text-right">Opérations</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {myCourses.map(course => (
                  <tr key={course.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-semibold text-gray-900">{course.name}</td>
                    <td className="p-3 font-mono font-bold text-blue-650">{course.classLevel}</td>
                    <td className="p-3 text-right font-mono font-semibold text-gray-500">
                      {course.periodMax !== undefined ? `${course.periodMax} pts` : '—'}
                    </td>
                    <td className="p-3 text-right font-mono font-semibold text-gray-500">
                      {course.examMax !== undefined ? `${course.examMax} pts` : '—'}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-gray-900 bg-blue-50/30">{course.coefficient} pts</td>
                    <td className="p-3 text-center">
                      {course.teacherName ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-lg px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-emerald-600" />
                          {course.teacherName}
                        </span>
                      ) : (
                        <span className="bg-slate-50 text-gray-400 border border-slate-100 rounded-lg px-2.5 py-1 text-[11px] font-mono italic inline-flex items-center gap-1">
                          Aucun titulaire
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-1 text-red-600 hover:text-red-800 font-bold hover:underline cursor-pointer"
                        title="Retirer la matière"
                      >
                        <Trash2 className="w-4 h-4 ml-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Evaluations/Exams creation page */}
      {studiesTab === 'evaluation' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border flex justify-between items-center">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase text-gray-500">Horaires des Examens & Évaluations</h3>
              <p className="text-[11px] text-gray-400">Planifiez et publiez les dates d'examens d'écoles.</p>
            </div>
            <button
              onClick={() => setShowAddExam(!showAddExam)}
              className="px-3 py-1.5 bg-blue-600 font-bold hover:bg-blue-700 text-white text-xs rounded-lg"
            >
              Organiser un examen
            </button>
          </div>

          {showAddExam && (
            <form onSubmit={handleCreateExam} className="bg-gray-50 border p-4 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Matière *</label>
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-semibold"
                  value={newExCourse}
                  onChange={(e) => setNewExCourse(e.target.value)}
                >
                  {myCourses.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.classLevel})</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Session *</label>
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-semibold"
                  value={newExTerm}
                  onChange={(e) => setNewExTerm(e.target.value as any)}
                >
                  <option value="P1">Première Période (P1)</option>
                  <option value="P2">Deuxième Période (P2)</option>
                  <option value="EXAMEN">Examen de Session (Semestriel)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Date retenue *</label>
                <input
                  type="date"
                  required
                  className="w-full bg-white border p-2 text-xs rounded-lg"
                  value={newExDate}
                  onChange={(e) => setNewExDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Classe *</label>
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={newExClass}
                  onChange={(e) => setNewExClass(e.target.value)}
                >
                  {schoolClassesList.map((cls, idx) => (
                    <option key={idx} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4 flex justify-end gap-2 text-xs">
                <button type="button" onClick={() => setShowAddExam(false)} className="px-2 py-1 bg-white border rounded">Annuler</button>
                <button type="submit" className="px-4 py-1 bg-blue-600 text-white font-bold rounded">Planifier</button>
              </div>
            </form>
          )}

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                <tr>
                  <th className="p-3">Session d'Évaluation</th>
                  <th className="p-3">Cours concerné</th>
                  <th className="p-3">Classe Level</th>
                  <th className="p-3">Date programmée</th>
                  <th className="p-3 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {exams.map(ex => {
                  const course = myCourses.find(c => c.id === ex.courseId);
                  return (
                    <tr key={ex.id}>
                      <td className="p-3 font-mono font-bold text-purple-700">{ex.term}</td>
                      <td className="p-3 font-medium text-gray-800">{course?.name || 'Matière générale'}</td>
                      <td className="p-3 font-mono font-bold">{ex.className}</td>
                      <td className="p-3 text-gray-650">{ex.date}</td>
                      <td className="p-3 text-right">
                        <span className="bg-amber-50 text-amber-700 font-bold text-[10px] px-2 py-0.5 rounded border border-amber-100 uppercase font-mono">
                          PLANIFIÉ
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Taux de Reussite overall analytical panel */}
      {studiesTab === 'taux' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600 animate-pulse" />
              Taux Globaux de Promotion Scolaire
            </h3>
            <p className="text-xs text-gray-500">Statistiques analytiques calculatrices de la scolarité en cours.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-emerald-800 uppercase font-bold">Élèves Admis (&gt;= 50%)</p>
                <p className="text-2xl font-sans font-black text-emerald-950 mt-1">
                  {myStudents.filter(s => calculateStudentSuccess(s, courses, grades).percentage >= 50).length}
                </p>
                <span className="text-[9px] text-emerald-600 font-mono">En scolarité active</span>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-600/30" />
            </div>

            <div className="bg-red-50/50 p-4 rounded-xl border border-red-150 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-red-800 uppercase font-bold">Élèves Ajournés (&lt; 50%)</p>
                <p className="text-2xl font-sans font-black text-red-950 mt-1">
                  {myStudents.filter(s => calculateStudentSuccess(s, courses, grades).percentage < 55).length}
                </p>
                <span className="text-[9px] text-red-500 font-mono">Nécessite rattrapage direct</span>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500/20" />
            </div>

            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-150 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-blue-800 uppercase font-bold text-right sm:text-left">Success Rate Moyen Établissement</p>
                <p className="text-2xl font-sans font-black text-blue-950 mt-1">
                  {Math.round((myStudents.filter(s => calculateStudentSuccess(s, courses, grades).percentage >= 50).length / (myStudents.length || 1)) * 100)}%
                </p>
                <span className="text-[9px] text-blue-600 font-mono">Par rapport au Maniema</span>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600/30" />
            </div>
          </div>
        </div>
      )}

      {studiesTab === 'profil' && (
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
