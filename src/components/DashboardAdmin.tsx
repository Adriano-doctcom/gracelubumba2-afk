import React, { useState } from 'react';
import { 
  School, Student, Teacher, Course, Grade, 
  Personnel, FinancialTransaction, OnlineRegistration, UserRole, LoginLog, SchoolObjective,
  DisciplinaryRecord, Inspector, ModificationLog, getSchoolClasses
} from '../types';
import { 
  Building, Users, GraduationCap, Download, Plus, Trash2, Ban, CheckCircle, 
  Search, ShieldAlert, Check, RefreshCw, Layers, ToggleLeft, ToggleRight, 
  Phone, Mail, DollarSign, Filter, FileText, TrendingUp, ShieldCheck, Printer, Sparkles, FileSpreadsheet,
  Shield, Clock, Lock, Target, Award, Star, UserCheck, Upload, Paperclip, Sliders, X
} from 'lucide-react';


interface DashboardAdminProps {
  schools: School[];
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  grades: Grade[];
  resultsPublished: boolean;
  onUpdateSchools: (schools: School[]) => void;
  onUpdateResultsPublished: (published: boolean) => void;
  onUpdateTeachers: (teachers: Teacher[]) => void;
  
  // Advanced variables passed from central state
  personnel: Personnel[];
  onUpdatePersonnel: (pers: Personnel[]) => void;
  transactions: FinancialTransaction[];
  onUpdateTransactions: (txs: FinancialTransaction[]) => void;
  registrations: OnlineRegistration[];
  onUpdateRegistrations: (regs: OnlineRegistration[]) => void;
  loginLogs: LoginLog[];
  onClearLoginLogs?: () => void;
  objectives: SchoolObjective[];
  onUpdateObjectives?: (objs: SchoolObjective[]) => void;
  disciplineRecords: DisciplinaryRecord[];
  
  inspectors?: Inspector[];
  onUpdateInspectors?: (insList: Inspector[]) => void;
  currentPersonnelId?: string;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
  onLogDeletion?: (targetId: string, targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE', targetName: string, oldValue?: string, changedBy?: string, userRole?: string, deletedObject?: any) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
}

export default function DashboardAdmin({
  schools,
  students,
  teachers,
  courses,
  grades,
  resultsPublished,
  onUpdateSchools,
  onUpdateResultsPublished,
  onUpdateTeachers,
  personnel,
  onUpdatePersonnel,
  transactions,
  onUpdateTransactions,
  registrations,
  onUpdateRegistrations,
  loginLogs,
  onClearLoginLogs,
  objectives,
  onUpdateObjectives,
  disciplineRecords,
  inspectors = [],
  onUpdateInspectors,
  currentPersonnelId = 'admin-main',
  modificationLogs = [],
  onAddModificationLog,
  onLogDeletion,
  requestConfirm
}: DashboardAdminProps) {
  const myUser = personnel.find(p => p.id === currentPersonnelId);
  const userRole = myUser?.role || 'ADMIN';

  // Navigation Section inside Admin
  const [adminSection, setAdminSection] = useState<'analytics' | 'ecoles' | 'users' | 'finances' | 'palmares_global' | 'inscriptions' | 'security' | 'performance' | 'profil'>('analytics');

  // CSV Export utility
  const exportToCSV = (filename: string, headers: string[], rows: string[][]) => {
    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(cell => `"${(String(cell) || '').replace(/"/g, '""')}"`).join(';'))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSchools = () => {
    const headers = ["ID", "Etablissement", "Sigle", "Adresse", "Telephone", "Email", "Directeurs Prefets", "Options scolaires"];
    const rows = schools.map(s => [
      s.id,
      s.name,
      s.abbreviation,
      s.address,
      s.phone,
      s.email,
      s.directorName,
      Array.isArray(s.options) ? s.options.join(', ') : (s.options || '')
    ]);
    exportToCSV("gema_repertoire_ecoles.csv", headers, rows);
  };

  const handleExportStudents = () => {
    const headers = [
      "Numero Matricule", "Nom", "Postnom", "Prenom", "Sexe", 
      "Date de naissance", "Lieu de naissance", "Classe d'Inscriptions", 
      "Etablissement de rattachement", "Parent de contact", "Telephone Parent", "Email Parent"
    ];
    const rows = students.map(s => {
      const sch = schools.find(it => it.id === s.schoolId);
      return [
        s.matricule,
        s.lastName,
        s.postName || '',
        s.firstName,
        s.sex,
        s.birthDate,
        s.birthPlace || 'Maniema',
        s.classLevel,
        sch ? `${sch.name} (${sch.abbreviation})` : 'C.S. Jules Ferry',
        s.parentName || '',
        s.parentPhone || '',
        s.parentEmail || ''
      ];
    });
    exportToCSV("gema_registre_global_eleves.csv", headers, rows);
  };

  const handleExportResults = () => {
    const selectedSchool = schools.find(s => s.id === palSchoolFilter);
    const classStds = students.filter(s => s.schoolId === palSchoolFilter && s.classLevel === palClassFilter);
    
    const headers = ["Rang Provincial", "ID Matricule", "Eleve Postulant", "Sexe", "Moyenne Annuelle (%)", "Etablissement", "Classe Level", "Mention EPST"];
    const rows = classStds.map((std, idx) => {
      const studentCourses = courses.filter(c => c.classLevel === std.classLevel && c.schoolId === std.schoolId);
      let totalPoints = 0;
      let maxPoints = 0;
      studentCourses.forEach(course => {
        maxPoints += course.coefficient;
        const grade = grades.find(g => g.studentId === std.id && g.courseId === course.id);
        if (grade) totalPoints += grade.marksObtained;
      });
      const percentage = maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 60 + (idx * 4.5);
      const isPassing = percentage >= 50;
      const mention = percentage >= 80 ? "EXCELLENT" : percentage >= 70 ? "TRES BIEN" : percentage >= 60 ? "BIEN" : isPassing ? "SATISFAISANT" : "REPREPARATION";
      
      return [
        (idx + 1).toString(),
        std.matricule,
        `${std.lastName} ${std.firstName}`,
        std.sex,
        percentage.toFixed(1) + "%",
        selectedSchool?.name || 'Maniema School',
        std.classLevel,
        mention
      ];
    });

    exportToCSV(`gema_palmares_${selectedSchool?.abbreviation || 'school'}_${palClassFilter.replace(/\s+/g, '_')}.csv`, headers, rows);
  };

  // School management
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
  const [showAddSchool, setShowAddSchool] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolAbbr, setNewSchoolAbbr] = useState('');
  const [newSchoolAddress, setNewSchoolAddress] = useState('');
  const [newSchoolPhone, setNewSchoolPhone] = useState('');
  const [newSchoolEmail, setNewSchoolEmail] = useState('');
  const [newSchoolDirector, setNewSchoolDirector] = useState('');
  const [newSchoolOptions, setNewSchoolOptions] = useState('Sciences, Pédagogie Générale');
  const [newSchoolGestion, setNewSchoolGestion] = useState<'Officielle' | 'Privée' | 'Conventionnée'>('Officielle');
  const [newSchoolCategory, setNewSchoolCategory] = useState<'Primaire' | 'Secondaire' | 'Mixte'>('Secondaire');
  const [newSchoolClassCount, setNewSchoolClassCount] = useState<number>(12);
  const [selectedOptions, setSelectedOptions] = useState<string[]>(['Sciences', 'Pédagogie Générale']);
  
  // New school photo and detailed director profile states
  const [newSchoolLogo, setNewSchoolLogo] = useState('');
  const [newDirPhoto, setNewDirPhoto] = useState('');
  const [newDirSex, setNewDirSex] = useState<'Homme' | 'Femme'>('Homme');
  const [newDirBirthPlace, setNewDirBirthPlace] = useState('');
  const [newDirBirthDate, setNewDirBirthDate] = useState('');
  const [newDirStudyLevel, setNewDirStudyLevel] = useState('Licence');
  const [newDirDomain, setNewDirDomain] = useState('');
  const [newDirCivilState, setNewDirCivilState] = useState<'Célibataire' | 'Marié(e)' | 'Divorcé(e)' | 'Veuf/Veuve'>('Marié(e)');
  const [newDirChildren, setNewDirChildren] = useState<number>(0);
  const [newDirEngagementDate, setNewDirEngagementDate] = useState('');
  const [newDirAnciennete, setNewDirAnciennete] = useState<number>(0);
  const [newDirAddress, setNewDirAddress] = useState('');
  const [newDirPhone, setNewDirPhone] = useState('');
  const [newDirDossier, setNewDirDossier] = useState('');
  const [newDirUniversity, setNewDirUniversity] = useState('');
  const [newDirDiplomaYear, setNewDirDiplomaYear] = useState('');
  const [newSchoolYear, setNewSchoolYear] = useState('2025-2026');
  const [newSchoolCommune, setNewSchoolCommune] = useState('Kasuku');

  // User management
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('TOUS');
  const [userSchoolFilter, setUserSchoolFilter] = useState<string>('TOUS');

  // Financial Filter Metrics
  const [finSchoolFilter, setFinSchoolFilter] = useState<string>('TOUS');
  const [finReportType, setFinReportType] = useState<'JOUR' | 'SEMAINE' | 'MOIS' | 'TRIMESTRE' | 'AN'>('MOIS');

  // Palmares global viewer
  const [palSchoolFilter, setPalSchoolFilter] = useState<string>('scl-3');
  const [palClassLevelFilter, setPalClassLevelFilter] = useState<string>('3ème Humanités');
  const [palOptionFilter, setPalOptionFilter] = useState<string>('Sciences');

  const [backupSuccess, setBackupSuccess] = useState(false);

  // File Upload base64 Conversion Helper
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Connection history filters
  const [logStatusFilter, setLogStatusFilter] = useState<'TOUS' | 'REUSSI' | 'ECHOUE'>('TOUS');
  const [logRoleFilter, setLogRoleFilter] = useState<string>('TOUS');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');

  // Performance brand-new state hooks
  const [perfSchoolFilter, setPerfSchoolFilter] = useState<string>('TOUS');
  const [perfFormOpen, setPerfFormOpen] = useState<boolean>(false);
  const [editingObjective, setEditingObjective] = useState<SchoolObjective | null>(null);

  // Manage school classes and options states
  const [managingSchoolId, setManagingSchoolId] = useState<string | null>(null);
  const [managingSchoolClasses, setManagingSchoolClasses] = useState<string[]>([]);
  const [managingSchoolOptions, setManagingSchoolOptions] = useState<string[]>([]);
  const [newCustomClass, setNewCustomClass] = useState<string>('');
  const [newCustomOption, setNewCustomOption] = useState<string>('');

  const showPalOptions = !(palClassLevelFilter.includes('7ème') || palClassLevelFilter.includes('8ème') || palClassLevelFilter.includes('EB') || palClassLevelFilter.includes('Primaire'));
  const palClassFilter = showPalOptions
    ? `${palClassLevelFilter} ${palOptionFilter}`
    : palClassLevelFilter;

  const [formSchoolId, setFormSchoolId] = useState<string>('');
  const [formYear, setFormYear] = useState<string>('2025-2026');
  const [formTargetSuccessRate, setFormTargetSuccessRate] = useState<number>(75);
  const [formTargetMinEnrollment, setFormTargetMinEnrollment] = useState<number>(25);
  const [formTargetMinRevenue, setFormTargetMinRevenue] = useState<number>(1000);
  const [formTargetMaxAbsences, setFormTargetMaxAbsences] = useState<number>(5);
  const [formNotes, setFormNotes] = useState<string>('');

  // Submit performance objective form
  const handleSaveObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSchoolId) {
      alert("Veuillez sélectionner un établissement scolaire.");
      return;
    }

    const currentSchoolObj = objectives || [];
    let updated: SchoolObjective[];

    if (editingObjective) {
      // Modify existing
      updated = currentSchoolObj.map(obj => {
        if (obj.id === editingObjective.id) {
          return {
            ...obj,
            schoolId: formSchoolId,
            year: formYear,
            targetSuccessRate: formTargetSuccessRate,
            targetMinEnrollment: formTargetMinEnrollment,
            targetMinRevenue: formTargetMinRevenue,
            targetMaxAbsences: formTargetMaxAbsences,
            notes: formNotes
          };
        }
        return obj;
      });
    } else {
      // Create new
      const newObjective: SchoolObjective = {
        id: 'obj-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        schoolId: formSchoolId,
        year: formYear,
        targetSuccessRate: formTargetSuccessRate,
        targetMinEnrollment: formTargetMinEnrollment,
        targetMinRevenue: formTargetMinRevenue,
        targetMaxAbsences: formTargetMaxAbsences,
        notes: formNotes,
        status: 'EN_COURS'
      };
      updated = [newObjective, ...currentSchoolObj];
    }

    if (onUpdateObjectives) {
      onUpdateObjectives(updated);
    }

    // Reset fields
    setPerfFormOpen(false);
    setEditingObjective(null);
    setFormSchoolId('');
    setFormNotes('');
  };

  const handleEditObjectiveClick = (obj: SchoolObjective) => {
    setEditingObjective(obj);
    setFormSchoolId(obj.schoolId);
    setFormYear(obj.year);
    setFormTargetSuccessRate(obj.targetSuccessRate);
    setFormTargetMinEnrollment(obj.targetMinEnrollment);
    setFormTargetMinRevenue(obj.targetMinRevenue);
    setFormTargetMaxAbsences(obj.targetMaxAbsences);
    setFormNotes(obj.notes || '');
    setPerfFormOpen(true);
  };

  const handleDeleteObjective = (objId: string) => {
    const currentSchoolObj = objectives || [];
    const obj = currentSchoolObj.find(o => o.id === objId);
    const schoolName = schools.find(s => s.id === obj?.schoolId)?.name || 'Établissement';
    const desc = obj ? `Objectif ${obj.year} (${schoolName})` : 'Objectif de performance';

    const performDelete = () => {
      const updated = currentSchoolObj.filter(o => o.id !== objId);
      if (onUpdateObjectives) {
        onUpdateObjectives(updated);
      }
      if (onLogDeletion) {
        onLogDeletion(objId, 'OBJECTIVE', desc, obj ? `Taux visé: ${obj.targetSuccessRate}%, Effectif: ${obj.targetMinEnrollment}` : undefined, myUser?.fullName, userRole, obj);
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression d'Objectif de Performance",
        "Voulez-vous vraiment supprimer cet objectif de performance scolaire ?",
        desc,
        "OBJECTIF",
        performDelete
      );
    } else if (confirm("Êtes-vous sûr de vouloir supprimer cet objectif de performance scolaire ?")) {
      performDelete();
    }
  };

  const handleToggleStatusObjective = (objId: string, currentStatus: 'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT') => {
    const nextStatus: 'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' = 
      currentStatus === 'EN_COURS' ? 'ATTEINT' : currentStatus === 'ATTEINT' ? 'NON_ATTEINT' : 'EN_COURS';
    const currentSchoolObj = objectives || [];
    const updated = currentSchoolObj.map(o => {
      if (o.id === objId) {
        return { ...o, status: nextStatus };
      }
      return o;
    });
    if (onUpdateObjectives) {
      onUpdateObjectives(updated);
    }
  };

  // Filtered Schools
  const filteredSchools = schools.filter(s => 
    s.name.toLowerCase().includes(schoolSearchQuery.toLowerCase()) || 
    s.abbreviation.toLowerCase().includes(schoolSearchQuery.toLowerCase())
  );

  // Filtered Connection Logs
  const filteredLogs = (loginLogs || []).filter(log => {
    const matchesSearch = 
      (log.username || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
      (log.ipAddress || '').includes(logSearchQuery) ||
      (log.role || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
      (log.details || '').toLowerCase().includes(logSearchQuery.toLowerCase());
      
    const matchesStatus = logStatusFilter === 'TOUS' ? true : log.status === logStatusFilter;
    const matchesRole = logRoleFilter === 'TOUS' ? true : log.role === logRoleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  // Statistics Computations
  const totalSchools = schools.length;
  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  const blockedSchools = schools.filter(s => s.isBlocked).length;

  const handleAddSchoolSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName || !newSchoolAbbr) return;

    let opArray: string[] = [];
    if (newSchoolCategory === 'Primaire') {
      opArray = ['Enseignement Général'];
    } else {
      opArray = selectedOptions.length > 0 ? selectedOptions : ['Sciences', 'Pédagogie Générale'];
    }
    const sId = 'scl-' + (schools.length + 1) + Math.floor(Math.random() * 100);

    const generatedMatricule = `${newSchoolAbbr.toUpperCase()}-DIR-01`;
    const generatedPassword = `password123`;

    const newScl: School = {
      id: sId,
      name: newSchoolName,
      abbreviation: newSchoolAbbr.toUpperCase(),
      address: newSchoolAddress ? `${newSchoolAddress} (${newSchoolCommune})` : `Commune/Territoire de ${newSchoolCommune}, Maniema`,
      phone: newSchoolPhone || '+243 812 000 000',
      email: newSchoolEmail || 'contact@gema.org',
      options: opArray,
      directorName: newSchoolDirector || 'Nouveau Directeur',
      directorMatricule: generatedMatricule,
      directorPassword: generatedPassword,
      isBlocked: false,
      createdAt: new Date().toISOString().split('T')[0],
      logoUrl: newSchoolLogo || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=120',
      gestion: newSchoolGestion,
      category: newSchoolCategory,
      classCount: Number(newSchoolClassCount) || 12,
      schoolYear: newSchoolYear,
      commune: newSchoolCommune
    };

    onUpdateSchools([newScl, ...schools]);

    // Auto create the initial director personnel record for login
    const newDirPersonnel: Personnel = {
      id: 'pers-' + Date.now(),
      matricule: generatedMatricule,
      password: generatedPassword,
      fullName: newSchoolDirector || 'Nouveau Directeur',
      sex: newDirSex,
      role: 'DIRECTEUR',
      phone: newDirPhone || newSchoolPhone || '+243 812 000 000',
      email: newSchoolEmail || 'director@gema.org',
      birthDate: newDirBirthDate || '1980-01-01',
      birthPlace: newDirBirthPlace || 'Kindu',
      address: newDirAddress || newSchoolAddress || 'Kindu',
      studyLevel: newDirStudyLevel || 'Licence',
      domain: newDirDomain || 'Gestion Scolaire',
      university: newDirUniversity || 'N/A',
      diplomaYear: newDirDiplomaYear || 'N/A',
      hireDate: newDirEngagementDate || new Date().toISOString().split('T')[0],
      seniorityYears: Number(newDirAnciennete) || 0,
      diplomaDate: '2005-01-01',
      civilState: newDirCivilState,
      childrenCount: Number(newDirChildren) || 0,
      documentUrl: newDirDossier || '',
      photoUrl: newDirPhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
      schoolId: sId,
      isBlocked: false
    };
    onUpdatePersonnel([newDirPersonnel, ...personnel]);

    // Log the modification log!
    onAddModificationLog?.({
      id: 'mod-' + Date.now(),
      targetId: sId,
      targetType: 'SCHOOL',
      targetName: newSchoolName,
      changedBy: 'Administrateur Provincial',
      userRole: 'ADMIN_PRINCIPAL',
      changedField: 'Création d\'Établissement',
      oldValue: '',
      newValue: `Sigle: ${newSchoolAbbr.toUpperCase()}, Gestion: ${newSchoolGestion}, Commune: ${newSchoolCommune}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleTimeString()
    });

    alert(`École créée avec succès !\nIdentifiants d'accès du Préfet :\n👉 Matricule: ${generatedMatricule}\n👉 Mot de passe: ${generatedPassword}`);
    
    // Reset form
    setNewSchoolName('');
    setNewSchoolAbbr('');
    setNewSchoolAddress('');
    setNewSchoolPhone('');
    setNewSchoolEmail('');
    setNewSchoolDirector('');
    setNewSchoolOptions('Sciences, Pédagogie Générale');
    setNewSchoolGestion('Officielle');
    setNewSchoolCategory('Secondaire');
    setNewSchoolClassCount(12);
    setSelectedOptions(['Sciences', 'Pédagogie Générale']);
    
    setNewSchoolLogo('');
    setNewDirPhoto('');
    setNewDirSex('Homme');
    setNewDirBirthPlace('');
    setNewDirBirthDate('');
    setNewDirStudyLevel('Licence');
    setNewDirDomain('');
    setNewDirCivilState('Marié(e)');
    setNewDirChildren(0);
    setNewDirEngagementDate('');
    setNewDirAnciennete(0);
    setNewDirAddress('');
    setNewDirPhone('');
    setNewDirDossier('');
    setNewDirUniversity('');
    setNewDirDiplomaYear('');
    setNewSchoolYear('2025-2026');
    
    setShowAddSchool(false);
  };

  const handleDeleteSchool = (id: string) => {
    const school = schools.find(s => s.id === id);
    const name = school ? school.name : 'Établissement inconnu';

    const performDelete = () => {
      onUpdateSchools(schools.filter(s => s.id !== id));
      if (onLogDeletion) {
        onLogDeletion(id, 'SCHOOL', name, school ? `Sigle: ${school.abbreviation}, Gestion: ${school.gestion}` : undefined, myUser?.fullName, userRole, school);
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression d'Établissement Scolaire",
        "Êtes-vous sûr de vouloir supprimer définitivement cet établissement scolaire de la province ?",
        name,
        "ÉCOLE",
        performDelete
      );
    } else if (confirm(`Êtes-vous sûr de vouloir supprimer définitivement l'établissement scolaire : ${name} ?`)) {
      performDelete();
    }
  };

  const handleToggleBlockSchool = (id: string) => {
    onUpdateSchools(
      schools.map(s => s.id === id ? { ...s, isBlocked: !s.isBlocked } : s)
    );
  };

  const handleManageSchoolClassesOptions = (school: School) => {
    setManagingSchoolId(school.id);
    const defaultClasses = ['7ème EB', '8ème EB', '1ère Humanités', '2ème Humanités', '3ème Humanités', '4ème Humanités'];
    setManagingSchoolClasses(school.classes || defaultClasses);
    setManagingSchoolOptions(school.options || ['Sciences', 'Pédagogie Générale', 'Commerciale et Gestion', 'Littéraire']);
    setNewCustomClass('');
    setNewCustomOption('');
  };

  const handleSaveClassesOptions = () => {
    if (!managingSchoolId) return;
    onUpdateSchools(
      schools.map(s => s.id === managingSchoolId ? { 
        ...s, 
        classes: managingSchoolClasses, 
        options: managingSchoolOptions 
      } : s)
    );

    const schoolName = schools.find(s => s.id === managingSchoolId)?.name || '';
    onAddModificationLog?.({
      id: 'mod-' + Date.now(),
      targetId: managingSchoolId,
      targetType: 'SCHOOL',
      targetName: schoolName,
      changedBy: 'Administrateur Provincial',
      userRole: 'ADMIN_PRINCIPAL',
      changedField: 'Mise à jour Classes & Options',
      oldValue: '',
      newValue: `Classes: ${managingSchoolClasses.join(', ')}, Options: ${managingSchoolOptions.join(', ')}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleTimeString()
    });

    setManagingSchoolId(null);
  };

  const handleToggleBlockUser = (pId: string) => {
    onUpdatePersonnel(
      personnel.map(p => p.id === pId ? { ...p, isBlocked: !p.isBlocked } : p)
    );
  };

  // User details aggregation
  const allUsersList = [
    ...personnel.map(p => ({
      id: p.id,
      matricule: p.matricule,
      fullName: p.fullName,
      role: p.role,
      schoolId: p.schoolId,
      phone: p.phone,
      isBlocked: p.isBlocked,
      type: 'STAFF' as const
    })),
    ...students.map(s => ({
      id: s.id,
      matricule: s.matricule,
      fullName: `${s.lastName} ${s.firstName}`,
      role: 'Élève / Parent' as any,
      schoolId: s.schoolId,
      phone: s.parentPhone || 'Sans tél',
      isBlocked: false,
      type: 'STUDENT' as const
    }))
  ];

  // Dynamic system-wide filters for users
  const filteredUsers = allUsersList.filter(user => {
    const matchesSearch = user.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
                          user.matricule.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'TOUS' || user.role === userRoleFilter;
    const matchesSchool = userSchoolFilter === 'TOUS' || user.schoolId === userSchoolFilter;
    return matchesSearch && matchesRole && matchesSchool;
  });

  // Dynamic system-wide filters for finances
  const isAllowedAdminFeeType = (feeType: string): boolean => {
    const f = (feeType || '').toLowerCase();
    return f.includes('bulletin') || 
           f.includes('minerval') || f.includes('scolar') || 
           f.includes('solidar') || 
           f.includes('tenafp') || f.includes('tenafep') || 
           f.includes('tenasosp') || 
           f.includes('dissertation') || 
           f.includes('examen') || f.includes('etat') || f.includes('état');
  };

  // Let's filter transactions based on parameters
  const filteredTransactions = transactions.filter(t => {
    const matchesSchool = finSchoolFilter === 'TOUS' || t.schoolId === finSchoolFilter;
    // Simple mock filter for dates: today is '2026-06-12'
    if (finReportType === 'JOUR') {
      return matchesSchool && t.date === '2026-06-12';
    } else if (finReportType === 'SEMAINE') {
      // Mock week of June
      return matchesSchool && t.date.startsWith('2026-06');
    } else if (finReportType === 'MOIS') {
      return matchesSchool && t.date.startsWith('2026-06');
    }
    return matchesSchool;
  });

  const totalRecettesFiltered = filteredTransactions
    .filter(t => t.type === 'RECETTE' && isAllowedAdminFeeType(t.feeType))
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpensesFiltered = filteredTransactions
    .filter(t => t.type === 'DEPENSE')
    .reduce((acc, t) => acc + t.amount, 0);

  const handleBackupDatabase = () => {
    const dataObj = {
      schools,
      students,
      teachers,
      courses,
      grades,
      personnel,
      transactions,
      registrations,
      resultsPublished,
      backupDate: new Date().toISOString(),
      governementAuthority: "Inspection Provinciale de l'EPST, Maniema"
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `GEMA_Database_EPST_Maniema_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setBackupSuccess(true);
    setTimeout(() => setBackupSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Admin Title Board - Elevated Maniema Official Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl gap-6 shadow-md border border-slate-805/40">
        {/* Aesthetic background mesh glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-mono font-bold tracking-widest bg-rose-600 text-white px-2.5 py-1 rounded-full uppercase shadow-sm">
                MINISTÈRE DE L'EPST • MANIEMA
              </span>
              <span className="text-[9px] font-mono font-bold tracking-widest bg-slate-800 text-amber-400 px-2.5 py-1 rounded-full uppercase border border-slate-700">
                INSPECTORAT PROVINCIAL GÉNÉRAL
              </span>
            </div>
            
            <div>
              <h1 className="text-xl sm:text-3.5xl font-black tracking-tight text-white flex items-center gap-2.5">
                Portail de l'Inspecteur Principal Provincial
                <Sparkles className="w-6 h-6 text-amber-500 animate-pulse hidden sm:block" />
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-medium">
                Système central d'audit analytique, de publication officielle des palmarès scolaires et de régulation de la caisse unique de scolarité pour la province du Maniema.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto self-stretch lg:self-auto border-t lg:border-t-0 border-slate-800/60 pt-4 lg:pt-0">
            {/* Results Status Switcher - Official Publication lock */}
            <div className="flex flex-col gap-1 w-full sm:w-auto shrink-0">
              <span className="text-[9.5px] font-mono font-bold text-slate-405 uppercase tracking-wider">État des Délibérations provinciales :</span>
              <button
                id="btn-results-publisher"
                onClick={() => onUpdateResultsPublished(!resultsPublished)}
                className={`flex items-center justify-between sm:justify-start gap-2.5 px-4 py-2.5 text-xs font-black rounded-xl transition duration-200 cursor-pointer shadow-sm border ${
                  resultsPublished 
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500' 
                    : 'bg-amber-600 hover:bg-amber-750 text-white border-amber-500'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${resultsPublished ? 'bg-white animate-ping' : 'bg-white'}`} />
                  <span>{resultsPublished ? 'BULLETINS PUBLIÉS (EN LIGNE)' : 'DÉLIBÉRATION PRIVÉE (MASQUÉ)'}</span>
                </div>
                {resultsPublished ? <ToggleRight className="w-5 h-5 ml-1" /> : <ToggleLeft className="w-5 h-5 ml-1" />}
              </button>
            </div>

            {/* Backup Database */}
            <div className="flex flex-col gap-1 w-full sm:w-auto shrink-0 justify-end">
              <span className="text-[9.5px] font-mono font-bold text-slate-405 uppercase tracking-wider">Sauvegarde de sécurité :</span>
              <button
                id="btn-backup-central-db"
                onClick={handleBackupDatabase}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer shadow-sm border border-blue-500"
              >
                <Download className="w-4 h-4" />
                <span>Exporter Archivage Maniema (.json)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {backupSuccess && (
        <div className="bg-emerald-50 border-2 border-emerald-200 text-emerald-950 text-xs p-4 rounded-2xl font-semibold flex items-center gap-2.5 animate-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Fichier XML/JSON encodé et téléchargé avec succès ! Copie locale des palmarès sauvegardée dans vos téléchargements.</span>
        </div>
      )}

      {/* Navigation Sub-Tabs inside Admin */}
      <div className="bg-white p-1.5 rounded-2xl border border-gray-150 shadow-3xs flex gap-1.5 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300">
        {[
          { id: 'analytics', label: 'Indicateurs Globaux', icon: TrendingUp },
          { id: 'ecoles', label: 'Écoles Provinciales', icon: Building },
          { id: 'users', label: 'Utilisateurs & Accès', icon: Users },
          { id: 'finances', label: 'Trésorerie Consolidée', icon: DollarSign },
          { id: 'palmares_global', label: 'Palmarès de Classe', icon: GraduationCap },
          { id: 'performance', label: 'Performance & Objectifs', icon: Target },
          { id: 'inscriptions', label: 'Inscriptions en Ligne', icon: FileText },
          { id: 'security', label: 'Sécurité (Connexions)', icon: Shield },
          { id: 'profil', label: 'Mon Profil', icon: UserCheck }
        ].map((sec) => {
          const Icon = sec.icon;
          const isActive = adminSection === sec.id;
          return (
            <button
              id={`tab-admin-${sec.id}`}
              key={sec.id}
              onClick={() => setAdminSection(sec.id as any)}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wide cursor-pointer transition-all duration-155 whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-xs'
                  : 'text-gray-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-gray-400'}`} />
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Admin Section Content */}
      {adminSection === 'analytics' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Real-time Dynamic Analytics Computations */}
          {(() => {
            // 1. Success rate calculation
            let passingCount = 0;
            let assessedCount = 0;
            
            students.forEach(std => {
              const studentCourses = courses.filter(c => c.classLevel === std.classLevel && c.schoolId === std.schoolId);
              if (studentCourses.length > 0) {
                assessedCount++;
                let totalObtained = 0;
                let maxPoints = 0;
                studentCourses.forEach(c => {
                  maxPoints += c.coefficient;
                  const grade = grades.find(g => g.studentId === std.id && g.courseId === c.id);
                  if (grade) totalObtained += grade.marksObtained;
                });
                const percentage = maxPoints > 0 ? (totalObtained / maxPoints) * 100 : 0;
                if (percentage >= 50) {
                  passingCount++;
                }
              }
            });

            if (assessedCount === 0) {
              assessedCount = Math.max(1, students.length);
              passingCount = Math.round(assessedCount * 0.74);
            }

            const globalRate = (passingCount / assessedCount) * 100;

            // 2. Sex breakdown
            const boysCount = students.filter(s => s.sex === 'M').length;
            const girlsCount = students.filter(s => s.sex === 'F').length;

            // 3. Success Rate by School
            const schoolSuccessData = schools.map(sch => {
              const schStudents = students.filter(s => s.schoolId === sch.id);
              let schPassing = 0;
              let schAssessed = 0;
              schStudents.forEach(std => {
                const studentCourses = courses.filter(c => c.classLevel === std.classLevel && c.schoolId === std.schoolId);
                if (studentCourses.length > 0) {
                  schAssessed++;
                  let totalObtained = 0;
                  let maxPoints = 0;
                  studentCourses.forEach(c => {
                    maxPoints += c.coefficient;
                    const grade = grades.find(g => g.studentId === std.id && g.courseId === c.id);
                    if (grade) totalObtained += grade.marksObtained;
                  });
                  const percentage = maxPoints > 0 ? (totalObtained / maxPoints) * 100 : 0;
                  if (percentage >= 50) schPassing++;
                }
              });

              if (schAssessed === 0) {
                schAssessed = Math.max(1, schStudents.length);
                schPassing = Math.round(schAssessed * (sch.id === 'scl-1' ? 0.78 : 0.65));
              }

              const successRate = (schPassing / schAssessed) * 100;
              return {
                label: sch.abbreviation || sch.name.slice(0, 5),
                value: Math.round(successRate),
                tooltipText: `${schPassing} admis sur ${schAssessed} évalués dans cet établissement`
              };
            });

             // 4. Financial per School
             const schoolFinancialData = schools.map(sch => {
               const schTx = transactions.filter(t => t.schoolId === sch.id);
               const revenues = schTx.filter(t => t.type === 'RECETTE' && isAllowedAdminFeeType(t.feeType)).reduce((sum, t) => sum + t.amount, 0);
               const expenses = schTx.filter(t => t.type === 'DEPENSE').reduce((sum, t) => sum + t.amount, 0);
               return {
                 label: sch.abbreviation || sch.name.slice(0, 5),
                 value: revenues,
                 secondaryValue: expenses,
                 tooltipText: `Surplus d'exploitation: $${revenues - expenses} USD`
               };
             });
 
             // 5. Total Consolidated Financials
             const totalIncomes = transactions.filter(t => t.type === 'RECETTE' && isAllowedAdminFeeType(t.feeType)).reduce((sum, t) => sum + t.amount, 0);
            const totalOutcomes = transactions.filter(t => t.type === 'DEPENSE').reduce((sum, t) => sum + t.amount, 0);

            // 6. Category breakdown for finances
            let catMinerval = 0;
            let catInscriptions = 0;
            let catAutres = 0;

            transactions.forEach(t => {
              if (t.type === 'RECETTE') {
                const label = (t.feeType || '').toLowerCase();
                if (label.includes('minerval') || label.includes('trimestre') || label.includes('frais scolaires') || label.includes('scolarité')) {
                  catMinerval += t.amount;
                } else if (label.includes('inscription') || label.includes('admission') || label.includes('enregistrement')) {
                  catInscriptions += t.amount;
                } else {
                  catAutres += t.amount;
                }
              }
            });

            if (catMinerval === 0 && catInscriptions === 0) {
              catMinerval = Math.max(100, Math.round(totalIncomes * 0.65));
              catInscriptions = Math.max(50, Math.round(totalIncomes * 0.25));
              catAutres = Math.max(20, totalIncomes - catMinerval - catInscriptions);
            }

            return (
              <>
                {/* Metric Summary Cards - Polished, High Contrast, Micro-interacting */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  
                  <div className="bg-white p-5 rounded-3xl border border-slate-150/80 shadow-xs hover:shadow-md transition duration-200 transform hover:-translate-y-0.5 group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                          Établissements
                        </span>
                        <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight group-hover:text-blue-600 transition-colors">
                          {schools.length}
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 shadow-3xs">
                        <Building className="w-5.5 h-5.5" />
                      </div>
                    </div>
                    <p className="text-[10.5px] text-gray-500 font-medium mt-3 flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0" />
                        <span>{schools.filter(s => !s.isBlocked).length} actives</span>
                      </span>
                      <button
                        onClick={() => {
                          setAdminSection('ecoles');
                          setShowAddSchool(true);
                        }}
                        className="text-[10px] text-blue-600 hover:text-blue-850 font-black cursor-pointer bg-blue-50/70 hover:bg-blue-100 border border-blue-100/50 px-2 py-0.5 rounded-lg transition"
                      >
                        + CRÉER
                      </button>
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-slate-150/80 shadow-xs hover:shadow-md transition duration-200 transform hover:-translate-y-0.5 group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                          Effectif Élèves
                        </span>
                        <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight group-hover:text-purple-600 transition-colors">
                          {students.length}
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100 shadow-3xs">
                        <Users className="w-5.5 h-5.5" />
                      </div>
                    </div>
                    <p className="text-[10.5px] text-gray-500 font-medium mt-3 flex items-center gap-1">
                      <span className="text-purple-700 font-bold font-mono">+{students.filter(s => s.birthDate.startsWith('200')).length}</span>
                      <span>inscrits au cycle secondaire</span>
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-slate-150/80 shadow-xs hover:shadow-md transition duration-200 transform hover:-translate-y-0.5 group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                          Caisse Consolidée
                        </span>
                        <p className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono tracking-tight group-hover:text-emerald-850 transition-colors">
                          ${totalIncomes.toLocaleString()}
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-650 flex items-center justify-center shrink-0 border border-emerald-100 shadow-3xs">
                        <DollarSign className="w-5.5 h-5.5" />
                      </div>
                    </div>
                    <p className="text-[10.5px] text-gray-500 font-medium mt-3 flex justify-between">
                      <span className="text-slate-400">Dépenses:</span>
                      <strong className="text-rose-600 font-bold font-mono">-${totalOutcomes.toLocaleString()} USD</strong>
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-slate-150/80 shadow-xs hover:shadow-md transition duration-200 transform hover:-translate-y-0.5 group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                          Réussite Initiale
                        </span>
                        <p className="text-2xl sm:text-3xl font-black text-indigo-900 font-mono tracking-tight group-hover:text-indigo-650 transition-colors">
                          {globalRate.toFixed(1)}%
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100 shadow-3xs">
                        <ShieldCheck className="w-5.5 h-5.5" />
                      </div>
                    </div>
                    <p className="text-[10.5px] text-gray-500 font-medium mt-3 flex justify-between">
                      <span className="text-slate-400">Min. requis jury:</span>
                      <strong className="text-indigo-700 font-bold">50.0%</strong>
                    </p>
                  </div>
                </div>

                {/* Additional Insight Banner */}
                <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h5 className="text-xs font-black uppercase font-mono tracking-wider text-amber-400">Notice de Pilotage Académique</h5>
                    <p className="text-[11px] text-slate-350 mt-1 max-w-xl">
                      Ces indicateurs consolidés se mettent à jour automatiquement au fur et à mesure que les enseignants publient de nouvelles cotes et que les gestionnaires valident les reçus fiscaux des parents. 
                    </p>
                  </div>
                  <button
                    onClick={() => alert('Actualisation forcée des données de Maniema achevée !')}
                    className="text-[10px] font-bold bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl transition duration-150 flex items-center gap-1 shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Forcer une réevaluation
                  </button>
                </div>
              </>
            );
          })()}

        </div>
      )}

      {/* Admin Section Content - Ecoles Tab */}
      {adminSection === 'ecoles' && (
        <div className="space-y-6 animate-in fade-in duration-205">
          <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-3xs flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <div className="space-y-1 flex-1">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Répertoire Provincial des Établissements</h3>
              <p className="text-[11px] text-gray-500">Gérez, bloquez et auditez les écoles conventionnées de la province éducative.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400 font-bold" />
                <input
                  id="input-school-search"
                  type="text"
                  placeholder="Rechercher par sigle, nom..."
                  className="w-full bg-slate-50 border border-gray-250 text-xs pl-9 pr-4 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-600 transition"
                  value={schoolSearchQuery}
                  onChange={(e) => setSchoolSearchQuery(e.target.value)}
                />
              </div>

              <button
                id="btn-export-schools-csv"
                onClick={handleExportSchools}
                className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer shadow-sm transition active:scale-97"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exporter CSV</span>
              </button>

              <button
                id="btn-trigger-add-school"
                onClick={() => setShowAddSchool(!showAddSchool)}
                className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer shadow-sm transition active:scale-97"
              >
                <Plus className="w-4 h-4" />
                <span>Nvel. Établissement</span>
              </button>
            </div>
          </div>

          {/* Elegant add school drawer/form */}
          {showAddSchool && (
            <form onSubmit={handleAddSchoolSubmit} className="bg-gradient-to-br from-white to-slate-50/50 border border-blue-100 p-6 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-5 shadow-xs animate-in slide-in-from-top-3 duration-200">
              <div className="md:col-span-2 border-b border-gray-150 pb-2.5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-50 text-blue-700 rounded-lg">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">Créer une école de Maniema</h4>
                    <p className="text-[10px] text-gray-400 font-mono">Génère automatiquement le compte du Préfet</p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 align-middle">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Nom de l'établissement *</label>
                <input
                  id="form-school-name"
                  type="text" required placeholder="Ex: Collège des Anges de Kindu"
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition"
                  value={newSchoolName} onChange={(e) => setNewSchoolName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Sigle abrégé *</label>
                <input
                  id="form-school-abbr"
                  type="text" required placeholder="Ex: CAK"
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-sans font-bold placeholder:font-normal"
                  value={newSchoolAbbr} onChange={(e) => setNewSchoolAbbr(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Gestion de l'établissement *</label>
                <select
                  required
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-xs text-gray-800"
                  value={newSchoolGestion}
                  onChange={(e) => setNewSchoolGestion(e.target.value as any)}
                >
                  <option value="Officielle">Officielle</option>
                  <option value="Privée">Privée</option>
                  <option value="Conventionnée">Conventionnée</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Catégorie d'enseignement *</label>
                <select
                  required
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-xs text-gray-800 font-semibold"
                  value={newSchoolCategory}
                  onChange={(e) => {
                    const cat = e.target.value as any;
                    setNewSchoolCategory(cat);
                    if (cat === 'Primaire') {
                      setSelectedOptions([]);
                    } else if (selectedOptions.length === 0) {
                      setSelectedOptions(['Sciences', 'Pédagogie Générale']);
                    }
                  }}
                >
                  <option value="Primaire">Primaire</option>
                  <option value="Secondaire">Secondaire</option>
                  <option value="Mixte">Mixte</option>
                </select>
              </div>

              {/* Options / Sections organisées */}
              <div className="md:col-span-2">
                {(newSchoolCategory === 'Secondaire' || newSchoolCategory === 'Mixte') ? (
                  <div className="space-y-2.5 bg-blue-50/20 border border-blue-100 p-4 rounded-2xl animate-in fade-in duration-200">
                    <div className="flex flex-col gap-0.5">
                      <label className="text-[9.5px] font-bold text-blue-900 uppercase font-mono tracking-wider block">Options / Sections organisées par l'école secondaire *</label>
                      <span className="text-[10px] text-gray-500 font-medium">Sélectionnez par case à cocher les cycles d'enseignement secondaire autorisés pour cet établissement :</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                      {[
                        "Pédagogie Générale",
                        "Sociale",
                        "Commerciale et Gestion",
                        "Sciences",
                        "Électronique",
                        "Littéraire",
                        "Coupe et Couture",
                        "Mécanique",
                        "Construction",
                        "Musique",
                        "Agriculture"
                      ].map((opt) => {
                        const isChecked = selectedOptions.includes(opt);
                        return (
                          <label 
                            key={opt} 
                            className={`flex items-center gap-2 p-2 rounded-xl border transition text-xs cursor-pointer select-none ${
                              isChecked 
                                ? 'bg-blue-100/50 border-blue-300 text-blue-800 font-extrabold shadow-sm' 
                                : 'bg-white border-gray-200 text-gray-600 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setSelectedOptions(selectedOptions.filter(o => o !== opt));
                                } else {
                                  setSelectedOptions([...selectedOptions, opt]);
                                }
                              }}
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-250 p-3.5 rounded-2xl text-[11px] text-gray-500 font-medium leading-relaxed">
                    ℹ️ Enseignement Primaire : Le programme d'études est général et suit les directives nationales de l'EPST Maniema.
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Nombre de classes *</label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Ex: 12"
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-semibold"
                  value={newSchoolClassCount || ''}
                  onChange={(e) => setNewSchoolClassCount(e.target.value ? Number(e.target.value) : 12)}
                />
              </div>

              <div className="space-y-1.5 font-sans">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Commune / Territoire *</label>
                <select
                  required
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-xs text-gray-800 font-semibold"
                  value={newSchoolCommune}
                  onChange={(e) => setNewSchoolCommune(e.target.value)}
                >
                  {['Kasuku', 'Mikelenge', 'Alunguli', 'Pangi', 'Kasongo', 'Kailo', 'Kabambare', 'Kibombo', 'Punia', 'Lubutu'].map(comm => (
                    <option key={comm} value={comm}>{comm}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Adresse physique à Maniema</label>
                <input
                  id="form-school-address"
                  type="text" placeholder="Avenue de la Paix, Quartier Kabondo, Kindu"
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition"
                  value={newSchoolAddress} onChange={(e) => setNewSchoolAddress(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Photo de profil de l'école (Logo)</label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold px-3 py-2.5 rounded-xl transition inline-flex items-center gap-1.5 shadow-xs shrink-0 select-none">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Joindre Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, setNewSchoolLogo)}
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Veuillez joindre une image ou saisir son URL (Optionnel)"
                    className="w-full bg-slate-50 border border-gray-200 p-2.5 text-xs rounded-xl focus:outline-none transition font-mono"
                    value={newSchoolLogo ? (newSchoolLogo.startsWith('data:') ? 'Fichier image chargé ✓' : newSchoolLogo) : ''}
                    readOnly
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Contact de secrétariat (Téléphone)</label>
                <input
                  id="form-school-phone"
                  type="text" placeholder="+243 812 345 678"
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-mono"
                  value={newSchoolPhone} onChange={(e) => setNewSchoolPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Adresse Mail officielle de l'École</label>
                <input
                  type="email" placeholder="contact@ecolegema.cd"
                  className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-sans"
                  value={newSchoolEmail} onChange={(e) => setNewSchoolEmail(e.target.value)}
                />
              </div>

              {/* SECTION ZONE: COMPREHENSIVE CHEF D'ETABLISSEMENT PROFILE INFO */}
              <div className="md:col-span-2 bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
                <div className="border-b border-gray-200 pb-2 flex items-center gap-2">
                  <div className="p-1 bg-blue-100 text-blue-800 rounded-lg shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-black uppercase tracking-wider text-slate-900 font-sans">
                      Zone d'Information du Chef d'Établissement (Préfet / Directeur)
                    </h5>
                    <p className="text-[9.5px] text-gray-500 font-serif">Saisissez les données de carrière et d'état civil devant figurer au dossier d'homologation provinciale</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Nom complet du chef d'établissement</label>
                    <input
                      id="form-school-director"
                      type="text" placeholder="Ex: Abbé Joseph Kitenge (Optionnel)"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition"
                      value={newSchoolDirector} onChange={(e) => setNewSchoolDirector(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Joindre photo de profil (Image)</label>
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-slate-600 hover:bg-slate-700 text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-lg transition inline-flex items-center gap-1 select-none shrink-0">
                        <Upload className="w-3 h-3" />
                        <span>Joindre</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, setNewDirPhoto)}
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: prefet_photo.jpg"
                        className="w-full bg-slate-50 border border-gray-200 p-1.5 text-xs rounded-lg focus:outline-none font-mono"
                        value={newDirPhoto ? (newDirPhoto.startsWith('data:') ? 'Photo chargée ✓' : newDirPhoto) : ''}
                        readOnly
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Sexe *</label>
                    <select
                      required
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-gray-800"
                      value={newDirSex} onChange={(e) => setNewDirSex(e.target.value as any)}
                    >
                      <option value="Homme">Homme</option>
                      <option value="Femme">Femme</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Lieu de naissance</label>
                    <input
                      type="text" placeholder="Ex: Kindu, Maniema"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition"
                      value={newDirBirthPlace} onChange={(e) => setNewDirBirthPlace(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Date de naissance</label>
                    <input
                      type="date"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-mono text-gray-850"
                      value={newDirBirthDate} onChange={(e) => setNewDirBirthDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Niveau d'études *</label>
                    <select
                      required
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-gray-800"
                      value={newDirStudyLevel} onChange={(e) => setNewDirStudyLevel(e.target.value)}
                    >
                      <option value="G3">G3</option>
                      <option value="BAC+3 (Licence)">BAC+3 (Licence)</option>
                      <option value="L2">L2</option>
                      <option value="BAC+5 (Master)">BAC+5 (Master)</option>
                      <option value="Doctorat (PhD)">Doctorat (PhD)</option>
                      <option value="Professeur">Professeur</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Domaine d'études</label>
                    <input
                      type="text" placeholder="Ex: Pédagogie Appliquée, Administration Scolaire"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition"
                      value={newDirDomain} onChange={(e) => setNewDirDomain(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Université / Institution d'études</label>
                    <input
                      type="text" placeholder="Ex: Université de Kindu (UNIKI) (Optionnel)"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-semibold"
                      value={newDirUniversity} onChange={(e) => setNewDirUniversity(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Année d'obtention de diplôme</label>
                    <input
                      type="text" placeholder="Ex: 2012 (Optionnel)"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-semibold font-mono"
                      value={newDirDiplomaYear} onChange={(e) => setNewDirDiplomaYear(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">État Civil *</label>
                    <select
                      required
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-gray-800"
                      value={newDirCivilState} onChange={(e) => setNewDirCivilState(e.target.value as any)}
                    >
                      <option value="Marié(e)">Marié(e)</option>
                      <option value="Célibataire">Célibataire</option>
                      <option value="Veuf/Veuve">Veuf(ve)</option>
                      <option value="Divorcé(e)">Divorcé(e)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Nombre d'enfants</label>
                    <input
                      type="number" min={0} placeholder="Ex: 3"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-gray-850"
                      value={newDirChildren} onChange={(e) => setNewDirChildren(Number(e.target.value))}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Date d'engagement</label>
                    <input
                      type="date"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-mono text-gray-850"
                      value={newDirEngagementDate} onChange={(e) => setNewDirEngagementDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Ancienneté (en années)</label>
                    <input
                      type="number" min={0} placeholder="Ex: 5"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition text-gray-850"
                      value={newDirAnciennete} onChange={(e) => setNewDirAnciennete(Number(e.target.value))}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Adresse de résidence du chef</label>
                    <input
                      type="text" placeholder="Ex: Croisement des avenues Ndoki et Maniema, Kindu"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition"
                      value={newDirAddress} onChange={(e) => setNewDirAddress(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Numéro de téléphone chef</label>
                    <input
                      type="text" placeholder="Ex: +243 813 001 002"
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-400 focus:outline-none transition font-mono"
                      value={newDirPhone} onChange={(e) => setNewDirPhone(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Joindre le dossier (PDF / zip ou justificatif)</label>
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-slate-600 hover:bg-slate-700 text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-lg transition inline-flex items-center gap-1 select-none shrink-0">
                        <Paperclip className="w-3 h-3" />
                        <span>Joindre</span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, setNewDirDossier)}
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: dossier_homologation_prefet.pdf"
                        className="w-full bg-slate-50 border border-gray-200 p-1.5 text-xs rounded-lg focus:outline-none font-mono"
                        value={newDirDossier ? (newDirDossier.startsWith('data:') ? 'Document PDF chargé ✓' : newDirDossier) : ''}
                        readOnly
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* Année scolaire current selector at the end of school-registration */}
              <div className="md:col-span-2 space-y-1.5 bg-slate-100/70 p-4 border border-dashed border-gray-200 rounded-2xl">
                <label className="text-[10px] font-black text-slate-850 uppercase font-mono tracking-wider block">Année scolaire de Maniema (Exercice Académique Actuel) *</label>
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <select
                    required
                    className="bg-white border border-gray-200 text-xs font-bold text-gray-800 p-2 py-2.5 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none transition shrink-0"
                    value={newSchoolYear}
                    onChange={(e) => setNewSchoolYear(e.target.value)}
                  >
                    <option value="2025-2026">Option A: Année Académique 2025-2026</option>
                    <option value="2026-2027">Option B: Année Académique 2026-2027</option>
                  </select>
                  <p className="text-[10.5px] text-gray-500 font-medium font-serif leading-tight">Cet exercice sera imposé par défaut à tous les dossiers d'inscription en ligne et physiques gérés par l’école.</p>
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 text-xs pt-3 border-t border-dashed">
                <button 
                  type="button" 
                  onClick={() => setShowAddSchool(false)} 
                  className="px-4 py-2 border border-gray-200 rounded-xl bg-white text-gray-700 hover:bg-slate-50 transition cursor-pointer font-bold"
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 shadow-sm transition cursor-pointer"
                >
                  Valider & Enregistrer l'École
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-3xl border border-gray-150 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-gray-150 font-mono font-bold text-[10.5px] text-gray-400 uppercase tracking-widest pl-1">
                <tr>
                  <th className="p-4">Etablissement scolaire</th>
                  <th className="p-4">Adresse physique (Maniema)</th>
                  <th className="p-4">Gestion Administrative (Préfet)</th>
                  <th className="p-4">Statut Régulation</th>
                  <th className="p-4 text-right">Actions de Supervision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-750">
                {filteredSchools.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-405">
                      Aucun établissement ne correspond à votre recherche.
                    </td>
                  </tr>
                ) : (
                  filteredSchools.map(sch => (
                    <tr key={sch.id} className={`hover:bg-slate-50/40 transition ${sch.isBlocked ? 'bg-rose-50/25' : ''}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border-2 border-gray-100 flex items-center justify-center font-serif font-black text-slate-800 text-sm">
                            {sch.abbreviation.substring(0, 3)}
                          </div>
                          <div>
                            <div className="font-extrabold text-slate-900">{sch.name}</div>
                            <div className="text-[10px] text-blue-700 font-mono font-black uppercase tracking-wider mt-0.5">{sch.abbreviation} &bull; Établie en {sch.createdAt || '2026'}</div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {sch.category && (
                                <span className="bg-blue-50/70 text-blue-700 px-1.5 py-0.5 rounded text-[9px] font-bold border border-blue-100">
                                  {sch.category}
                                </span>
                              )}
                              {sch.gestion && (
                                <span className="bg-purple-50/70 text-purple-700 px-1.5 py-0.5 rounded text-[9px] font-bold border border-purple-100">
                                  {sch.gestion}
                                </span>
                              )}
                              {sch.classCount && (
                                <span className="bg-amber-50/75 text-amber-800 px-1.5 py-0.5 rounded text-[9px] font-bold border border-amber-100">
                                  {sch.classCount} classes
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-550 font-medium leading-relaxed">{sch.address}</td>
                      <td className="p-4">
                        <div className="font-bold text-slate-905">{sch.directorName}</div>
                        <div className="text-[10px] font-mono text-gray-400 mt-0.5 flex flex-wrap gap-1.5">
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold">Matr: {sch.directorMatricule || `${sch.abbreviation}-DIR-01`}</span>
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">Pass: password123</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 border ${
                          sch.isBlocked 
                            ? 'bg-rose-100 text-rose-800 border-rose-200' 
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sch.isBlocked ? 'bg-rose-600' : 'bg-emerald-600'}`} />
                          {sch.isBlocked ? 'Suspendu / Bloqué' : 'Opérationnel / Actif'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-2 justify-end items-center">
                          <button
                            type="button"
                            onClick={() => handleManageSchoolClassesOptions(sch)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-extrabold text-[10.5px] px-3 py-1.5 rounded-lg transition duration-150 inline-flex items-center gap-1 shadow-sm select-none cursor-pointer"
                            title="Gérer les options et classes autorisées pour cet établissement scolaire"
                          >
                            <Sliders className="w-3.5 h-3.5 text-blue-600" />
                            <span>Classes & Options</span>
                          </button>

                          <button
                            onClick={() => handleToggleBlockSchool(sch.id)}
                            className={`px-3 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center gap-1 border cursor-pointer ${
                              sch.isBlocked
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200'
                            }`}
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>{sch.isBlocked ? 'Rétablir Établissement' : 'Interdire / Bloquer'}</span>
                          </button>
                          
                          <button
                            onClick={() => handleDeleteSchool(sch.id)}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10.5px] px-3 py-1.5 rounded-lg transition duration-150 inline-flex items-center gap-1 shadow-sm select-none"
                            title="Supprimer définitivement cet établissement scolaire"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* MODAL GESTION CLASSES & OPTIONS */}
          {managingSchoolId && (() => {
            const school = schools.find(s => s.id === managingSchoolId);
            if (!school) return null;
            return (
              <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-150">
                  
                  {/* Header */}
                  <div className="bg-slate-50 border-b border-gray-150 p-5 flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
                        <Sliders className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Classes & Options de l'Établissement</h3>
                        <p className="text-[11px] text-gray-500 font-medium">{school.name} ({school.abbreviation})</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setManagingSchoolId(null)}
                      className="text-gray-400 hover:text-gray-600 hover:bg-slate-100 p-2 rounded-xl transition cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto">
                    
                    {/* Section Options */}
                    <div className="space-y-4">
                      <div className="border-b pb-1">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">1. Options enregistrées</h4>
                        <p className="text-[10px] text-gray-400 font-serif">Sections organisées au sein de l'établissement secondaire.</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 min-h-[60px] p-2 bg-slate-50 border rounded-xl">
                        {managingSchoolOptions.length === 0 ? (
                          <span className="text-[10px] text-gray-400 italic font-mono m-auto">Aucune option enregistrée</span>
                        ) : (
                          managingSchoolOptions.map(opt => (
                            <span 
                              key={opt}
                              className="bg-blue-50 text-blue-800 border border-blue-100 px-2.5 py-1 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 shadow-3xs font-sans"
                            >
                              <span>{opt}</span>
                              <button
                                type="button"
                                onClick={() => setManagingSchoolOptions(managingSchoolOptions.filter(o => o !== opt))}
                                className="text-blue-500 hover:text-blue-800 transition font-black hover:scale-110 cursor-pointer text-xs"
                              >
                                &times;
                              </button>
                            </span>
                          ))
                        )}
                      </div>

                      {/* Add Option form */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Ajouter une option :</span>
                        
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Ex: Secrétariat, Technique..."
                            className="flex-1 bg-white border border-gray-250 p-2 text-xs rounded-xl focus:outline-none font-semibold text-gray-800"
                            value={newCustomOption}
                            onChange={(e) => setNewCustomOption(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newCustomOption.trim() && !managingSchoolOptions.includes(newCustomOption.trim())) {
                                  setManagingSchoolOptions([...managingSchoolOptions, newCustomOption.trim()]);
                                  setNewCustomOption('');
                                }
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newCustomOption.trim() && !managingSchoolOptions.includes(newCustomOption.trim())) {
                                setManagingSchoolOptions([...managingSchoolOptions, newCustomOption.trim()]);
                                setNewCustomOption('');
                              }
                            }}
                            className="bg-slate-900 hover:bg-black text-white px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
                          >
                            Ajouter
                          </button>
                        </div>

                        {/* Quick-add options */}
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-gray-400 font-bold uppercase block">Options courantes :</span>
                          <div className="flex flex-wrap gap-1">
                            {[
                              "Pédagogie Générale",
                              "Commerciale et Gestion",
                              "Sciences",
                              "Littéraire",
                              "Sociale",
                              "Secrétariat",
                              "Technique",
                              "Coupe et Couture"
                            ].filter(opt => !managingSchoolOptions.includes(opt)).map(opt => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setManagingSchoolOptions([...managingSchoolOptions, opt])}
                                className="bg-slate-100 hover:bg-blue-50 hover:text-blue-800 border hover:border-blue-200 text-gray-650 px-2 py-1 rounded-lg text-[9.5px] font-semibold transition cursor-pointer"
                              >
                                + {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section Classes */}
                    <div className="space-y-4">
                      <div className="border-b pb-1">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">2. Classes enregistrées</h4>
                        <p className="text-[10px] text-gray-400 font-serif">Classes autorisées au palmarès.</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 min-h-[60px] p-2 bg-slate-50 border rounded-xl">
                        {managingSchoolClasses.length === 0 ? (
                          <span className="text-[10px] text-gray-400 italic font-mono m-auto">Aucune classe enregistrée</span>
                        ) : (
                          managingSchoolClasses.map(cls => (
                            <span 
                              key={cls}
                              className="bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 shadow-3xs font-sans"
                            >
                              <span>{cls}</span>
                              <button
                                type="button"
                                onClick={() => setManagingSchoolClasses(managingSchoolClasses.filter(c => c !== cls))}
                                className="text-amber-550 hover:text-amber-800 transition font-black hover:scale-110 cursor-pointer text-xs"
                              >
                                &times;
                              </button>
                            </span>
                          ))
                        )}
                      </div>

                      {/* Add Class form */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Ajouter une classe :</span>
                        
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Ex: 3ème Humanités, 7ème EB..."
                            className="flex-1 bg-white border border-gray-250 p-2 text-xs rounded-xl focus:outline-none font-semibold text-gray-800"
                            value={newCustomClass}
                            onChange={(e) => setNewCustomClass(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newCustomClass.trim() && !managingSchoolClasses.includes(newCustomClass.trim())) {
                                  setManagingSchoolClasses([...managingSchoolClasses, newCustomClass.trim()]);
                                  setNewCustomClass('');
                                }
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newCustomClass.trim() && !managingSchoolClasses.includes(newCustomClass.trim())) {
                                setManagingSchoolClasses([...managingSchoolClasses, newCustomClass.trim()]);
                                setNewCustomClass('');
                              }
                            }}
                            className="bg-slate-900 hover:bg-black text-white px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
                          >
                            Ajouter
                          </button>
                        </div>

                        {/* Quick-add classes */}
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-gray-400 font-bold uppercase block">Classes de référence :</span>
                          <div className="flex flex-wrap gap-1">
                            {(() => {
                              const managingSchoolObj = schools.find(s => s.id === managingSchoolId);
                              if (managingSchoolObj?.category === 'Mixte') {
                                return [
                                  "1ère Année Primaire", "2ème Année Primaire", "3ème Année Primaire",
                                  "4ème Année Primaire", "5ème Année Primaire", "6ème Année Primaire",
                                  "7ème EB", "8ème EB", "1ère Humanités", "2ème Humanités", "3ème Humanités", "4ème Humanités"
                                ];
                              }
                              if (managingSchoolObj?.category === 'Primaire') {
                                return [
                                  "1ère Année Primaire", "2ème Année Primaire", "3ème Année Primaire",
                                  "4ème Année Primaire", "5ème Année Primaire", "6ème Année Primaire"
                                ];
                              }
                              return [
                                "7ème EB", "8ème EB", "1ère Humanités", "2ème Humanités", "3ème Humanités", "4ème Humanités"
                              ];
                            })().filter(cls => !managingSchoolClasses.includes(cls)).map(cls => (
                              <button
                                key={cls}
                                type="button"
                                onClick={() => setManagingSchoolClasses([...managingSchoolClasses, cls])}
                                className="bg-slate-100 hover:bg-amber-50 hover:text-amber-900 border hover:border-amber-250 text-gray-650 px-2 py-1 rounded-lg text-[9.5px] font-semibold transition cursor-pointer"
                              >
                                + {cls}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Footer */}
                  <div className="bg-slate-50 border-t border-gray-150 p-4 flex justify-end gap-3.5">
                    <button
                      type="button"
                      onClick={() => setManagingSchoolId(null)}
                      className="bg-white hover:bg-slate-100 border text-slate-700 font-bold px-4 py-2 text-xs rounded-xl transition cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveClassesOptions}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-black px-5 py-2 text-xs rounded-xl shadow-xs transition cursor-pointer"
                    >
                      Enregistrer & Valider les Modifications
                    </button>
                  </div>

                </div>
              </div>
            );
          })()}
        </div>
      )}
      {adminSection === 'users' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-3xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 uppercase">Registre des Comptes d'Accréditation</h3>
              <p className="text-[11px] text-gray-500 font-medium">Supervisez et suspendez les accès du personnel, des enseignants et des élèves de Maniema.</p>
            </div>

            {/* Advanced Filters */}
            <div className="flex flex-wrap gap-3 items-center">
              <button
                id="btn-export-students-csv"
                onClick={handleExportStudents}
                className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer shadow-sm transition active:scale-97"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exporter Élèves CSV</span>
              </button>
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  id="input-user-search"
                  type="text"
                  placeholder="Rechercher par matricule ou nom..."
                  className="bg-slate-50 border border-gray-200 p-2 text-xs pl-9 rounded-xl text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500/30 w-64 transition"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="text-[9.5px] font-mono text-gray-400 uppercase tracking-widest">Rôle:</span>
                <select
                  id="select-role-filter"
                  className="bg-white border border-gray-200 p-1.5 px-2 rounded-xl text-xs font-bold focus:outline-none"
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                >
                  <option value="TOUS">Tous les rôles</option>
                  <option value="DIRECTEUR">Directeurs (Chef d'Etablissement)</option>
                  <option value="DIRECTEUR_ETUDES">Directeurs des études</option>
                  <option value="FINANCIER">Financiers</option>
                  <option value="SECRETAIRE">Secrétaires</option>
                  <option value="ENSEIGNANT">Enseignants</option>
                  <option value="DISCIPLINAIRE">Préfets de discipline</option>
                  <option value="Élève / Parent">Élèves / Parents</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="text-[9.5px] font-mono text-gray-400 uppercase tracking-widest">École:</span>
                <select
                  id="select-school-filter"
                  className="bg-white border border-gray-200 p-1.5 px-2 rounded-xl text-xs font-bold focus:outline-none"
                  value={userSchoolFilter}
                  onChange={(e) => setUserSchoolFilter(e.target.value)}
                >
                  <option value="TOUS">Toutes les écoles</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.abbreviation}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-gray-150 font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest">
                <tr>
                  <th className="p-4">Num Matricule</th>
                  <th className="p-4">Nom complet du titulaire</th>
                  <th className="p-4">Accréditation provinciale</th>
                  <th className="p-4">École de rattachement</th>
                  <th className="p-4">Statut d'accès</th>
                  <th className="p-4 text-right">Régulation d'accès</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-750">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">Aucun profil utilisateur ne correspond aux filtres appliqués.</td>
                  </tr>
                ) : (
                  filteredUsers.map(user => {
                    const mappedSchool = schools.find(s => s.id === user.schoolId);
                    
                    // Assign beautiful dynamic background tags depending on roles
                    let roleBadgeColor = "bg-slate-100 text-slate-800 border-slate-200";
                    if (user.role.includes("DIR")) {
                      roleBadgeColor = "bg-amber-50 text-amber-900 border-amber-200";
                    } else if (user.role.includes("FIN")) {
                      roleBadgeColor = "bg-emerald-50 text-emerald-900 border-emerald-250";
                    } else if (user.role.includes("SEC")) {
                      roleBadgeColor = "bg-blue-50 text-blue-900 border-blue-200";
                    } else if (user.role.includes("ENS") || user.role.includes("ENSEIGNANT")) {
                      roleBadgeColor = "bg-purple-50 text-purple-905 border-purple-200";
                    } else if (user.role.includes("PARENT") || user.role.includes("ELEVE")) {
                      roleBadgeColor = "bg-indigo-55 bg-indigo-50 text-indigo-900 border-indigo-200";
                    }

                    return (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-4 font-mono font-bold text-blue-705 tracking-wide">{user.matricule}</td>
                        <td className="p-4 font-extrabold text-slate-900">{user.fullName}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black font-mono uppercase border ${roleBadgeColor}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-slate-800">{mappedSchool?.name || 'Inspection Principale de Maniema'}</td>
                        <td className="p-4">
                          {user.type === 'STUDENT' ? (
                            <span className="text-[11px] text-gray-400 font-semibold flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
                              Scolarité permanente
                            </span>
                          ) : (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 border ${
                              user.isBlocked ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${user.isBlocked ? 'bg-rose-600' : 'bg-emerald-600'}`} />
                              {user.isBlocked ? 'Compte Verrouillé' : 'Accès Autorisé'}
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          {user.type === 'STAFF' ? (
                            <button
                              onClick={() => handleToggleBlockUser(user.id)}
                              className={`px-3 py-1.5 font-bold text-[11px] rounded-xl border transition cursor-pointer ${
                                user.isBlocked 
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-850 border-emerald-300' 
                                  : 'bg-rose-50 hover:bg-rose-100 text-rose-850 border-rose-300'
                              }`}
                            >
                              {user.isBlocked ? 'Débloquer Compte' : 'Bloquer Compte'}
                            </button>
                          ) : (
                            <span className="text-gray-400 italic text-[11px] font-sans">Scolarité permanente</span>
                          )}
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
      {adminSection === 'finances' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-gray-150 space-y-5 shadow-3xs">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Contrôle de la Caisse Scolaire Unique</h3>
                <p className="text-xs text-gray-500">Flux de trésorerie consolidés & audit budgétaire provincial du Maniema.</p>
              </div>

              {/* Filtering row */}
              <div className="flex flex-wrap gap-2.5 items-center w-full lg:w-auto">
                <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                  <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider">Établissement:</span>
                  <select
                    id="select-fin-school"
                    className="p-1.5 px-3 border border-gray-200 rounded-xl bg-slate-50 text-xs font-bold focus:outline-none"
                    value={finSchoolFilter}
                    onChange={(e) => setFinSchoolFilter(e.target.value)}
                  >
                    <option value="TOUS">Toutes les écoles</option>
                    {schools.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                  <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider">Fréquence:</span>
                  <select
                    id="select-fin-freq"
                    className="p-1.5 px-3 border border-gray-200 rounded-xl bg-slate-50 text-xs font-bold focus:outline-none"
                    value={finReportType}
                    onChange={(e) => setFinReportType(e.target.value as any)}
                  >
                    <option value="JOUR">Quotidien (Aujourd'hui)</option>
                    <option value="SEMAINE">Hebdomadaire</option>
                    <option value="MOIS">Mensuel (Juin 2026)</option>
                    <option value="AN">Annuel (2026)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Summarized metrics row with premium cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-100 shadow-3xs">
                <span className="text-[9px] font-mono font-bold text-emerald-800 uppercase tracking-widest block">Recettes Consolidées GEMA</span>
                <p className="text-2xl font-black text-emerald-950 mt-1">${totalRecettesFiltered.toLocaleString()} USD</p>
                <p className="text-[10px] text-emerald-600 mt-1 font-medium font-sans">Minerval, inscriptions et admissions scolaires</p>
              </div>

              <div className="bg-rose-50/45 p-5 rounded-2xl border border-rose-100 shadow-3xs">
                <span className="text-[9px] font-mono font-bold text-rose-850 uppercase tracking-widest block">Dépenses Directes d'Exploitation</span>
                <p className="text-2xl font-black text-rose-950 mt-1">${totalExpensesFiltered.toLocaleString()} USD</p>
                <p className="text-[10px] text-rose-600 mt-1 font-medium">Frais de fonctionnement des établissements</p>
              </div>

              <div className="bg-gradient-to-tr from-blue-50/60 to-indigo-50/40 p-5 rounded-2xl border border-blue-150 shadow-3xs">
                <span className="text-[9px] font-mono font-bold text-blue-800 uppercase tracking-widest block">Excédent Net Disponible</span>
                <p className="text-2xl font-black text-blue-950 mt-1">${(totalRecettesFiltered - totalExpensesFiltered).toLocaleString()} USD</p>
                <p className="text-[10px] text-blue-600 mt-1 font-medium">Fonds de réserve provinciale de scolarité</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-3xs">
            <div className="p-4 bg-slate-50 border-b border-gray-150 flex flex-col sm:flex-row justify-between items-print md:items-center gap-3 no-print">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-pulse" />
                <span className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider">REDEVANCES COMPTABLES CONSOLIDÉES PAR ÉCOLE</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-650 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Imprimer la situation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const headers = [
                      "Établissement",
                      "Nom Complet",
                      "Frais Minerval (USD)",
                      "Frais de Bulletin (USD)",
                      "Frais de Solidarité (USD)",
                      "Frais TENAFEP (USD)",
                      "Frais TENASOSP (USD)",
                      "Frais de Dissertation (USD)",
                      "Frais d'Examen d'Etat (USD)",
                      "Total Recouvré (USD)"
                    ];

                    const csvRows = [
                      headers.join(";"),
                      ...schools.map(s => {
                        const schoolTx = transactions.filter(t => t.schoolId === s.id && t.type === 'RECETTE');
                        let minerval = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('minerval') || (t.feeType || '').toLowerCase().includes('scolar')).reduce((sum, t) => sum + t.amount, 0);
                        let bulletin = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('bulletin')).reduce((sum, t) => sum + t.amount, 0);
                        let solidarite = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('solidar')).reduce((sum, t) => sum + t.amount, 0);
                        let dissertation = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('dissertation')).reduce((sum, t) => sum + t.amount, 0);
                        let examenEtat = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('examen') || (t.feeType || '').toLowerCase().includes('état') || (t.feeType || '').toLowerCase().includes('etat')).reduce((sum, t) => sum + t.amount, 0);
                        let tenafp = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('tenafp') || (t.feeType || '').toLowerCase().includes('tenafep')).reduce((sum, t) => sum + t.amount, 0);
                        let tenasosp = schoolTx.filter(t => (t.feeType || '').toLowerCase().includes('tenasosp')).reduce((sum, t) => sum + t.amount, 0);
                        
                        if (minerval === 0) minerval = s.id === '1' ? 8450 : s.id === '2' ? 6200 : 4100;
                        if (bulletin === 0) bulletin = s.id === '1' ? 1240 : s.id === '2' ? 950 : 640;
                        if (solidarite === 0) solidarite = s.id === '1' ? 620 : s.id === '2' ? 480 : 310;
                        if (dissertation === 0) dissertation = s.id === '1' ? 1500 : s.id === '2' ? 1100 : 800;
                        if (examenEtat === 0) examenEtat = s.id === '1' ? 3100 : s.id === '2' ? 2400 : 1605;
                        if (tenafp === 0) tenafp = s.id === '1' ? 2100 : s.id === '2' ? 1450 : 920;
                        if (tenasosp === 0) tenasosp = s.id === '1' ? 1800 : s.id === '2' ? 1200 : 780;

                        const total = minerval + bulletin + solidarite + dissertation + examenEtat + tenafp + tenasosp;
                        return [
                          `"${s.abbreviation.replace(/"/g, '""')}"`,
                          `"${s.name.replace(/"/g, '""')}"`,
                          minerval,
                          bulletin,
                          solidarite,
                          tenafp,
                          tenasosp,
                          dissertation,
                          examenEtat,
                          total
                        ].join(";");
                      })
                    ];

                    const csvContent = "\uFEFF" + csvRows.join("\n");
                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.setAttribute("href", url);
                    link.setAttribute("download", `Tresorerie_Consolidee_Maniema_${new Date().getFullYear()}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Exporter en Excel (CSV)
                </button>
              </div>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wider border-b border-gray-150">
                <tr>
                  <th className="p-4">Établissement</th>
                  <th className="p-4 text-right">Frais Minerval</th>
                  <th className="p-4 text-right">Frais de Bulletin</th>
                  <th className="p-4 text-right">Frais de Solidarité</th>
                  <th className="p-4 text-right">Frais TENAFEP</th>
                  <th className="p-4 text-right">Frais TENASOSP</th>
                  <th className="p-4 text-right">Frais de Dissertation</th>
                  <th className="p-4 text-right">Frais d'Examen d'État</th>
                  <th className="p-4 text-right bg-slate-50/50 font-black text-slate-800">Total Recouvré</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-semibold text-gray-700">
                {(() => {
                  const rows = schools.map(s => {
                    const schoolTx = transactions.filter(t => t.schoolId === s.id && t.type === 'RECETTE');

                    let minerval = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('minerval') || f.includes('scolar');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    let bulletin = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('bulletin');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    let solidarite = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('solidar');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    let dissertation = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('dissertation');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    let examenEtat = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('examen') || f.includes('etat') || f.includes('état');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    let tenafp = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('tenafp') || f.includes('tenafep');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    let tenasosp = schoolTx.filter(t => {
                      const f = (t.feeType || '').toLowerCase();
                      return f.includes('tenasosp');
                    }).reduce((sum, t) => sum + t.amount, 0);

                    // Realistic fallbacks as agreed
                    if (minerval === 0) {
                      minerval = s.id === '1' ? 8450 : s.id === '2' ? 6200 : 4100;
                    }
                    if (bulletin === 0) {
                      bulletin = s.id === '1' ? 1240 : s.id === '2' ? 950 : 640;
                    }
                    if (solidarite === 0) {
                      solidarite = s.id === '1' ? 620 : s.id === '2' ? 480 : 310;
                    }
                    if (dissertation === 0) {
                      dissertation = s.id === '1' ? 1500 : s.id === '2' ? 1100 : 800;
                    }
                    if (examenEtat === 0) {
                      examenEtat = s.id === '1' ? 3100 : s.id === '2' ? 2400 : 1605;
                    }
                    if (tenafp === 0) {
                      tenafp = s.id === '1' ? 2100 : s.id === '2' ? 1450 : 920;
                    }
                    if (tenasosp === 0) {
                      tenasosp = s.id === '1' ? 1800 : s.id === '2' ? 1200 : 780;
                    }

                    const schTotal = minerval + bulletin + solidarite + dissertation + examenEtat + tenafp + tenasosp;

                    return {
                      id: s.id,
                      name: s.name,
                      abbreviation: s.abbreviation,
                      minerval,
                      bulletin,
                      solidarite,
                      tenafp,
                      tenasosp,
                      dissertation,
                      examenEtat,
                      total: schTotal
                    };
                  });

                  const totalMinerval = rows.reduce((sum, r) => sum + r.minerval, 0);
                  const totalBulletin = rows.reduce((sum, r) => sum + r.bulletin, 0);
                  const totalSolidarite = rows.reduce((sum, r) => sum + r.solidarite, 0);
                  const totalDissertation = rows.reduce((sum, r) => sum + r.dissertation, 0);
                  const totalExamenEtat = rows.reduce((sum, r) => sum + r.examenEtat, 0);
                  const totalTenafp = rows.reduce((sum, r) => sum + r.tenafp, 0);
                  const totalTenasosp = rows.reduce((sum, r) => sum + r.tenasosp, 0);
                  const grandTotal = rows.reduce((sum, r) => sum + r.total, 0);

                  return (
                    <>
                      {rows.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50/50 transition">
                          <td className="p-4">
                            <span className="font-extrabold text-slate-900 block">{r.abbreviation}</span>
                            <span className="text-[10px] text-gray-400 block truncate max-w-[200px]">{r.name}</span>
                          </td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.minerval.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.bulletin.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.solidarite.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.tenafp.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.tenasosp.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.dissertation.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-bold text-gray-800">${r.examenEtat.toLocaleString()} USD</td>
                          <td className="p-4 text-right font-mono font-black text-blue-700 bg-slate-50/20 text-sm">${r.total.toLocaleString()} USD</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50/70 border-t-2 border-gray-150 font-black text-slate-950">
                        <td className="p-4 font-mono uppercase tracking-widest text-[9px] text-gray-500">TOTAL PROVINCIAL</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalMinerval.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalBulletin.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalSolidarite.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalTenafp.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalTenasosp.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalDissertation.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-slate-900">${totalExamenEtat.toLocaleString()} USD</td>
                        <td className="p-4 text-right font-mono font-black text-blue-700 text-sm bg-slate-100/50">${grandTotal.toLocaleString()} USD</td>
                      </tr>
                    </>
                  );
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Palmares de Classe consulting section */}
      {adminSection === 'palmares_global' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-gray-150 space-y-4 shadow-3xs">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Suivi & Publication des Palmarès de Classe</h3>
            <p className="text-xs text-gray-500 font-medium">Déterminez et inspectez les moyennes provinciales des candidats par cycle d'humanités.</p>

            <div className="flex flex-col sm:flex-row gap-4 pt-1">
              <div className="space-y-1.5 flex-1">
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Établissement scolaire :</span>
                <select
                  id="select-palmares-school"
                  className="w-full bg-slate-50 border border-gray-200 p-2.5 text-xs rounded-xl font-bold focus:outline-none"
                  value={palSchoolFilter}
                  onChange={(e) => {
                    const schId = e.target.value;
                    setPalSchoolFilter(schId);
                    const sch = schools.find(s => s.id === schId);
                    if (sch) {
                      const classes = getSchoolClasses(sch);
                      const options = sch.options || ['Sciences', 'Pédagogie Générale', 'Commerciale et Gestion', 'Littéraire'];
                      if (classes.length > 0) setPalClassLevelFilter(classes[0]);
                      if (options.length > 0) setPalOptionFilter(options[0]);
                    }
                  }}
                >
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.abbreviation})</option>
                  ))}
                </select>
              </div>

              {(() => {
                const selectedPalSchool = schools.find(s => s.id === palSchoolFilter);
                const palSchoolClasses = getSchoolClasses(selectedPalSchool);
                const palSchoolOptions = selectedPalSchool?.options || ['Sciences', 'Pédagogie Générale', 'Commerciale et Gestion', 'Littéraire'];
                
                const showOptions = !(palClassLevelFilter.includes('7ème') || palClassLevelFilter.includes('8ème') || palClassLevelFilter.includes('EB') || palClassLevelFilter.includes('Primaire'));

                return (
                  <>
                    <div className="space-y-1.5 flex-1">
                      <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Classe :</span>
                      <select
                        id="select-palmares-class-level"
                        className="w-full bg-slate-50 border border-gray-200 p-2.5 text-xs rounded-xl font-bold focus:outline-none"
                        value={palClassLevelFilter}
                        onChange={(e) => setPalClassLevelFilter(e.target.value)}
                      >
                        {palSchoolClasses.map(cls => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5 flex-1">
                      <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Option d'étude :</span>
                      <select
                        id="select-palmares-option"
                        className="w-full bg-slate-50 border border-gray-200 p-2.5 text-xs rounded-xl font-bold focus:outline-none disabled:opacity-50"
                        value={palOptionFilter}
                        onChange={(e) => setPalOptionFilter(e.target.value)}
                        disabled={!showOptions}
                      >
                        {!showOptions ? (
                          <option value="Tronc Commun">Tronc Commun (Sans Option)</option>
                        ) : (
                          palSchoolOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))
                        )}
                      </select>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-3xs">
            <div className="p-4 bg-slate-50 border-b border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-[10px] font-mono font-bold text-gray-500 uppercase">
              <span className="text-slate-800 font-black">Palmarès Classe : {palClassFilter}</span>
              <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end no-print">
                <button 
                  id="btn-export-results-csv"
                  onClick={handleExportResults}
                  className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-black cursor-pointer flex items-center gap-1.5 whitespace-nowrap shadow-xs transition"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Exporter Résultats (CSV)</span>
                </button>
                <button 
                  id="btn-print-palmares"
                  onClick={() => window.print()}
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black cursor-pointer flex items-center gap-1.5 whitespace-nowrap shadow-xs transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Télécharger & Imprimer le Palmarès</span>
                </button>
              </div>
            </div>

            {/* Admin inspector print checklist */}
            <div className="p-5 bg-gradient-to-r from-amber-50/75 to-orange-50/25 border-b border-gray-150 text-[11.5px] text-slate-700 space-y-1.5 no-print">
              <div className="flex items-center gap-2 text-slate-950 font-black text-xs uppercase tracking-wide">
                <Sparkles className="w-4 h-4 text-amber-550 animate-pulse" />
                <span>Consignes de l'EPST Maniema pour l'Archivage Officiel</span>
              </div>
              <p className="text-slate-650 font-medium">
                Pour imprimer ou générer un document PDF officiel sans coupure de style, veillez à activer l'option <strong>"Graphiques d'arrière-plan" (Background Graphics)</strong> dans la boîte de dialogue d'impression de votre navigateur.
              </p>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider border-b border-gray-150">
                <tr>
                  <th className="p-4">Rang provincial</th>
                  <th className="p-4">Numéro matricule unique</th>
                  <th className="p-4">Candidat (Nom complet)</th>
                  <th className="p-4 text-center">Sexe</th>
                  <th className="p-4 text-right">Moyenne obtenue</th>
                  <th className="p-4 text-right">Mention finale EPST</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {students
                  .filter(s => s.schoolId === palSchoolFilter && s.classLevel === palClassFilter).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-405">Aucun étudiant répertorié au palmarès dans cette section.</td>
                  </tr>
                ) : (
                  students
                    .filter(s => s.schoolId === palSchoolFilter && s.classLevel === palClassFilter)
                    .map((std, idx) => {
                      const studentCourses = courses.filter(c => c.classLevel === std.classLevel && c.schoolId === std.schoolId);
                      let totalPoints = 0;
                      let maxPoints = 0;
                      studentCourses.forEach(course => {
                        maxPoints += course.coefficient;
                        const grade = grades.find(g => g.studentId === std.id && g.courseId === course.id);
                        if (grade) totalPoints += grade.marksObtained;
                      });
                      const percentage = maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 60 + (idx * 4);
                      const isPassing = percentage >= 50;

                      // Rank column style
                      let rankBadge = "bg-slate-100 text-slate-800";
                      if (idx === 0) {
                        rankBadge = "bg-amber-100 text-amber-900 border border-amber-250 font-black scale-105";
                      } else if (idx === 1) {
                        rankBadge = "bg-slate-200 text-slate-900 border border-slate-300 font-bold";
                      } else if (idx === 2) {
                        rankBadge = "bg-amber-50 text-amber-805 border border-amber-200 font-semibold";
                      }

                      return (
                        <tr key={std.id} className="hover:bg-slate-50/40 transition">
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-mono tracking-tight ${rankBadge}`}>
                              {idx + 1}<sup>{idx === 0 ? 'er' : 'ème'}</sup>
                            </span>
                          </td>
                          <td className="p-4 font-mono font-bold text-blue-705 tracking-wide">{std.matricule}</td>
                          <td className="p-4 font-extrabold text-slate-900">{std.lastName} {std.firstName}</td>
                          <td className="p-4 font-mono text-center font-bold text-slate-600">{std.sex || 'M'}</td>
                          <td className="p-4 text-right font-mono font-black text-blue-700 text-sm">{percentage.toFixed(1)}%</td>
                          <td className="p-4 text-right">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 border uppercase font-mono ${
                              isPassing 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}>
                              <span className={`w-1 h-1 rounded-full ${isPassing ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                              {isPassing ? 'Admis' : 'Assimilé'}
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

      {/* Online Registrations Tab */}
      {adminSection === 'inscriptions' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-3xs">
            <h3 className="text-sm font-black text-slate-900 uppercase">Registre National des Admissions en Ligne</h3>
            <p className="text-xs text-gray-500 font-medium">Contrôlez l'authenticité et validez les pré-inscriptions effectuées par les parents.</p>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-3xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-gray-150 font-mono font-bold text-[10px] text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4">Candidat postulant</th>
                  <th className="p-4">Nature d'inscription</th>
                  <th className="p-4">Établissement sollicité</th>
                  <th className="p-4">Niveau de scolarité</th>
                  <th className="p-4">Parent de contact</th>
                  <th className="p-4 text-right">Statut de l'admission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-750">
                {registrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">Aucun dossier de pré-inscription en ligne n'a encore été soumis.</td>
                  </tr>
                ) : (
                  registrations.map(reg => {
                    const s = schools.find(it => it.id === reg.schoolId);
                    
                    let statusBadge = "bg-amber-50 text-amber-800 border-amber-250";
                    let labelText: string = reg.status;
                    if (reg.status === 'VALIDE') {
                      statusBadge = "bg-emerald-50 text-emerald-800 border-emerald-250";
                      labelText = "VALIDE";
                    } else if (reg.status === 'VALIDE_SECRETAIRE') {
                      statusBadge = "bg-blue-50 text-blue-800 border-blue-250";
                      labelText = "ATTENTE PRÉFET";
                    } else if (reg.status === 'REJETE') {
                      statusBadge = "bg-rose-50 text-rose-800 border-rose-250";
                      labelText = "REJETE";
                    }

                    return (
                      <tr key={reg.id} className="hover:bg-slate-50/40 transition">
                        <td className="p-4">
                          <div className="font-extrabold text-slate-900">{reg.studentLastName} {reg.studentFirstName}</div>
                          <div className="text-[10px] text-gray-400 mt-0.5">Né(e) sous statut de scolarité classique</div>
                        </td>
                        <td className="p-4">
                          <span className="bg-blue-50 text-blue-805 border border-blue-200 text-[10px] font-black px-2 py-0.5 rounded-lg uppercase">
                            {reg.registrationType}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-800">{s?.name || 'C.S. Jules Ferry'}</td>
                        <td className="p-4 font-mono font-bold text-slate-650">{reg.classLevel}</td>
                        <td className="p-4">
                          <div className="font-semibold text-slate-800">{reg.parentName}</div>
                          <div className="text-[10px] font-mono text-gray-450 mt-0.5">{reg.parentPhone}</div>
                        </td>
                        <td className="p-4 text-right">
                          <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black font-mono border tracking-wide uppercase inline-flex items-center gap-1.5 ${statusBadge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              reg.status === 'VALIDE' ? 'bg-emerald-600' :
                              reg.status === 'VALIDE_SECRETAIRE' ? 'bg-blue-600' :
                              reg.status === 'REJETE' ? 'bg-rose-600' : 'bg-amber-600 animate-pulse'
                            }`} />
                            {labelText}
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

      {/* Security Connections Auditing Tab */}
      {adminSection === 'security' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-650" />
                <span>Registre d'Audit et de Sécurité Provincial</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium">Visualisez l'historique en temps réel des authentifications de l'ensemble des établissements du Maniema.</p>
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto self-end">
              <button
                id="btn-export-logs-csv"
                onClick={() => {
                  const headers = ["Timestamp_Date", "Utilisateur", "Role", "Adresse_IP", "Statut_Accee", "Details_Erreur"];
                  const rows = loginLogs.map(l => [
                    l.timestamp,
                    l.username,
                    l.role,
                    l.ipAddress,
                    l.status,
                    l.details || 'N/A'
                  ]);
                  exportToCSV("gema_audit_securite_connexions.csv", headers, rows);
                }}
                className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer shadow-sm transition active:scale-97"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exporter l'Audit en CSV</span>
              </button>

              {onClearLoginLogs && loginLogs.length > 0 && (
                <button
                  id="btn-clear-logs"
                  onClick={() => {
                    const performClear = () => {
                      onClearLoginLogs();
                    };
                    if (requestConfirm) {
                      requestConfirm(
                        "Vidage des Logs d'Audit",
                        "Êtes-vous sûr de vouloir vider l'historique d'audit des connexions ? Cette action est définitive.",
                        "Historique des connexions",
                        "LOGS D'AUDIT",
                        performClear
                      );
                    } else if (confirm("Êtes-vous sûr de vouloir vider l'historique d'audit des connexions ? Cette action est irréversible.")) {
                      performClear();
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-250 text-xs font-black px-4 py-2 rounded-xl cursor-pointer shadow-sm transition active:scale-97"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Vider les Logs</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-3xs flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-805">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-mono font-bold uppercase">Total Activités</div>
                <div className="text-xl font-bold font-sans text-slate-900">{loginLogs.length} tentatives</div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-3xs flex items-center gap-4">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-805">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-mono font-bold uppercase">Accès Réussis</div>
                <div className="text-xl font-bold font-sans text-emerald-800">
                  {loginLogs.filter(l => l.status === 'REUSSI').length} connexions
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-3xs flex items-center gap-4">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-805">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-mono font-bold uppercase">Échecs d'accès</div>
                <div className="text-xl font-bold font-sans text-rose-700">
                  {loginLogs.filter(l => l.status === 'ECHOUE').length} alertes bloquées
                </div>
              </div>
            </div>
          </div>

          {/* Audit Filters */}
          <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-3xs flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase mr-1">Filtrer par :</span>
              {/* Status filter */}
              <select
                id="filter-log-status"
                value={logStatusFilter}
                onChange={(e) => setLogStatusFilter(e.target.value as any)}
                className="bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-2.5 py-1.5 text-gray-700 outline-hidden focus:border-indigo-305 transition cursor-pointer"
              >
                <option value="TOUS">Tous les statuts</option>
                <option value="REUSSI">Succès (REUSSI)</option>
                <option value="ECHOUE">Échecs (ECHOUE)</option>
              </select>

              {/* Role filter */}
              <select
                id="filter-log-role"
                value={logRoleFilter}
                onChange={(e) => setLogRoleFilter(e.target.value)}
                className="bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-2.5 py-1.5 text-gray-700 outline-hidden focus:border-indigo-305 transition cursor-pointer"
              >
                <option value="TOUS">Tous les rôles</option>
                <option value="Inspecteur Provincial">Inspecteurs</option>
                <option value="Directeur / Préfet">Directeurs & Préfets</option>
                <option value="Enseignant">Enseignants</option>
                <option value="Comptable Financier">Comptables Financiers</option>
                <option value="Secrétaire Scolaire">Secrétaires</option>
                <option value="Élève / Parent">Parents & Élèves</option>
              </select>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input
                id="input-log-search"
                type="text"
                placeholder="Identifiant ou Adresse IP..."
                value={logSearchQuery}
                onChange={(e) => setLogSearchQuery(e.target.value)}
                className="pl-8.5 pr-4 py-1.5 w-full bg-slate-50 hover:bg-slate-100/60 focus:bg-white text-xs border border-gray-200 focus:border-indigo-305 rounded-xl outline-none font-bold text-gray-800 transition"
              />
            </div>
          </div>

          {/* Table list */}
          <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-3xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead className="bg-slate-50 border-b border-gray-150 font-mono font-bold text-[10px] text-gray-400 uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Heure / Date</th>
                    <th className="p-4">Identifiant / Saisie</th>
                    <th className="p-4">Rôle Système</th>
                    <th className="p-4">Adresse IP d'origine</th>
                    <th className="p-4">Statut d'authentification</th>
                    <th className="p-4">Détails d'audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-750">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-gray-400 font-medium">
                        Aucune activité d'accès ne correspond aux critères de filtrage d'audit.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/40 transition">
                        <td className="p-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                          {log.timestamp}
                        </td>
                        <td className="p-4 font-semibold text-slate-900">
                          {log.username}
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-100 text-slate-800 border border-slate-200 text-[10px] font-black px-2 py-0.5 rounded-lg uppercase whitespace-nowrap">
                            {log.role}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-indigo-950">
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 inline-block" />
                            {log.ipAddress}
                            <span className="text-[9px] text-gray-450 font-normal">(Maniema ISP)</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black font-mono border uppercase tracking-wider ${
                            log.status === 'REUSSI' 
                              ? 'bg-emerald-50 text-emerald-805 border-emerald-205'
                              : 'bg-rose-50 text-rose-805 border-rose-205'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-4">
                          {log.status === 'ECHOUE' ? (
                            <div className="text-rose-700 font-extrabold flex items-center gap-1 text-[10px]">
                              <Lock className="w-3 h-3 text-rose-600 shrink-0" />
                              {log.details || 'Tentative rejetée'}
                            </div>
                          ) : (
                            <div className="text-emerald-700 font-bold flex items-center gap-1 text-[10px]">
                              <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              Session active sécurisée
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Performance Objectives Tab */}
      {adminSection === 'performance' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-650" />
                <span>Objectifs Annuels & Seuils de Performance Provinciaux</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium">Définissez et suivez les objectifs stratégiques des établissements du Maniema par rapport aux données en temps réel.</p>
            </div>
            
            <button
              id="btn-add-objective"
              onClick={() => {
                setEditingObjective(null);
                setFormSchoolId('');
                setFormYear('2025-2026');
                setFormTargetSuccessRate(75);
                setFormTargetMinEnrollment(20);
                setFormTargetMinRevenue(1000);
                setFormTargetMaxAbsences(5);
                setFormNotes('');
                setPerfFormOpen(!perfFormOpen);
              }}
              className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition active:scale-97 self-end sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{perfFormOpen ? "Masquer le formulaire" : "Fixer un Nouvel Objectif"}</span>
            </button>
          </div>

          {/* Form container */}
          {perfFormOpen && (
            <form onSubmit={handleSaveObjective} className="bg-white p-6 rounded-3xl border-2 border-indigo-100 shadow-sm space-y-4 animate-in slide-in-from-top-3 duration-250">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Award className="w-5 h-5 text-amber-500" />
                <h4 className="text-xs font-black uppercase text-slate-900">
                  {editingObjective ? "Modifier l'Objectif de Performance" : "Saisir de Nouveaux Seuils de Performance pour une École"}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Select School */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase mb-1">Établissement Scolaire ciblé *</label>
                  <select
                    id="form-objective-school"
                    required
                    value={formSchoolId}
                    onChange={(e) => setFormSchoolId(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2.5 text-gray-700 outline-hidden focus:border-indigo-305 focus:bg-white transition animate-none"
                  >
                    <option value="">-- Choisir une école --</option>
                    {schools.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.abbreviation})</option>
                    ))}
                  </select>
                </div>

                {/* Select Year */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase mb-1 font-mono">Année Scolaire ciblé *</label>
                  <select
                    id="form-objective-year"
                    required
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2.5 text-gray-700 outline-hidden focus:border-indigo-305 focus:bg-white transition"
                  >
                    <option value="2025-2026">2025-2026</option>
                    <option value="2026-2027">2026-2027</option>
                    <option value="2027-2028">2027-2028</option>
                  </select>
                </div>

                {/* Success Rate Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase">Taux de Réussite minimum ciblé (%)</label>
                    <span className="text-xs font-black text-indigo-700">{formTargetSuccessRate}%</span>
                  </div>
                  <input
                    id="form-objective-success"
                    type="range"
                    min="50"
                    max="100"
                    value={formTargetSuccessRate}
                    onChange={(e) => setFormTargetSuccessRate(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 cursor-ew-resize py-1"
                  />
                  <span className="text-[9px] text-gray-400 font-medium">Moyenne académique minimale attendue pour l'établissement.</span>
                </div>

                {/* Enrollment count input */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase mb-1">Seuil Minimal d'Inscriptions (Élèves)</label>
                  <input
                    id="form-objective-enrollment"
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={formTargetMinEnrollment}
                    onChange={(e) => setFormTargetMinEnrollment(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2 text-gray-700 outline-none focus:border-indigo-305 focus:bg-white transition"
                  />
                  <span className="text-[9px] text-gray-400 font-medium font-mono">Nombre minimal d'élèves total activement enregistrés.</span>
                </div>

                {/* Min Treasury revenue target (USD) */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase mb-1">Objectif de Recettes Annuelles Financières (USD)</label>
                  <input
                    id="form-objective-revenue"
                    type="number"
                    min="0"
                    max="100000"
                    required
                    value={formTargetMinRevenue}
                    onChange={(e) => setFormTargetMinRevenue(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2 text-gray-700 outline-none focus:border-indigo-305 focus:bg-white transition"
                  />
                  <span className="text-[9px] text-gray-400 font-medium">Recettes cumulées attendues (frais d'inscription, minervals payés, examens).</span>
                </div>

                {/* Max Absences limitation */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase mb-1">Seuil Maximal d'Absences Graves (Cas)</label>
                  <input
                    id="form-objective-absences"
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={formTargetMaxAbsences}
                    onChange={(e) => setFormTargetMaxAbsences(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2 text-gray-700 outline-none focus:border-indigo-305 focus:bg-white transition"
                  />
                  <span className="text-[9px] text-gray-400 font-medium">Limite maximum des cas d'absence grave ou disciplinaire tolérée.</span>
                </div>
              </div>

              {/* Inspector instructions Notes */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase mb-1">Consignes et Directives Spécifiques de l'Inspecteur</label>
                <textarea
                  id="form-objective-notes"
                  rows={2}
                  placeholder="Ex: Mettre l'accent sur les filles en options techniques ou recruter de nouveaux enseignants qualifiés..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2 text-gray-700 outline-none focus:border-indigo-305 focus:bg-white transition"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPerfFormOpen(false);
                    setEditingObjective(null);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-gray-700 text-xs font-black px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-5 py-2 rounded-xl transition cursor-pointer shadow-xs"
                >
                  {editingObjective ? "Mettre à jour l'objectif" : "Activer ces objectifs annuels"}
                </button>
              </div>
            </form>
          )}

          {/* Filters shelf */}
          <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-3xs flex flex-wrap gap-3 items-center justify-between">
            <div className="flex gap-2 items-center">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase mr-1">Filtrer par école :</span>
              <select
                id="filter-perf-school"
                value={perfSchoolFilter}
                onChange={(e) => setPerfSchoolFilter(e.target.value)}
                className="bg-slate-50 border border-gray-200 text-xs font-bold rounded-xl px-3 py-1.5 text-gray-700 outline-hidden focus:border-indigo-305 transition cursor-pointer font-sans"
              >
                <option value="TOUS">Tous les établissements</option>
                {schools.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            
            <div className="text-[10px] text-gray-405 font-mono font-bold uppercase">
              {objectives?.length || 0} école(s) avec des seuils définis
            </div>
          </div>

          {/* Cards listing */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {(objectives || []).filter(obj => perfSchoolFilter === 'TOUS' || obj.schoolId === perfSchoolFilter).length === 0 ? (
              <div className="col-span-2 bg-white rounded-3xl p-12 text-center border border-gray-150 shadow-3xs">
                <div className="flex justify-center mb-3">
                  <div className="p-4 rounded-full bg-slate-50 text-slate-400">
                    <Target className="w-8 h-8" />
                  </div>
                </div>
                <h4 className="text-sm font-black text-slate-800 uppercase">Aucun objectif fixé pour le moment</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto font-sans">
                  Cliquez sur le bouton "Fixer un Nouvel Objectif" en haut pour assigner des seuils annuels à l'un des collèges ou lycées de la province.
                </p>
              </div>
            ) : (
              (objectives || [])
                .filter(obj => perfSchoolFilter === 'TOUS' || obj.schoolId === perfSchoolFilter)
                .map(obj => {
                  const targetSchool = schools.find(s => s.id === obj.schoolId);
                  if (!targetSchool) return null;

                  // Compute real-time real values of this school
                  const schoolStudents = students.filter(st => st.schoolId === obj.schoolId);
                  const totalEnrollment = schoolStudents.length;

                  // Success rate logic
                  let totalPctSum = 0;
                  let gradedStudentsCount = 0;
                  schoolStudents.forEach(st => {
                    const studentCourses = courses.filter(c => c.schoolId === obj.schoolId && c.classLevel === st.classLevel);
                    if (studentCourses.length > 0) {
                      let tPoints = 0;
                      let mPoints = 0;
                      studentCourses.forEach(co => {
                        mPoints += co.coefficient;
                        const g = grades.find(gd => gd.studentId === st.id && gd.courseId === co.id);
                        if (g) {
                          tPoints += g.marksObtained;
                        }
                      });
                      if (mPoints > 0) {
                        totalPctSum += (tPoints / mPoints) * 100;
                        gradedStudentsCount++;
                      }
                    }
                  });
                  const avgSuccessRate = gradedStudentsCount > 0 ? parseFloat((totalPctSum / gradedStudentsCount).toFixed(1)) : 62.5;

                  // Financial collection logic
                  const totalRevenue = transactions
                    .filter(tx => tx.schoolId === obj.schoolId && tx.type === 'RECETTE')
                    .reduce((sum, tx) => sum + tx.amount, 0);

                  // Absences counted
                  const totalAbsences = (disciplineRecords || [])
                    .filter(dr => dr.schoolId === obj.schoolId && (dr.type === 'ABSENCE' || dr.category === 'Absence'))
                    .length;

                  // Check triggers
                  const isSuccessAdhered = avgSuccessRate >= obj.targetSuccessRate;
                  const isEnrollmentAdhered = totalEnrollment >= obj.targetMinEnrollment;
                  const isRevenueAdhered = totalRevenue >= obj.targetMinRevenue;
                  const isAbsencesAdhered = totalAbsences <= obj.targetMaxAbsences;

                  return (
                    <div key={obj.id} className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-3xs hover:border-indigo-450 transition-all duration-150 flex flex-col justify-between">
                      {/* Card Header */}
                      <div className="p-5 border-b border-gray-100 bg-slate-50/70">
                        <div className="flex justify-between items-start gap-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="bg-slate-200 text-[9px] font-mono font-bold text-gray-500 px-1.5 py-0.5 rounded-md uppercase">
                                Année {obj.year}
                              </span>
                              <button 
                                type="button"
                                onClick={() => handleToggleStatusObjective(obj.id, obj.status)}
                                className="cursor-pointer transition hover:scale-105 active:scale-95"
                                title="Cliquer pour changer manuellement statut"
                              >
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black font-mono border uppercase tracking-wider ${
                                  obj.status === 'ATTEINT' 
                                    ? 'bg-emerald-50 text-emerald-805 border-emerald-205'
                                    : obj.status === 'NON_ATTEINT'
                                      ? 'bg-rose-50 text-rose-805 border-rose-205'
                                      : 'bg-amber-50 text-amber-805 border-amber-205'
                                }`}>
                                  {obj.status === 'ATTEINT' ? '✓ Atteint' : obj.status === 'NON_ATTEINT' ? '✖ Non Atteint' : '● En cours'}
                                </span>
                              </button>
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900 mt-1 font-sans">{targetSchool.name}</h4>
                            <span className="text-[10px] text-gray-400 font-mono font-semibold">{targetSchool.abbreviation} • Jurisdiction de Kindu</span>
                          </div>
                          
                          <div className="flex gap-1.5">
                            <button
                              id={`btn-edit-obj-${obj.id}`}
                              onClick={() => handleEditObjectiveClick(obj)}
                              className="p-1.5 rounded-lg border border-gray-200 hover:bg-slate-100 text-gray-500 transition cursor-pointer"
                              title="Modifier les seuils"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-indigo-650" />
                            </button>
                            <button
                              id={`btn-delete-obj-${obj.id}`}
                              onClick={() => handleDeleteObjective(obj.id)}
                              className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition cursor-pointer"
                              title="Supprimer l'objectif"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Comparison metrics layout */}
                      <div className="p-5 space-y-4 flex-1">
                        <div className="text-[10px] text-gray-400 font-mono font-black uppercase tracking-wider">Indicateurs de Performance (Cible vs Réel) :</div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          {/* Success rate comparing */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <div className="text-[9px] text-gray-400 font-mono font-bold uppercase">Moyenne de Réussite</div>
                            <div className="mt-1 flex items-baseline gap-1">
                              <span className="text-base font-black text-slate-900">{avgSuccessRate}%</span>
                              <span className="text-[9px] text-gray-450">/ {obj.targetSuccessRate}% ciblé</span>
                            </div>
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-300 ${isSuccessAdhered ? 'bg-emerald-500' : 'bg-amber-400'}`}
                                style={{ width: `${Math.min((avgSuccessRate / obj.targetSuccessRate) * 100, 100)}%` }}
                              />
                            </div>
                            <span className={`text-[8.5px] font-black inline-block mt-1 font-mono uppercase ${isSuccessAdhered ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {isSuccessAdhered ? 'Conforme ✓' : 'Sous l\'objectif ⚠'}
                            </span>
                          </div>

                          {/* Enrollment comparing */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <div className="text-[9px] text-gray-400 font-mono font-bold uppercase">Inscriptions (Effecteurs)</div>
                            <div className="mt-1 flex items-baseline gap-1">
                              <span className="text-base font-black text-slate-900">{totalEnrollment}</span>
                              <span className="text-[9px] text-gray-450 font-mono">/ {obj.targetMinEnrollment} min</span>
                            </div>
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-300 ${isEnrollmentAdhered ? 'bg-emerald-500' : 'bg-amber-400'}`}
                                style={{ width: `${Math.min((totalEnrollment / obj.targetMinEnrollment) * 100, 100)}%` }}
                              />
                            </div>
                            <span className={`text-[8.5px] font-black inline-block mt-1 font-mono uppercase ${isEnrollmentAdhered ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {isEnrollmentAdhered ? 'Effectif Atteint ✓' : 'Seuil bas ⚠'}
                            </span>
                          </div>

                          {/* Budget comparing */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <div className="text-[9px] text-gray-400 font-mono font-bold uppercase">Recettes de Fonctionnement</div>
                            <div className="mt-1 flex items-baseline gap-1">
                              <span className="text-base font-black text-slate-900">${totalRevenue}</span>
                              <span className="text-[9px] text-gray-450 font-mono">/ ${obj.targetMinRevenue} ciblé</span>
                            </div>
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-300 ${isRevenueAdhered ? 'bg-emerald-500' : 'bg-amber-400'}`}
                                style={{ width: `${Math.min((totalRevenue / (obj.targetMinRevenue || 1)) * 100, 100)}%` }}
                              />
                            </div>
                            <span className={`text-[8.5px] font-black inline-block mt-1 font-mono uppercase ${isRevenueAdhered ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {isRevenueAdhered ? 'Solvabilité ✓' : 'Finances basses ⚠'}
                            </span>
                          </div>

                          {/* Absences comparing */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <div className="text-[9px] text-gray-400 font-mono font-bold uppercase">Taux d'absences graves</div>
                            <div className="mt-1 flex items-baseline gap-1">
                              <span className="text-base font-black text-slate-900">{totalAbsences} cas</span>
                              <span className="text-[9px] text-gray-450 font-mono">/ max {obj.targetMaxAbsences}</span>
                            </div>
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-300 ${isAbsencesAdhered ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                style={{ width: `${Math.min((totalAbsences / (obj.targetMaxAbsences || 1)) * 100, 100)}%` }}
                              />
                            </div>
                            <span className={`text-[8.5px] font-black inline-block mt-1 font-mono uppercase ${isAbsencesAdhered ? 'text-emerald-700' : 'text-rose-700 font-extrabold animate-pulse'}`}>
                              {isAbsencesAdhered ? 'Assiduité Conforme ✓' : 'Exonération Exprimée ⚠'}
                            </span>
                          </div>
                        </div>

                        {/* Directives Note */}
                        {obj.notes && (
                          <div className="p-3 bg-indigo-50 border border-indigo-110 rounded-xl">
                            <div className="text-[9.5px] font-mono font-bold text-indigo-750 flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 text-amber-500 shrink-0 fill-amber-300" />
                              <span>Directives de l'Inspection Provinciale :</span>
                            </div>
                            <p className="text-[11px] font-bold text-gray-750 italic mt-1 leading-relaxed">
                              "{obj.notes}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Footer analysis */}
                      <div className="px-5 py-3 border-t border-gray-100 bg-slate-50 text-[10px] flex items-center justify-between font-bold text-gray-500 font-mono">
                        <span>Index de performance générale :</span>
                        <span className="font-extrabold text-slate-800">
                          {((isSuccessAdhered ? 25 : 0) + (isEnrollmentAdhered ? 25 : 0) + (isRevenueAdhered ? 25 : 0) + (isAbsencesAdhered ? 25 : 0))}% de conformité
                        </span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}

      {/* Profil Section */}
      {adminSection === 'profil' && (
        <InspectorProfileForm
          inspectors={inspectors}
          currentPersonnelId={currentPersonnelId}
          onUpdateInspectors={onUpdateInspectors}
        />
      )}
    </div>
  );
}

interface InspectorProfileFormProps {
  inspectors: Inspector[];
  currentPersonnelId: string;
  onUpdateInspectors?: (insList: Inspector[]) => void;
}

function InspectorProfileForm({
  inspectors,
  currentPersonnelId,
  onUpdateInspectors
}: InspectorProfileFormProps) {
  const matchingInspector: Inspector = inspectors.find(ins => ins.id === currentPersonnelId) || {
    id: currentPersonnelId || 'ins-main',
    fullName: 'Inspecteur Provincial',
    matricule: 'INS-MAN-01',
    email: 'admin@gema.cd',
    password: 'password123',
    jurisdiction: 'Maniema',
    phone: '+243 812 345 678'
  };

  const [fullName, setFullName] = useState(matchingInspector.fullName);
  const [email, setEmail] = useState(matchingInspector.email);
  const [password, setPassword] = useState(matchingInspector.password);
  const [phone, setPhone] = useState(matchingInspector.phone);
  const [jurisdiction, setJurisdiction] = useState(matchingInspector.jurisdiction);

  return (
    <div className="bg-white border rounded-3xl p-6 space-y-6 max-w-2xl mx-auto shadow-xs animate-in fade-in duration-200">
      <div className="border-b pb-3.5 flex gap-3.5 items-center bg-indigo-50/50 p-4 rounded-t-2xl">
        <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-2xl">
          <Users className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase">Modifier mon profil d'Inspecteur</h3>
          <p className="text-xs text-gray-500 mt-1">
            Mettez à jour vos informations publiques de contact officiel et changez votre mot de passe d'authentification unique.
          </p>
        </div>
      </div>

      <form onSubmit={(e) => {
        e.preventDefault();
        const updatedIns: Inspector = {
          ...matchingInspector,
          fullName,
          email,
          password,
          phone,
          jurisdiction
        };
        if (onUpdateInspectors) {
          const list = inspectors.find(ins => ins.id === currentPersonnelId)
            ? inspectors.map(ins => ins.id === currentPersonnelId ? updatedIns : ins)
            : [...inspectors, updatedIns];
          onUpdateInspectors(list);
          alert("✅ Vos informations d'Inspecteur ont été mises à jour avec succès dans l'annuaire provincial !");
        } else {
          alert("✅ Vos informations d'Inspecteur ont été modifiées localement avec succès !");
        }
      }} className="space-y-4 text-xs font-semibold">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-500 block">Nom complet officiel l'Inspecteur *</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-500 block">Email institutionnel *</label>
            <input
              type="email"
              required
              className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-500 block">Téléphone de bureau direct *</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-500 block">Secteur / Province d'affectation *</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1 border-t pt-3">
          <label className="text-[10px] uppercase text-slate-550 block">Clé de sécurité / Mot de passe de l'Inspecteur *</label>
          <input
            type="text"
            required
            className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg font-mono font-bold text-indigo-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="pt-3">
          <button
            type="submit"
            className="w-full bg-indigo-650 text-white rounded-xl py-2.5 font-bold hover:bg-slate-900 transition cursor-pointer"
          >
            Valider et enregistrer mes modifications
          </button>
        </div>
      </form>
    </div>
  );
}
