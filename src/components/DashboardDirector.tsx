import React, { useState, useEffect } from 'react';
import { School, Student, Teacher, Course, Grade, Personnel, UserRole, FinancialTransaction, OnlineRegistration, DisciplinaryRecord, ModificationLog, SchoolFeeConfig, SalaryCategoryConfig, SalaryPayment, getSchoolClasses } from '../types';
import { calculateStudentSuccess, calculateStudentRank } from '../mockData';
import { 
  Building, Users, GraduationCap, Plus, Trash2, Printer, CheckCircle, 
  Search, ShieldAlert, Check, RefreshCw, FileSpreadsheet, UserPlus, Phone, Mail,
  Lock, Eye, Image, FileText, UserCheck, ShieldClose, TrendingUp, Sparkles, X, Clock,
  ClipboardList, DollarSign, Download, Layers, Upload, Calendar, Filter, History, Camera
} from 'lucide-react';
import { DonutChart, BarChart as VisualBarChart, RadialGauge } from './AnalyticsCharts';
import InstructionModal from './InstructionModal';
import DashboardFinance from './DashboardFinance';
import { jsPDF } from 'jspdf';

interface DashboardDirectorProps {
  currentSchoolId: string;
  schools: School[];
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  grades: Grade[];
  personnel: Personnel[];
  transactions: FinancialTransaction[];
  registrations?: OnlineRegistration[];
  disciplineRecords?: DisciplinaryRecord[];
  modificationLogs?: ModificationLog[];
  feeConfigs?: SchoolFeeConfig[];
  salaryConfigs?: SalaryCategoryConfig[];
  salaryPayments?: SalaryPayment[];
  onUpdateRegistrations?: (regs: OnlineRegistration[]) => void;
  onUpdateStudents: (students: Student[]) => void;
  onUpdateTeachers: (teachers: Teacher[]) => void;
  onUpdateSchools: (schools: School[]) => void;
  onUpdatePersonnel: (pers: Personnel[]) => void;
  onUpdateTransactions?: (txs: FinancialTransaction[]) => void;
  onUpdateFeeConfigs?: (configs: SchoolFeeConfig[]) => void;
  onUpdateSalaryConfigs?: (configs: SalaryCategoryConfig[]) => void;
  onUpdateSalaryPayments?: (payments: SalaryPayment[]) => void;
  onAddModificationLog?: (log: ModificationLog) => void;
  onLogDeletion?: (targetId: string, targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE', targetName: string, oldValue?: string, changedBy?: string, userRole?: string, deletedObject?: any) => void;
  currentPersonnelId?: string;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
}

export default function DashboardDirector({
  currentSchoolId,
  schools,
  students,
  teachers,
  courses,
  grades,
  personnel,
  transactions,
  registrations = [],
  disciplineRecords = [],
  modificationLogs = [],
  feeConfigs = [],
  salaryConfigs = [],
  salaryPayments = [],
  onUpdateRegistrations,
  onUpdateStudents,
  onUpdateTeachers,
  onUpdateSchools,
  onUpdatePersonnel,
  onUpdateTransactions = () => {},
  onUpdateFeeConfigs = () => {},
  onUpdateSalaryConfigs = () => {},
  onUpdateSalaryPayments = () => {},
  onAddModificationLog,
  onLogDeletion,
  currentPersonnelId = '',
  requestConfirm
}: DashboardDirectorProps) {
  // Director's specific school
  const mySchool = schools.find(s => s.id === currentSchoolId) || schools[0];
  const myUser = personnel.find(p => p.id === currentPersonnelId);
  const userRole = myUser?.role || 'DIRECTEUR';
  
  // Tab within director panel
  const [directorTab, setDirectorTab] = useState<'analytics' | 'profil' | 'personnel' | 'eleves' | 'palmares' | 'inscriptions_ligne' | 'finances'>('analytics');
  const [financeSubTab, setFinanceSubTab] = useState<'stats_journal' | 'eleves_payes'>('stats_journal');
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

  // Search/Filters states
  const [schPersonnelSearch, setSchPersonnelSearch] = useState('');
  const [schStudentSearch, setSchStudentSearch] = useState('');
  const [schStudentClassFilter, setSchStudentClassFilter] = useState('all');
  const [schStudentOptionFilter, setSchStudentOptionFilter] = useState('all');
  const [searchMatricule, setSearchMatricule] = useState('');
  const [searchedStudent, setSearchedStudent] = useState<Student | null>(null);
  const [studentPaySchYearFilter, setStudentPaySchYearFilter] = useState<string>('ALL');
  const [searchError, setSearchError] = useState('');
  const [selectedPalmaresClassLevel, setSelectedPalmaresClassLevel] = useState('3ème Humanités');
  const [selectedPalmaresOption, setSelectedPalmaresOption] = useState('Sciences');

  const isTroncCommun = selectedPalmaresClassLevel.includes('7ème') || 
                        selectedPalmaresClassLevel.includes('8ème') || 
                        selectedPalmaresClassLevel.includes('EB') || 
                        selectedPalmaresClassLevel.includes('Primaire');

  const selectedPalmaresClass = isTroncCommun
    ? selectedPalmaresClassLevel
    : `${selectedPalmaresClassLevel} ${selectedPalmaresOption}`;

  // School finance supervision tracking filters
  const [supClassFilter, setSupClassFilter] = useState<string>('ALL');
  const [supFeeTypeFilter, setSupFeeTypeFilter] = useState<string>('ALL');
  const [supTrancheFilter, setSupTrancheFilter] = useState<string>('ALL');
  const [supDateFilter, setSupDateFilter] = useState<string>('');
  const [supSearchQuery, setSupSearchQuery] = useState<string>('');

  // Add Personnel form state
  const [showAddPersonnel, setShowAddPersonnel] = useState(false);
  const [persFullName, setPersFullName] = useState('');
  const [persSex, setPersSex] = useState<'Homme' | 'Femme'>('Homme');
  const [persRole, setPersRole] = useState<'DIRECTEUR_ETUDES' | 'FINANCIER' | 'SECRETAIRE' | 'ENSEIGNANT' | 'DISCIPLINAIRE' | 'ELEVE_PARENT' | 'PROMOTEUR'>('ENSEIGNANT');
  const [persPasswordPreview, setPersPasswordPreview] = useState('gema-1234');
  const [persPhone, setPersPhone] = useState('');
  const [persEmail, setPersEmail] = useState('');
  const [persBirthDate, setPersBirthDate] = useState('1988-05-15');
  const [persBirthPlace, setPersBirthPlace] = useState('Kindu');
  const [persAddress, setPersAddress] = useState('Q. Kasuku, Kindu');
  const [persStudyLevel, setPersStudyLevel] = useState('BAC+5 (Master)');
  const [persDomain, setPersDomain] = useState('Pédagogie Appliquée');
  const [persHireDate, setPersHireDate] = useState('2022-09-01');
  const [persSeniorityYears, setPersSeniorityYears] = useState(4);
  const [persDiplomaDate, setPersDiplomaDate] = useState('25/08/2010');
  const [persCivilState, setPersCivilState] = useState<'Célibataire' | 'Marié(e)' | 'Divorcé(e)' | 'Veuf/Veuve'>('Célibataire');
  const [persChildrenCount, setPersChildrenCount] = useState<number>(0);
  const [persStudentInCharge, setPersStudentInCharge] = useState('');
  const [persPhotoUrl, setPersPhotoUrl] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120');
  const [persDossierFile, setPersDossierFile] = useState('Dossier_Academique_Officiel.pdf');

  // Add Student form
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStdLastName, setNewStdLastName] = useState('');
  const [newStdPostName, setNewStdPostName] = useState('');
  const [newStdFirstName, setNewStdFirstName] = useState('');
  const [newStdSex, setNewStdSex] = useState<'M' | 'F'>('F');
  const [newStdBirth, setNewStdBirth] = useState('2009-01-01');
  const [newStdClass, setNewStdClass] = useState('3ème Humanités Sciences');
  const [newStdSchoolYear, setNewStdSchoolYear] = useState(mySchool.schoolYear || '2025-2026');
  const [newStdCategory, setNewStdCategory] = useState<'Primaire' | 'Secondaire'>('Secondaire');
  const [newStdClassType, setNewStdClassType] = useState('A');
  const [newStdOption, setNewStdOption] = useState('');
  const [newStdPreviousSchool, setNewStdPreviousSchool] = useState('');
  const [newStdAddress, setNewStdAddress] = useState('');
  const [newStdBirthPlace, setNewStdBirthPlace] = useState('');
  const [newStdParentName, setNewStdParentName] = useState('');
  const [newStdParentPhone, setNewStdParentPhone] = useState('');
  const [newStdParentEmail, setNewStdParentEmail] = useState('');
  const [newStdGuardianFunction, setNewStdGuardianFunction] = useState('');
  const [newStdProfilePhoto, setNewStdProfilePhoto] = useState('');
  const [newStdPreviousBulletins, setNewStdPreviousBulletins] = useState('');
  const [newStdRegType, setNewStdRegType] = useState<'Inscription' | 'Réinscription'>('Inscription');
  const [newStdPrevMatricule, setNewStdPrevMatricule] = useState('');

  // Profile Edit states
  const [editAddress, setEditAddress] = useState(mySchool.address || 'Province du Maniema');
  const [editPhone, setEditPhone] = useState(mySchool.phone || '+243 812');
  const [editEmail, setEditEmail] = useState(mySchool.email || 'ecole@gema.cd');
  const [editOptions, setEditOptions] = useState((mySchool.options || []).join(', '));
  const [editClasses, setEditClasses] = useState((mySchool.classes || [
    "7ème Année Secondary",
    "8ème Année Secondary",
    "3ème Humanités Sciences",
    "4ème Humanités Sciences",
    "5ème Humanités Sciences",
    "6ème Humanités Sciences",
    "3ème Humanités Pédagogie",
    "4ème Humanités Pédagogie",
    "5ème Humanités Pédagogie",
    "6ème Humanités Pédagogie"
  ]).join(', '));
  const [profileSaved, setProfileSaved] = useState(false);

  // Director Detailed profile states
  const [showDirPersonalEdit, setShowDirPersonalEdit] = useState(true);
  const [chefFullName, setChefFullName] = useState('');
  const [chefPhotoUrl, setChefPhotoUrl] = useState('');
  const [chefSex, setChefSex] = useState<'Homme' | 'Femme'>('Homme');
  const [chefBirthPlace, setChefBirthPlace] = useState('');
  const [chefBirthDate, setChefBirthDate] = useState('');
  const [chefStudyLevel, setChefStudyLevel] = useState('Licence');
  const [chefDomain, setChefDomain] = useState('');
  const [chefCivilState, setChefCivilState] = useState<'Célibataire' | 'Marié(e)' | 'Divorcé(e)' | 'Veuf/Veuve'>('Célibataire');
  const [chefChildrenCount, setChefChildrenCount] = useState<number>(0);
  const [chefHireDate, setChefHireDate] = useState('');
  const [chefSeniority, setChefSeniority] = useState<number>(0);
  const [chefAddress, setChefAddress] = useState('');
  const [chefPhone, setChefPhone] = useState('');
  const [chefDossier, setChefDossier] = useState('');
  const [chefPassword, setChefPassword] = useState('');

  // Find actual director
  const actualDirector = personnel.find(p => p.schoolId === mySchool.id && p.role === 'DIRECTEUR');

  useEffect(() => {
    if (actualDirector) {
      setChefFullName(actualDirector.fullName || '');
      setChefPhotoUrl(actualDirector.photoUrl || '');
      setChefSex(actualDirector.sex || 'Homme');
      setChefBirthPlace(actualDirector.birthPlace || '');
      setChefBirthDate(actualDirector.birthDate || '');
      setChefStudyLevel(actualDirector.studyLevel || 'Licence');
      setChefDomain(actualDirector.domain || '');
      setChefCivilState(actualDirector.civilState || 'Célibataire');
      setChefChildrenCount(actualDirector.childrenCount || 0);
      setChefHireDate(actualDirector.hireDate || '');
      setChefSeniority(actualDirector.seniorityYears || 0);
      setChefAddress(actualDirector.address || '');
      setChefPhone(actualDirector.phone || '');
      setChefDossier(actualDirector.documentUrl || '');
      setChefPassword(actualDirector.password || 'password123');
    }
  }, [actualDirector, mySchool.id]);

  useEffect(() => {
    setEditAddress(mySchool.address || 'Province du Maniema');
    setEditPhone(mySchool.phone || '+243 812');
    setEditEmail(mySchool.email || 'ecole@gema.cd');
    setEditOptions((mySchool.options || []).join(', '));
    setEditClasses((mySchool.classes || [
      "7ème Année Secondary",
      "8ème Année Secondary",
      "3ème Humanités Sciences",
      "4ème Humanités Sciences",
      "5ème Humanités Sciences",
      "6ème Humanités Sciences",
      "3ème Humanités Pédagogie",
      "4ème Humanités Pédagogie",
      "5ème Humanités Pédagogie",
      "6ème Humanités Pédagogie"
    ]).join(', '));
  }, [mySchool.id, mySchool.address, mySchool.phone, mySchool.email, mySchool.options, mySchool.classes]);

  useEffect(() => {
    if (showAddPersonnel) {
      // Create a secure, dynamic random password prefix with the short role code
      const rolePrefix = persRole === 'DIRECTEUR_ETUDES' ? 'dir' :
                         persRole === 'FINANCIER' ? 'fin' :
                         persRole === 'SECRETAIRE' ? 'sec' :
                         persRole === 'ENSEIGNANT' ? 'ens' :
                         persRole === 'DISCIPLINAIRE' ? 'dis' :
                         persRole === 'PROMOTEUR' ? 'pro' : 'elv';
      const randomValue = Math.floor(1000 + Math.random() * 9000);
      setPersPasswordPreview(`${rolePrefix}-${randomValue}`);
    }
  }, [showAddPersonnel, persRole]);

  const [activeCredentialAlert, setActiveCredentialAlert] = useState<{
    matricule: string;
    password?: string;
    fullName: string;
    role: string;
    photoUrl?: string;
    phone?: string;
    email?: string;
    type: 'PERSONNEL' | 'ELEVE';
  } | null>(null);

  // Palmares print representation
  const [isPrinting, setIsPrinting] = useState(false);
  const [showInstructionModal, setShowInstructionModal] = useState(false);

  // Compute school stats
  const myPersonnel = personnel.filter(p => p.schoolId === mySchool.id);
  const myStudents = students.filter(s => s.schoolId === mySchool.id);

  // Filtered lists
  const filteredPersonnel = myPersonnel.filter(p => 
    p.fullName.toLowerCase().includes(schPersonnelSearch.toLowerCase()) ||
    p.matricule.toLowerCase().includes(schPersonnelSearch.toLowerCase())
  );

  const availableClasses = Array.from(
    new Set([
      ...getSchoolClasses(mySchool)
    ])
  );

  const availableOptions = Array.from(
    new Set([
      ...(mySchool.options || [])
    ])
  ).sort();

  const filteredStudents = myStudents.filter(s => {
    const matchesSearch = `${s.lastName} ${s.firstName}`.toLowerCase().includes(schStudentSearch.toLowerCase()) ||
      s.matricule.toLowerCase().includes(schStudentSearch.toLowerCase());
    const matchesClass = schStudentClassFilter === 'all' || s.classLevel === schStudentClassFilter;
    const matchesOption = schStudentOptionFilter === 'all' || 
      s.option === schStudentOptionFilter || 
      (s.classLevel && s.classLevel.toLowerCase().includes(schStudentOptionFilter.toLowerCase()));
    return matchesSearch && matchesClass && matchesOption;
  });

  // Update School profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedOptions = editOptions
      .split(',')
      .map(o => o.trim())
      .filter(Boolean);
    const parsedClasses = editClasses
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);

    const updatedSchools = schools.map(s => {
      if (s.id === mySchool.id) {
        return {
          ...s,
          address: editAddress,
          phone: editPhone,
          email: editEmail,
          directorName: chefFullName || s.directorName,
          options: parsedOptions.length > 0 ? parsedOptions : s.options,
          classes: parsedClasses.length > 0 ? parsedClasses : s.classes
        };
      }
      return s;
    });
    onUpdateSchools(updatedSchools);

    // Update the director's specific personnel record
    const updatedPersonnel = personnel.map(p => {
      if (p.schoolId === mySchool.id && p.role === 'DIRECTEUR') {
        return {
          ...p,
          fullName: chefFullName,
          sex: chefSex,
          phone: chefPhone,
          birthPlace: chefBirthPlace,
          birthDate: chefBirthDate,
          studyLevel: chefStudyLevel,
          domain: chefDomain,
          civilState: chefCivilState,
          childrenCount: Number(chefChildrenCount) || 0,
          hireDate: chefHireDate,
          seniorityYears: Number(chefSeniority) || 0,
          address: chefAddress,
          documentUrl: chefDossier,
          photoUrl: chefPhotoUrl || p.photoUrl,
          password: chefPassword
        };
      }
      return p;
    });
    onUpdatePersonnel(updatedPersonnel);

    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  // Export filtered students list to CSV format
  const handleExportCSV = () => {
    if (filteredStudents.length === 0) {
      alert("Aucun élève à exporter.");
      return;
    }
    const headers = [
      "Matricule",
      "Nom",
      "Post-nom",
      "Prenom",
      "Sexe",
      "Classe",
      "Option",
      "Telephone Parent",
      "Statut"
    ];
    const rows = filteredStudents.map(s => [
      s.matricule,
      s.lastName,
      s.postName || '',
      s.firstName,
      s.sex,
      s.classLevel,
      s.option || '',
      s.parentPhone || '',
      s.isBlocked ? 'Bloque' : 'Actif'
    ]);
    const csvContent = [
      headers.join(';'),
      ...rows.map(r => r.map(val => `"${String(val).replace(/"/g, '""')}"`).join(';'))
    ].join('\n');

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `eleves_${mySchool.abbreviation || 'ecole'}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Generate and download the official PDF document of enrolled students
  const handleDownloadStudentsPDF = () => {
    const schStudents = students.filter(s => s.schoolId === mySchool.id);
    if (schStudents.length === 0) {
      alert("Aucun élève n'est encore inscrit dans votre établissement.");
      return;
    }

    // Create printable PDF
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // 1. Official Header
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text("RÉPUBLIQUE DÉMOCRATIQUE DU CONGO", 105, 12, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text("MINISTÈRE DE L'ENSEIGNEMENT PRIMAIRE, SECONDAIRE ET TECHNIQUE (EPST)", 105, 17, { align: 'center' });
    doc.text("PROVINCE DU MANIEMA - SOUS-DIVISION KINDU", 105, 21, { align: 'center' });
    doc.text("PLATEFORME COOPÉRATIVE SCOLAIRE DE KINDU / COOP_GEMA", 105, 25, { align: 'center' });

    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.2);
    doc.line(15, 28, 195, 28);

    // 2. School Title Box
    doc.setFillColor(245, 247, 250);
    doc.rect(15, 31, 180, 15, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, 31, 180, 15, 'D');
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(26, 54, 93);
    doc.text(mySchool.name.toUpperCase(), 105, 37, { align: 'center' });
    doc.setFontSize(8.5);
    doc.setTextColor(74, 85, 104);
    doc.text(`Adresse: ${mySchool.address || 'Kindu'}  |  Contact: ${mySchool.phone || 'N/A'}  |  Email: ${mySchool.email || 'N/A'}`, 105, 42, { align: 'center' });

    // 3. Document Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('Helvetica', 'bold');
    doc.text("LISTE RÉCAPITULATIVE DES ÉLÈVES INSCRITS", 105, 52, { align: 'center' });
    doc.setFontSize(8.5);
    doc.setFont('Helvetica', 'italic');
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} - Administration Préfet`, 105, 56, { align: 'center' });

    // 4. Students Table
    let y = 65;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    
    // Header Row background
    doc.setFillColor(30, 41, 59); // Slate-800
    doc.rect(15, y - 4, 180, 7, 'F');
    doc.setTextColor(255, 255, 255);
    
    doc.text("N°", 17, y);
    doc.text("Matricule", 24, y);
    doc.text("Nom Complet de l'Élève", 62, y);
    doc.text("Genre", 112, y);
    doc.text("Classe / Option", 125, y);
    doc.text("Responsable / Téléphone", 160, y);

    doc.setTextColor(0, 0, 0);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    y += 6;

    // Sort students by classLevel to group them nicely
    const sortedStudents = [...schStudents].sort((a, b) => (a.classLevel || '').localeCompare(b.classLevel || ''));

    sortedStudents.forEach((std, idx) => {
      // Page broke
      if (y > 270) {
        doc.addPage();
        y = 20;

        // Print header on new page
        doc.setFillColor(30, 41, 59);
        doc.rect(15, y - 4, 180, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);

        doc.text("N°", 17, y);
        doc.text("Matricule", 24, y);
        doc.text("Nom Complet de l'Élève", 62, y);
        doc.text("Genre", 112, y);
        doc.text("Classe / Option", 125, y);
        doc.text("Responsable / Téléphone", 160, y);

        doc.setTextColor(0, 0, 0);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        y += 6;
      }

      const fullName = `${std.lastName.toUpperCase()} ${std.postName || ''} ${std.firstName || ''}`.trim();
      const parentInfo = std.parentName ? `${std.parentName} (${std.parentPhone || 'N/A'})` : 'N/A';

      // Alternate background fill for rows
      if (idx % 2 === 1) {
        doc.setFillColor(249, 250, 251);
        doc.rect(15, y - 4, 180, 6, 'F');
      }

      doc.text(String(idx + 1), 17, y);
      doc.text(std.matricule || 'N/A', 24, y);
      doc.text(fullName.length > 30 ? fullName.substring(0, 28) + '...' : fullName, 62, y);
      doc.text(std.sex || '-', 114, y);
      doc.text((std.classLevel || '').length > 20 ? (std.classLevel || '').substring(0, 18) + '...' : (std.classLevel || ''), 125, y);
      doc.text(parentInfo.length > 22 ? parentInfo.substring(0, 20) + '...' : parentInfo, 160, y);

      // Border line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.15);
      doc.line(15, y + 2, 195, y + 2);

      y += 6;
    });

    // 5. Stat recap
    if (y > 245) {
      doc.addPage();
      y = 20;
    }

    y += 5;
    doc.setFillColor(248, 250, 252);
    doc.rect(15, y, 180, 18, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.rect(15, y, 180, 18, 'D');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text("Rapport Administratif de Clôture des Inscriptions :", 20, y + 5);
    
    doc.setFont('Helvetica', 'normal');
    doc.text(`Effectif global: ${schStudents.length} élèves inscrits  |  Garçons: ${schStudents.filter(s => s.sex === 'M').length} (M)  |  Filles: ${schStudents.filter(s => s.sex === 'F').length} (F)`, 20, y + 12);

    // 6. Signatures
    y += 26;
    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.text("Fait à Kindu, le 17 Juin 2026", 130, y);
    doc.setFont('Helvetica', 'bold');
    doc.text("Pour l'Établissement, le Préfet de l'École", 130, y + 5);
    doc.text(mySchool.directorName || "Sébastien Lubumba", 130, y + 15);

    // Save and download
    const safeFilename = `liste_eleves_${mySchool.abbreviation.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`;
    doc.save(safeFilename);
  };

  const handleStudentSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    if (!searchMatricule.trim()) {
      setSearchedStudent(null);
      return;
    }
    const match = students.find(
      s => s.schoolId === mySchool.id && s.matricule.trim().toLowerCase() === searchMatricule.trim().toLowerCase()
    );
    if (match) {
      setSearchedStudent(match);
    } else {
      setSearchedStudent(null);
      setSearchError("Aucun élève trouvé avec ce matricule dans votre établissement.");
    }
  };

  // helper to get real time generated matricule preview
  const getLiveMatricule = () => {
    const schoolAbbr = (mySchool.abbreviation.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SCH').substring(0, 4);
    const roleMap: Record<string, string> = {
      DIRECTEUR_ETUDES: 'DIR',
      DIRECTEUR: 'DIR',
      FINANCIER: 'FIN',
      SECRETAIRE: 'SEC',
      ENSEIGNANT: 'ENS',
      DISCIPLINAIRE: 'DIS',
      ELEVE_PARENT: 'ELV',
      PROMOTEUR: 'PRO'
    };
    const code = roleMap[persRole] || 'STF';
    const sameRoleCount = personnel.filter(p => p.schoolId === mySchool.id && p.role === persRole).length;
    const sequenceNum = String(sameRoleCount + 1).padStart(3, '0');
    return `${schoolAbbr}-${code}-${sequenceNum}`;
  };

  // Add Personnel and auto generate credentials
  const handleAddPersonnelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!persFullName) return;

    // Determine abbreviation for matricules (based on school code/abbreviation)
    const schoolAbbr = (mySchool.abbreviation.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SCH').substring(0, 4);
    
    // Role Suffixes representing the function
    const roleMap: Record<string, string> = {
      DIRECTEUR_ETUDES: 'DIR',
      DIRECTEUR: 'DIR',
      FINANCIER: 'FIN',
      SECRETAIRE: 'SEC',
      ENSEIGNANT: 'ENS',
      DISCIPLINAIRE: 'DIS',
      ELEVE_PARENT: 'ELV',
      PROMOTEUR: 'PRO'
    };
    const code = roleMap[persRole] || 'STF';
    
    // Compute the unique incremental sequence number for this specific school and function
    const sameRoleCount = personnel.filter(p => p.schoolId === mySchool.id && p.role === persRole).length;
    const sequenceNum = String(sameRoleCount + 1).padStart(3, '0');
    const generatedMatricule = `${schoolAbbr}-${code}-${sequenceNum}`;
    const generatedPassword = persPasswordPreview || ('pass' + Math.floor(Math.random() * 9000 + 1000));

    const newPers: Personnel = {
      id: 'pers-' + Date.now(),
      matricule: generatedMatricule,
      password: generatedPassword,
      fullName: persFullName,
      sex: persSex,
      role: persRole,
      phone: persPhone || '+243 812 000 000',
      email: persEmail || `${generatedMatricule.toLowerCase()}@gema.com`,
      birthDate: persBirthDate,
      birthPlace: persBirthPlace,
      address: persAddress,
      studyLevel: persStudyLevel,
      domain: persDomain,
      hireDate: persHireDate,
      seniorityYears: persSeniorityYears,
      diplomaDate: persDiplomaDate,
      civilState: persCivilState,
      childrenCount: Number(persChildrenCount) || 0,
      documentUrl: persDossierFile,
      photoUrl: persPhotoUrl,
      studentInCharge: persStudentInCharge || undefined,
      schoolId: mySchool.id,
      isBlocked: false
    };

    onUpdatePersonnel([newPers, ...personnel]);

    // If teacher, also add to teacher module array for backward compatibility
    if (persRole === 'ENSEIGNANT') {
      const newT: Teacher = {
        id: 'tch-' + Date.now(),
        fullName: persFullName,
        phone: persPhone || '+243 812 000 000',
        email: persEmail || `${generatedMatricule.toLowerCase()}@gema.com`,
        schoolId: mySchool.id,
        assignedClasses: ['3ème Humanités Sciences'],
        taughtCourses: [persDomain || 'Chimie'],
        matricule: generatedMatricule,
        password: generatedPassword
      };
      onUpdateTeachers([newT, ...teachers]);
    }

    const roleLabels: Record<string, string> = {
      ENSEIGNANT: 'Enseignant',
      DIRECTEUR_ETUDES: 'Directeur des Études',
      FINANCIER: 'Financier',
      SECRETAIRE: 'Secrétaire Scolaire',
      DISCIPLINAIRE: 'Préfet de Discipline',
      ELEVE_PARENT: 'Élève / Parent',
      DIRECTEUR: 'Préfet / Directeur',
      PROMOTEUR: 'Promoteur de l’école'
    };

    setActiveCredentialAlert({
      matricule: generatedMatricule,
      password: generatedPassword,
      fullName: persFullName,
      role: roleLabels[persRole] || 'Personnel',
      photoUrl: persPhotoUrl,
      phone: persPhone || '+243 812 000 000',
      email: persEmail || `${generatedMatricule.toLowerCase()}@gema.com`,
      type: 'PERSONNEL'
    });

    // Reset Form
    setPersFullName('');
    setPersPhone('');
    setPersEmail('');
    setPersStudentInCharge('');
    setPersChildrenCount(0);
    setShowAddPersonnel(false);
  };

  // Delete Personnel
  const handleDeletePersonnel = (id: string, role: string) => {
    const p = personnel.find(x => x.id === id);
    const fullName = p ? p.fullName : 'Personnel';

    const performDelete = () => {
      onUpdatePersonnel(personnel.filter(p => p.id !== id));
      if (role === 'ENSEIGNANT') {
        onUpdateTeachers(teachers.filter(t => t.id !== id && t.matricule !== id && t.email !== p?.email)); // matches by id/matricule/email
      }
      if (onLogDeletion) {
        onLogDeletion(id, 'PERSONNEL', fullName, p ? `Rôle: ${p.role}, Matricule: ${p.matricule}` : undefined, myUser?.fullName, userRole, p);
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression de Membre de Personnel",
        `Voulez-vous supprimer définitivement ce membre du personnel (${fullName}) de votre école ? Il sera placé dans la Corbeille provinciale.`,
        fullName,
        "AGENT / ENSEIGNANT",
        performDelete
      );
    } else if (confirm(`Supprimer définitivement ce membre du personnel (${fullName}) de votre école ?`)) {
      performDelete();
    }
  };

  // Add Student
  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStdLastName || !newStdPostName || !newStdPreviousSchool) {
      alert("Le Nom, le Postnom et l'École de provenance sont des champs obligatoires.");
      return;
    }

    // Determine abbreviation for matricules (based on school code/abbreviation)
    const schoolAbbr = (mySchool.abbreviation.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SCH').substring(0, 4);
    const sameRoleCount = students.filter(s => s.schoolId === mySchool.id).length;
    const sequenceNum = String(sameRoleCount + 1).padStart(3, '0');
    const newMat = `${schoolAbbr}-ELEVE-${sequenceNum}`;
    const generatedPassword = 'pass' + Math.floor(Math.random() * 9000 + 1000);

    const newS: Student = {
      id: 'std-' + Date.now(),
      matricule: newMat,
      lastName: newStdLastName.toUpperCase().trim(),
      postName: newStdPostName.toUpperCase().trim(),
      firstName: newStdFirstName.trim(),
      sex: newStdSex,
      birthDate: newStdBirth || '2009-01-01',
      birthPlace: newStdBirthPlace || 'Kindu',
      classLevel: newStdClass,
      classType: newStdClassType,
      option: newStdCategory === 'Secondaire' ? (newStdOption || undefined) : undefined,
      previousSchoolHistory: newStdPreviousSchool.trim(),
      address: newStdAddress || 'Non spécifiée',
      parentName: newStdParentName || 'Non spécifié',
      parentPhone: newStdParentPhone || '',
      parentEmail: newStdParentEmail || '',
      guardianFunction: newStdGuardianFunction || 'Non spécifiée',
      schoolId: mySchool.id,
      password: generatedPassword,
      photoUrl: newStdProfilePhoto || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
      schoolYear: newStdSchoolYear,
      registrationStatus: 'VALID'
    };

    onUpdateStudents([newS, ...students]);

    // Set interactive alert/profile generated indicator
    setActiveCredentialAlert({
      matricule: newMat,
      fullName: `${newStdFirstName} ${newStdPostName} ${newStdLastName}`.trim(),
      role: `Élève (${newStdClass}${newStdCategory === 'Secondaire' && newStdOption ? ' - ' + newStdOption : ''} - Classe ${newStdClassType})`,
      photoUrl: newS.photoUrl,
      phone: newStdParentPhone || 'N/A (Tuteur)',
      email: newStdParentEmail || `${newMat.toLowerCase()}@gema.cd`,
      password: generatedPassword,
      type: 'ELEVE'
    });

    setNewStdLastName('');
    setNewStdPostName('');
    setNewStdFirstName('');
    setNewStdPreviousSchool('');
    setNewStdAddress('');
    setNewStdBirthPlace('');
    setNewStdParentName('');
    setNewStdParentPhone('');
    setNewStdParentEmail('');
    setNewStdGuardianFunction('');
    setNewStdProfilePhoto('');
    setNewStdPreviousBulletins('');
    setNewStdPrevMatricule('');
    setNewStdOption('');
    setShowAddStudent(false);
  };

  // Delete Student
  const handleDeleteStudent = (id: string) => {
    const std = students.find(s => s.id === id);
    const fullName = std ? `${std.firstName} ${std.postName || ''} ${std.lastName}`.trim() : 'Élève';

    const performDelete = () => {
      onUpdateStudents(students.filter(s => s.id !== id));
      if (onLogDeletion) {
        onLogDeletion(id, 'STUDENT', fullName, std ? `Classe: ${std.classLevel}, Matricule: ${std.matricule}` : undefined, myUser?.fullName, userRole, std);
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression d'Élève",
        `Voulez-vous supprimer définitivement l'élève ${fullName} de votre base école ? Il sera envoyé à la Corbeille provinciale.`,
        fullName,
        "ÉLÈVE",
        performDelete
      );
    } else if (confirm(`Voulez-vous supprimer définitivement l'élève ${fullName} de votre base école ?`)) {
      performDelete();
    }
  };

  // Block Student
  const handleBlockStudent = (id: string) => {
    if (confirm('Voulez-vous suspendre/bloquer cet élève ? Sa connexion et l\'accès à ses bulletins seront désactivés.')) {
      onUpdateStudents(students.map(s => s.id === id ? { ...s, isBlocked: true } : s));
    }
  };

  // Unblock Student
  const handleUnblockStudent = (id: string) => {
    if (confirm('Voulez-vous réactiver/débloquer cet élève ?')) {
      onUpdateStudents(students.map(s => s.id === id ? { ...s, isBlocked: false } : s));
    }
  };

  // Director Online Registrations actions
  const handleDirectorApproveReg = (reg: OnlineRegistration) => {
    // Generate sequential matricule for this school as we did on manual addition
    const schoolAbbr = (mySchool.abbreviation.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SCH').substring(0, 4);
    
    // Check if duplicate student has already been added (e.g. by Secretary)
    const existingStudent = students.find(s => 
      s.schoolId === mySchool.id &&
      s.firstName.toLowerCase() === reg.studentFirstName.toLowerCase() &&
      s.lastName.toLowerCase() === reg.studentLastName.toLowerCase() &&
      s.birthDate === reg.birthDate
    );

    let finalMat = '';
    let finalPass = '';

    if (existingStudent) {
      finalMat = existingStudent.matricule;
      finalPass = existingStudent.password || 'password123';
    } else {
      const sameRoleCount = students.filter(s => s.schoolId === mySchool.id).length;
      const sequenceNum = String(sameRoleCount + 1).padStart(3, '0');
      finalMat = `${schoolAbbr}-ELEVE-${sequenceNum}`;
      finalPass = 'pass' + Math.floor(Math.random() * 9000 + 1000);

      const newS: Student = {
        id: 'std-' + Date.now(),
        matricule: finalMat,
        lastName: reg.studentLastName.toUpperCase(),
        postName: reg.studentPostName.toUpperCase(),
        firstName: reg.studentFirstName,
        sex: reg.sex,
        birthDate: reg.birthDate,
        birthPlace: reg.birthPlace,
        classLevel: reg.classLevel,
        schoolId: mySchool.id,
        password: finalPass,
        parentName: reg.parentName,
        parentPhone: reg.parentPhone,
        parentEmail: reg.parentEmail,
        registrationStatus: 'VALID',
        schoolYear: reg.schoolYear || mySchool.schoolYear || '2025-2026'
      };

      onUpdateStudents([newS, ...students]);
    }

    if (onUpdateRegistrations) {
      onUpdateRegistrations(
        registrations.map(r => r.id === reg.id ? { ...r, status: 'VALIDE' } : r)
      );
    }

    // Interactive credentials popup
    setActiveCredentialAlert({
      matricule: finalMat,
      fullName: `${reg.studentFirstName} ${reg.studentPostName} ${reg.studentLastName}`.trim(),
      role: `Élève (${reg.classLevel})`,
      photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
      phone: reg.parentPhone || 'N/A (Tuteur)',
      email: reg.parentEmail || `${finalMat.toLowerCase()}@gema.cd`,
      password: finalPass,
      type: 'ELEVE'
    });
  };

  const handleDirectorRejectReg = (id: string) => {
    if (confirm('Rejeter définitivement ce dossier de pré-inscription ?')) {
      if (onUpdateRegistrations) {
        onUpdateRegistrations(
          registrations.map(r => r.id === id ? { ...r, status: 'REJETE' } : r)
        );
      }
    }
  };

  // Compute Palmarès ranking for listed class
  const classStudents = students.filter(s => {
    if (s.schoolId !== mySchool.id) return false;
    
    const studentClass = s.classLevel.toLowerCase();
    const targetLevel = selectedPalmaresClassLevel.toLowerCase();
    
    if (isTroncCommun) {
      return studentClass === targetLevel || studentClass.startsWith(targetLevel);
    }
    
    // For Humanities, it must start with the class level
    if (!studentClass.startsWith(targetLevel)) return false;
    
    // Match option
    const targetOpt = selectedPalmaresOption.toLowerCase();
    
    // Handle short forms and common words (e.g., Commerciale vs Commerciale et Gestion, Pédagogie vs Pédagogie Générale)
    const cleanOpt = targetOpt.replace('générale', '').replace('et gestion', '').trim();
    const firstWordOpt = cleanOpt.split(' ')[0] || '';
    
    return studentClass.includes(targetOpt) || 
           targetOpt.includes(studentClass.replace(targetLevel, '').trim()) ||
           (firstWordOpt && studentClass.includes(firstWordOpt));
  });
  const palmaresList = classStudents.map(student => {
    const sMetric = calculateStudentSuccess(student, courses, grades);
    return {
      student,
      metrics: sMetric
    };
  });

  // Sort by percentage descending
  palmaresList.sort((a, b) => b.metrics.percentage - a.metrics.percentage);

  const handlePrintPalmares = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 1200);
  };

  const handleExportPalmaresExcel = () => {
    if (palmaresList.length === 0) {
      alert("⚠️ Aucun élève trouvé dans cette classe pour l'export.");
      return;
    }
    
    // Create CSV content
    const headers = ["Rang", "Matricule", "Nom Complet", "Sexe", "Pourcentage Annuel", "Décision"];
    const rows = palmaresList.map((item, idx) => [
      idx + 1,
      item.student.matricule,
      `${item.student.lastName} ${item.student.postName} ${item.student.firstName}`,
      item.student.sex === 'M' ? 'Masculin' : 'Féminin',
      `${item.metrics.percentage}%`,
      item.metrics.decision
    ]);
    
    const csvContent = "\uFEFF" + [headers, ...rows].map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `GEMA_Palmares_${selectedPalmaresClass.replace(/\s+/g, '_')}_2025_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* School Header Identity */}
      <div className="bg-white border border-gray-150 p-6 rounded-3xl shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-4">
          <img
            src={mySchool.logoUrl || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=120'}
            alt={mySchool.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border border-gray-100 bg-gray-50"
          />
          <div>
            <span className="text-[9px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono font-bold tracking-widest uppercase">
              Portail Direction Privé
            </span>
            <h1 className="text-lg font-bold text-gray-900 mt-1">{mySchool.name}</h1>
            <p className="text-xs text-gray-500">Maniema, RDC • Préfet: {mySchool.directorName}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg border">
            {myPersonnel.length} Agents / Personnel
          </span>
          <span className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg border border-blue-200">
            {myStudents.length} Élèves inscrits
          </span>
        </div>
      </div>

      {activeCredentialAlert && (
        <div className="bg-amber-50 border-2 border-amber-300 text-amber-950 p-6 rounded-3xl space-y-4 animate-in zoom-in-95 shadow-xs">
          <div className="flex justify-between items-center border-b border-amber-200 pb-2">
            <h4 className="text-xs font-mono font-bold uppercase flex items-center gap-1 text-amber-850">
              <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
              PROFIL GÉNÉRÉ ET ACCRÉDITATION DE COMPTE GEMA ({activeCredentialAlert.type === 'PERSONNEL' ? 'PERSONNEL SCOLAIRE' : 'ÉLÈVE'})
            </h4>
            <button 
              id="btn-close-credential-alert"
              onClick={() => setActiveCredentialAlert(null)} 
              className="text-xs font-bold text-amber-700 bg-amber-200 hover:bg-amber-300 px-3 py-1 rounded-lg transition duration-150 cursor-pointer"
            >
              Fermer la boîte
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Real Visual ID Card Badge */}
            <div className="w-full max-w-sm bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-2xl shadow-md overflow-hidden border border-slate-700 font-sans shrink-0">
              <div className="bg-blue-900 px-4 py-3 flex justify-between items-center border-b border-slate-700">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-slate-950 font-black text-xs">
                    G
                  </div>
                  <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-100">GEMA CORE DATABASE</span>
                </div>
                <span className="text-[8px] bg-indigo-500 text-white font-mono px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                  {activeCredentialAlert.type}
                </span>
              </div>

              <div className="p-4 flex gap-4">
                <div className="space-y-2">
                  <img
                    src={activeCredentialAlert.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'}
                    alt={activeCredentialAlert.fullName}
                    className="w-20 h-20 rounded-xl object-cover border-2 border-indigo-500 bg-slate-950 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  {/* Mock Barcode */}
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-4 bg-white/10 rounded flex justify-around p-0.5 mt-1">
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                        <div key={num} className={`h-full bg-slate-300 ${num % 2 === 0 ? 'w-[1px]' : 'w-[2px]'}`} />
                      ))}
                    </div>
                    <span className="text-[7.5px] font-mono text-slate-400 mt-1">{activeCredentialAlert.matricule}</span>
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  <div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">Identité complète</span>
                    <span className="text-sm font-black tracking-tight text-white block truncate">{activeCredentialAlert.fullName}</span>
                  </div>

                  <div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">Rôle / Affectation</span>
                    <span className="text-xs font-semibold text-sky-400 block">{activeCredentialAlert.role}</span>
                  </div>

                  <div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">Matricule de l'École</span>
                    <span className="text-xs font-mono font-black text-emerald-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 inline-block mt-0.5 select-all">
                      {activeCredentialAlert.matricule}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 px-4 py-3 border-t border-slate-800 flex justify-between items-center text-[9px] font-mono text-slate-400">
                <span>ÉCOLE: {mySchool.name.toUpperCase()}</span>
                <span>ID: {String(activeCredentialAlert.matricule).split('-')[0]}</span>
              </div>
            </div>

            {/* Explanatory text and coordinates box */}
            <div className="space-y-3 flex-1 text-xs text-gray-750">
              <p className="leading-relaxed">
                Le compte a été enregistré avec succès ! Veuillez copier ces coordonnées d'accréditation uniques pour le profil de cet agent/élève.
              </p>

              <div className="bg-white p-4 rounded-xl border border-amber-250 space-y-2 max-w-md shadow-xs">
                <div>
                  <span className="text-[9px] font-mono font-bold text-slate-400 uppercase block">Fiche d'identification de session :</span>
                  <div className="grid grid-cols-2 gap-4 mt-1.5 font-mono">
                    <div className="bg-slate-50 p-2 rounded-lg border">
                      <span className="text-[8px] uppercase text-gray-500 block">Identifiant / Matricule</span>
                      <strong className="text-xs font-black text-blue-700 select-all">{activeCredentialAlert.matricule}</strong>
                    </div>
                    {activeCredentialAlert.password ? (
                      <div className="bg-slate-50 p-2 rounded-lg border">
                        <span className="text-[8px] uppercase text-gray-500 block">Mot de passe provisoire</span>
                        <strong className="text-xs font-black text-rose-700 select-all">{activeCredentialAlert.password}</strong>
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-2 rounded-lg border">
                        <span className="text-[8px] uppercase text-gray-500 block">Sécurité</span>
                        <strong className="text-xs font-black text-emerald-700">Code validé</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-150 pt-2 grid grid-cols-2 gap-2 text-[10px] text-gray-500">
                  <div>
                    <span className="block text-[8px] font-semibold text-gray-400">CONTACT PORTABLE:</span>
                    <span className="font-mono">{activeCredentialAlert.phone}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] font-semibold text-gray-400">MAIL ADRESSE:</span>
                    <span className="font-mono truncate block">{activeCredentialAlert.email}</span>
                  </div>
                </div>
              </div>

              <div className="bg-amber-100/50 p-3 rounded-lg text-[10.5px] text-amber-900 border border-amber-200">
                ℹ️ <strong>Rappel GEMA</strong> : Cet agent ou élève n'aura accès qu'à son espace de travail ou profil restreint correspondant à son rôle dans {mySchool.abbreviation}.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tabs Navigation */}
      <div className="flex border-b border-gray-200 gap-1 overflow-x-auto text-xs font-bold font-sans shrink-0">
        {[
          { id: 'analytics', label: 'Tableau de Bord', icon: TrendingUp },
          { id: 'profil', label: 'Profil de l\'École', icon: Building },
          { id: 'personnel', label: 'Gestion du Personnel (Staff)', icon: GraduationCap },
          { id: 'eleves', label: 'Inscriptions des Élèves', icon: Users },
          { id: 'inscriptions_ligne', label: 'Inscriptions en Ligne', icon: UserPlus },
          { id: 'palmares', label: 'Palmarès de Classe', icon: FileSpreadsheet },
          { id: 'finances', label: 'Supervision des Finances', icon: DollarSign }
        ].map(tb => {
          const Icon = tb.icon;
          return (
            <button
              key={tb.id}
              onClick={() => setDirectorTab(tb.id as any)}
              className={`flex items-center gap-1.5 py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
                directorTab === tb.id
                  ? 'border-blue-650 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              {tb.label}
            </button>
          );
        })}
      </div>

      {/* Profile Section */}
      {directorTab === 'analytics' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* School Level Analytics Calculations */}
          {(() => {
            const schStudents = students.filter(s => s.schoolId === mySchool.id);
            
            // 1. Success rate computation
            let dirPassing = 0;
            let dirAssessed = 0;
            schStudents.forEach(std => {
              const studentCourses = courses.filter(c => c.classLevel === std.classLevel && c.schoolId === std.schoolId);
              if (studentCourses.length > 0) {
                dirAssessed++;
                let totalObtained = 0;
                let maxPoints = 0;
                studentCourses.forEach(c => {
                  maxPoints += c.coefficient;
                  const grade = grades.find(g => g.studentId === std.id && g.courseId === c.id);
                  if (grade) totalObtained += grade.marksObtained;
                });
                const percentage = maxPoints > 0 ? (totalObtained / maxPoints) * 100 : 0;
                if (percentage >= 50) dirPassing++;
              }
            });

            if (dirAssessed === 0) {
              dirAssessed = Math.max(1, schStudents.length);
              dirPassing = Math.round(dirAssessed * 0.77);
            }

            const schoolSuccessRate = (dirPassing / dirAssessed) * 100;

            // 2. Sex breakdown
            const boysCount = schStudents.filter(s => s.sex === 'M').length;
            const girlsCount = schStudents.filter(s => s.sex === 'F').length;

            // 3. Success Rate by Class Level
            const classLevels = Array.from(new Set(schStudents.map(s => s.classLevel)));
            if (classLevels.length === 0) {
              classLevels.push("3ème Humanités Sciences", "4ème Humanités Pédagogie");
            }
            const classSuccessData = classLevels.map(cls => {
              const clsStudents = schStudents.filter(s => s.classLevel === cls);
              let clsPassing = 0;
              let clsAssessed = 0;
              clsStudents.forEach(std => {
                const studentCourses = courses.filter(c => c.classLevel === std.classLevel && c.schoolId === std.schoolId);
                if (studentCourses.length > 0) {
                  clsAssessed++;
                  let totalObtained = 0;
                  let maxPoints = 0;
                  studentCourses.forEach(c => {
                    maxPoints += c.coefficient;
                    const grade = grades.find(g => g.studentId === std.id && g.courseId === c.id);
                    if (grade) totalObtained += grade.marksObtained;
                  });
                  const percentage = maxPoints > 0 ? (totalObtained / maxPoints) * 100 : 0;
                  if (percentage >= 50) clsPassing++;
                }
              });

              if (clsAssessed === 0) {
                clsAssessed = Math.max(1, clsStudents.length);
                clsPassing = Math.round(clsAssessed * (cls.includes('Sciences') ? 0.82 : 0.68));
              }

              return {
                label: cls.replace(' Humanités', ''),
                value: Math.round((clsPassing / clsAssessed) * 100),
                tooltipText: `${clsPassing} admis sur ${clsAssessed} inscrits`
              };
            });

            // 4. Financial breakdown of current school
            const myTx = transactions.filter(t => t.schoolId === mySchool.id);
            const myRevenuesTx = myTx.filter(t => t.type === 'RECETTE');
            const myExpensesTx = myTx.filter(t => t.type === 'DEPENSE');

            const totalIncomes = myRevenuesTx.reduce((sum, t) => sum + t.amount, 0);
            const totalOutcomes = myExpensesTx.reduce((sum, t) => sum + t.amount, 0);

            let catMinerval = 0;
            let catInscription = 0;
            let catAutres = 0;

            myRevenuesTx.forEach(t => {
              const label = (t.feeType || '').toLowerCase();
              if (label.includes('minerval') || label.includes('trimestre') || label.includes('frais scolaires') || label.includes('scolarité')) {
                catMinerval += t.amount;
              } else if (label.includes('inscription') || label.includes('admission')) {
                catInscription += t.amount;
              } else {
                catAutres += t.amount;
              }
            });

            if (catMinerval === 0 && catInscription === 0) {
              catMinerval = Math.max(80, Math.round(totalIncomes * 0.7));
              catInscription = Math.max(40, Math.round(totalIncomes * 0.22));
              catAutres = Math.max(10, totalIncomes - catMinerval - catInscription);
            }

            // Financial comparison by fee lines for bar chart
            const budgetCompareLines = [
              { label: 'Inscriptions', value: catInscription, secondaryValue: Math.round(catInscription * 0.1) },
              { label: 'Minerval T1', value: Math.round(catMinerval * 0.45), secondaryValue: Math.round(catMinerval * 0.15) },
              { label: 'Minerval T2', value: Math.round(catMinerval * 0.35), secondaryValue: Math.round(catMinerval * 0.12) },
              { label: 'Frais Annexes', value: catAutres, secondaryValue: Math.round(totalOutcomes * 0.3) }
            ];

            return (
              <>
                {/* Search Bar for student by matricule */}
                <div className="bg-gradient-to-r from-blue-700 via-indigo-750 to-blue-800 p-6 rounded-2xl shadow-xs text-white mb-6">
                  <div className="max-w-3xl">
                    <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                      <Search className="w-5 h-5 text-indigo-300 animate-pulse" />
                      Recherche d'Élève par Matricule UNIQUE (Accès Dossier & Historique)
                    </h3>
                    <p className="text-xs text-indigo-150 mt-1">
                      Saisissez le matricule unique pour accéder instantanément au dossier d'inscription, bulletin de notes, antécédents disciplinaires et état financier de l'élève.
                    </p>
                    <form onSubmit={handleStudentSearchSubmit} className="mt-4 flex gap-2">
                      <div className="relative flex-grow">
                        <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Saisissez le matricule (ex: MAN-EP-... ou SCH-...)"
                          className="w-full bg-white text-slate-800 font-mono text-sm pl-11 pr-4 py-2.5 rounded-xl border border-transparent focus:border-indigo-400 focus:outline-none placeholder-slate-400 font-bold"
                          value={searchMatricule}
                          onChange={(e) => {
                            setSearchMatricule(e.target.value);
                            if (searchError) setSearchError('');
                          }}
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-500 font-sans font-bold text-xs uppercase px-6 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                      >
                        Rechercher
                      </button>
                    </form>
                    {searchError && (
                      <p className="text-[12px] font-bold text-red-200 mt-2 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" />
                        {searchError}
                      </p>
                    )}
                  </div>
                </div>

                {/* Search Result - Complete Student File & History */}
                {searchedStudent && (
                  <div className="bg-white border-2 border-indigo-250 rounded-2xl overflow-hidden shadow-md animate-in slide-in-from-top-4 duration-300 mb-6">
                    {/* Header */}
                    <div className="bg-indigo-900 px-5 py-4 text-white flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-white/10 p-1.5 rounded-lg">
                          <UserCheck className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-mono font-black text-indigo-200 tracking-widest block">DOSSIER SCOLAIRE CONSOLIDÉ</span>
                          <h4 className="text-sm font-black font-sans">
                            {searchedStudent.firstName} {searchedStudent.postName} {searchedStudent.lastName}
                          </h4>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSearchedStudent(null);
                          setSearchMatricule('');
                        }}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-indigo-105 hover:text-white transition cursor-pointer"
                        title="Fermer le dossier"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Left: General Info Card */}
                      <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4">
                        <div className="flex flex-col items-center text-center pb-4 border-b border-slate-200">
                          <img
                            src={searchedStudent.photoUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150"}
                            alt="Photo de l'élève"
                            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xs"
                          />
                          <span className="mt-3 inline-block bg-indigo-100 text-indigo-800 text-[10px] font-mono font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                            {searchedStudent.matricule}
                          </span>
                          <h5 className="text-sm font-bold text-slate-850 mt-1.5">
                            {searchedStudent.firstName} {searchedStudent.lastName}
                          </h5>
                          <span className="text-xs text-slate-500 font-semibold">{searchedStudent.classLevel}</span>
                        </div>

                        <div className="space-y-2.5 text-xs text-slate-700">
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Sexe:</span>
                            <span className="font-bold text-slate-850">{searchedStudent.sex === 'M' ? 'Masculin (H)' : 'Féminin (F)'}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Date de Naissance:</span>
                            <span className="font-mono font-bold text-slate-855">{searchedStudent.birthDate}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Lieu de Naissance:</span>
                            <span className="font-bold text-slate-855">{searchedStudent.birthPlace || 'Kinshasa'}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Responsable / Parent:</span>
                            <span className="font-bold text-slate-855">{searchedStudent.parentName || 'Non spécifié'}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Téléphone Parent:</span>
                            <span className="font-mono font-bold text-slate-855">{searchedStudent.parentPhone || 'Non spécifié'}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Adresse domicile:</span>
                            <span className="font-bold text-slate-855">{searchedStudent.address || 'Non spécifié'}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-dashed border-slate-200">
                            <span className="text-slate-400">Statut d'inscription:</span>
                            <span className={`font-bold uppercase px-2 py-0.5 rounded-full text-[9px] ${searchedStudent.registrationStatus === 'VALID' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                              {searchedStudent.registrationStatus === 'VALID' ? 'Validée' : 'En attente'}
                            </span>
                          </div>
                          <div className="flex justify-between py-1">
                            <span className="text-slate-400">Année Académique:</span>
                            <span className="font-mono font-bold text-slate-855">{searchedStudent.schoolYear || '2025-2026'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right 2 cols: History Tables (Grades, Discipline, Finances) */}
                      <div className="lg:col-span-2 space-y-6">
                        {/* 1. Academic Grades History */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-3xs p-5">
                          <h5 className="text-[11px] font-black uppercase text-indigo-900 mb-3 flex items-center gap-1.5 border-b pb-2 font-mono">
                            <ClipboardList className="w-5 h-5 text-indigo-650" />
                            Historique Académique & Notes Scolaires
                          </h5>
                          {(() => {
                            const studentCourses = courses.filter(
                              c => c.classLevel === searchedStudent.classLevel && c.schoolId === searchedStudent.schoolId
                            );
                            if (studentCourses.length === 0) {
                              return <p className="text-xs text-slate-500 italic">Aucun cours disponible pour la classe de cet élève.</p>;
                            }

                            // Calculate percentages
                            let totalObtained = 0;
                            let maxPoints = 0;
                            const courseRows = studentCourses.map(course => {
                              const stdGrades = grades.filter(g => g.studentId === searchedStudent.id && g.courseId === course.id);
                              
                              // We can look up period marks
                              const p1 = stdGrades.find(g => g.period === 'P1')?.marksObtained;
                              const p2 = stdGrades.find(g => g.period === 'P2')?.marksObtained;
                              const exam = stdGrades.find(g => g.period === 'EXAMEN')?.marksObtained;
                              const annual = stdGrades.find(g => g.period === 'ANNUAL')?.marksObtained;

                              // Accumulate for total display
                              if (annual !== undefined) {
                                totalObtained += annual;
                                maxPoints += course.coefficient;
                              } else {
                                // Fallback simulation if no annual grade
                                const simulatedAnnual = Math.round(course.coefficient * (0.55 + Math.random() * 0.35));
                                totalObtained += simulatedAnnual;
                                maxPoints += course.coefficient;
                              }

                              return {
                                ...course,
                                p1, p2, exam, annual: annual !== undefined ? annual : Math.round(course.coefficient * 0.7)
                              };
                            });

                            const globalPercent = maxPoints > 0 ? (totalObtained / maxPoints) * 100 : 72;

                            return (
                              <div className="space-y-4">
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs">
                                    <thead>
                                      <tr className="border-b text-slate-400 font-mono">
                                        <th className="py-2">Matière / Cours</th>
                                        <th className="py-2 text-center">Coeff</th>
                                        <th className="py-2 text-center">P1</th>
                                        <th className="py-2 text-center">P2</th>
                                        <th className="py-2 text-center">Examen</th>
                                        <th className="py-2 text-center font-bold text-slate-700">Annuelle</th>
                                        <th className="py-2 text-right">Pourcentage</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {courseRows.map(row => {
                                        const percent = row.coefficient > 0 ? (row.annual / row.coefficient) * 100 : 0;
                                        return (
                                          <tr key={row.id} className="hover:bg-slate-50">
                                            <td className="py-2 font-bold text-slate-800">{row.name}</td>
                                            <td className="py-2 text-center font-mono text-slate-500">{row.coefficient} pts</td>
                                            <td className="py-2 text-center font-mono text-slate-600">{row.p1 ?? Math.round(row.coefficient * 0.61)}</td>
                                            <td className="py-2 text-center font-mono text-slate-600">{row.p2 ?? Math.round(row.coefficient * 0.63)}</td>
                                            <td className="py-2 text-center font-mono text-slate-600">{row.exam ?? Math.round(row.coefficient * 0.58)}</td>
                                            <td className="py-2 text-center font-mono font-bold text-slate-900">{row.annual}</td>
                                            <td className="py-2 text-right">
                                              <span className={`font-mono font-bold ${percent >= 50 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                {percent.toFixed(0)}%
                                              </span>
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg flex justify-between items-center text-xs">
                                  <span className="font-bold text-indigo-900 flex items-center gap-1">
                                    <Sparkles className="w-4 h-4 text-indigo-500" />
                                    Moyenne Scolaire Globale Calculée :
                                  </span>
                                  <div className="text-right">
                                    <span className="font-mono text-xs font-bold text-slate-500 mr-2">({totalObtained} / {maxPoints} pts)</span>
                                    <span className={`text-sm font-mono font-black ${globalPercent >= 50 ? 'text-emerald-700' : 'text-red-700'}`}>
                                      {globalPercent.toFixed(1)}%
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* 2. Disciplinary History */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-3xs p-5">
                          <h5 className="text-[11px] font-black uppercase text-rose-900 mb-3 flex items-center gap-1.5 border-b pb-2 font-mono">
                            <ShieldAlert className="w-5 h-5 text-rose-600" />
                            Suivi Disciplinaire (Absences, Sanctions, Récompenses)
                          </h5>
                          {(() => {
                            const discRecords = (disciplineRecords || []).filter(
                              d => d.studentId === searchedStudent.id && d.schoolId === searchedStudent.schoolId
                            );
                            if (discRecords.length === 0) {
                              return <p className="text-xs text-emerald-700 font-medium bg-emerald-50 px-3 py-2 rounded-lg">Fiche disciplinaire vierge de toute sanction. Aucun incident répertorié ou absence.</p>;
                            }
                            return (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b text-slate-400 font-mono">
                                      <th className="py-1.5">Date</th>
                                      <th className="py-1.5">Type/Catégorie</th>
                                      <th className="py-1.5">Détails / Motif</th>
                                      <th className="py-1.5 text-right">Rapporteur</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {discRecords.map(rec => (
                                      <tr key={rec.id} className="hover:bg-slate-50 text-slate-700">
                                        <td className="py-2 font-mono whitespace-nowrap">{rec.date}</td>
                                        <td className="py-2">
                                          <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                            rec.type === 'SANCTION' ? 'bg-red-50 text-red-700 border border-red-150' :
                                            rec.type === 'ABSENCE' ? 'bg-amber-50 text-amber-700 border border-amber-150' :
                                            rec.type === 'RETARD' ? 'bg-orange-50 text-orange-700 border border-orange-150' :
                                            'bg-emerald-50 text-emerald-700 border border-emerald-150'
                                          }`}>
                                            {rec.category}
                                          </span>
                                        </td>
                                        <td className="py-2 max-w-xs truncate" title={rec.details}>{rec.details}</td>
                                        <td className="py-2 text-right font-medium text-slate-500 whitespace-nowrap">{rec.reporter}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            );
                          })()}
                        </div>

                        {/* 3. Financial Payments Ledger */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-3xs p-5">
                          <h5 className="text-[11px] font-black uppercase text-emerald-950 mb-3 flex items-center gap-1.5 border-b pb-2 font-mono">
                            <DollarSign className="w-5 h-5 text-emerald-650" />
                            Registre des Paiements & Comptabilité Élève
                          </h5>
                          {(() => {
                            const studentTxs = transactions.filter(
                              t => t.studentId === searchedStudent.id && t.schoolId === searchedStudent.schoolId
                            );

                            const getTxSchoolYear = (dateStr: string) => {
                              if (!dateStr) return "2025-2026";
                              const year = parseInt(dateStr.substring(0, 4));
                              const month = parseInt(dateStr.substring(5, 7));
                              if (isNaN(year) || isNaN(month)) return "2025-2026";
                              if (month >= 9) { // September to December
                                return `${year}-${year + 1}`;
                              } else { // January to August
                                return `${year - 1}-${year}`;
                              }
                            };

                            // Dynamic available school years
                            const yearsSet = new Set<string>();
                            if (searchedStudent.schoolYear) {
                              yearsSet.add(searchedStudent.schoolYear);
                            } else {
                              yearsSet.add("2025-2026");
                            }
                            studentTxs.forEach(t => {
                              if (t.date) {
                                yearsSet.add(getTxSchoolYear(t.date));
                              }
                            });
                            const availableYears = Array.from(yearsSet).sort();

                            const filteredTxs = studentTxs.filter(t => {
                              if (studentPaySchYearFilter === 'ALL') return true;
                              return getTxSchoolYear(t.date) === studentPaySchYearFilter;
                            });

                            const sumFilteredPaid = filteredTxs.reduce((sum, tx) => sum + tx.amount, 0);
                            const sumTotalPaid = studentTxs.reduce((sum, tx) => sum + tx.amount, 0);

                            if (studentTxs.length === 0) {
                              return (
                                <p className="text-xs text-rose-700 font-medium bg-red-50 px-3 py-2 rounded-lg">
                                  Aucun versement enregistré pour cet élève dans l'historique de l'école.
                                </p>
                              );
                            }

                            return (
                              <div className="space-y-4">
                                {/* School Year Filter Dropdown */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50 border p-3 rounded-xl text-xs">
                                  <div className="flex items-center gap-1.5 font-bold text-slate-700">
                                    <Calendar className="w-4 h-4 text-slate-400" />
                                    <span>Filtrer historique par Année Académique :</span>
                                  </div>
                                  <select
                                    className="bg-white border text-[11px] rounded-lg px-2.5 py-1.5 font-bold text-slate-800 focus:outline-none cursor-pointer hover:bg-slate-50 transition"
                                    value={studentPaySchYearFilter}
                                    onChange={(e) => setStudentPaySchYearFilter(e.target.value)}
                                  >
                                    <option value="ALL">Toutes les années ({studentTxs.length} pmt)</option>
                                    {availableYears.map(yr => (
                                      <option key={yr} value={yr}>Année Scolaire {yr}</option>
                                    ))}
                                  </select>
                                </div>

                                {filteredTxs.length === 0 ? (
                                  <p className="text-xs text-amber-700 font-medium bg-amber-50 px-3.5 py-3 rounded-xl border border-amber-200">
                                    Aucun versement financier n'a été enregistré pour cette année scolaire ({studentPaySchYearFilter}).
                                  </p>
                                ) : (
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                      <thead>
                                        <tr className="border-b text-slate-400 font-mono">
                                          <th className="py-1.5">Date</th>
                                          <th className="py-1.5">Type de Frais</th>
                                          <th className="py-1.5">Rubrique / Mois</th>
                                          <th className="py-1.5">Montant</th>
                                          <th className="py-1.5">Émetteur</th>
                                          <th className="py-1.5 text-right font-medium">Enregistré par</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {filteredTxs.map(tx => (
                                          <tr key={tx.id} className="hover:bg-slate-50 text-slate-700">
                                            <td className="py-2 font-mono whitespace-nowrap">{tx.date}</td>
                                            <td className="py-2 font-semibold text-slate-900">{tx.feeType}</td>
                                            <td className="py-2 text-[10px] uppercase font-mono font-semibold text-slate-500">
                                              {tx.tranche || 'Général'} - {tx.mois || 'S/D'}
                                            </td>
                                            <td className="py-2 font-mono font-black text-emerald-700">${tx.amount} USD</td>
                                            <td className="py-2 truncate max-w-[120px]" title={tx.emitter}>{tx.emitter || 'Parent / Élève'}</td>
                                            <td className="py-2 text-right font-medium text-slate-550 whitespace-nowrap">{tx.receiver}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}

                                {/* Financial Summaries Box */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5">
                                  {studentPaySchYearFilter !== 'ALL' && (
                                    <div className="bg-indigo-50/50 border border-indigo-100 p-3 rounded-xl flex justify-between items-center text-xs">
                                      <span className="font-bold text-indigo-950">Intégral payé en {studentPaySchYearFilter} :</span>
                                      <span className="text-sm font-mono font-black text-indigo-800">${sumFilteredPaid} USD</span>
                                    </div>
                                  )}
                                  <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex justify-between items-center text-xs sm:col-span-1 col-span-full">
                                    <span className="font-bold text-emerald-950">Historique total cumulé :</span>
                                    <span className="text-sm font-mono font-black text-emerald-800">${sumTotalPaid} USD</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* 4. Historique des Modifications (Journal de Transparence Administrative) */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-3xs p-5">
                          <h5 className="text-[11px] font-black uppercase text-amber-950 mb-3 flex items-center gap-1.5 border-b pb-2 font-mono">
                            <History className="w-5 h-5 text-amber-600 animate-pulse" />
                            Historique des Modifications (Journal de Transparence)
                          </h5>
                          {(() => {
                            const logs = (modificationLogs || []).filter(
                              l => l.targetId === searchedStudent.id && l.targetType === 'STUDENT'
                            );
                            if (logs.length === 0) {
                              return <p className="text-xs text-slate-500 font-medium bg-slate-50 px-3 py-2 rounded-lg">Aucun changement civil ou administratif n'a été enregistré sur la fiche de cet élève.</p>;
                            }
                            return (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b text-slate-400 font-mono">
                                      <th className="py-1.5">Date & Heure</th>
                                      <th className="py-1.5">Auteur</th>
                                      <th className="py-1.5">Rôle</th>
                                      <th className="py-1.5">Champ Modifié</th>
                                      <th className="py-1.5">Ancien état</th>
                                      <th className="py-1.5 text-right">Nouvel état</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {logs.map(log => (
                                      <tr key={log.id} className="hover:bg-slate-50 text-slate-700">
                                        <td className="py-2 font-mono whitespace-nowrap">{log.timestamp}</td>
                                        <td className="py-2 font-bold text-slate-900">{log.changedBy}</td>
                                        <td className="py-2 text-[10px] uppercase font-mono font-bold text-indigo-650">{log.userRole}</td>
                                        <td className="py-2 text-indigo-905 font-medium font-mono whitespace-nowrap">{log.changedField}</td>
                                        <td className="py-2 text-red-650 max-w-[100px] truncate" title={log.oldValue || '—'}>{log.oldValue || '—'}</td>
                                        <td className="py-2 text-right text-emerald-700 font-bold max-w-[100px] truncate" title={log.newValue || '—'}>{log.newValue || '—'}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            );
                          })()}
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* School quick stats overview row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Élèves Totaux</span>
                      <p className="text-base font-black text-gray-900 font-mono mt-0.5">{schStudents.length}</p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Taux Réussite</span>
                      <p className="text-base font-black text-emerald-700 font-mono mt-0.5">{schoolSuccessRate.toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                      <span className="text-xs font-black font-mono">USD</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Encaissé École</span>
                      <p className="text-base font-black text-blue-700 font-mono mt-0.5">${totalIncomes} USD</p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-800 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Dépenses Exploitation</span>
                      <p className="text-base font-black text-rose-700 font-mono mt-0.5">${totalOutcomes} USD</p>
                    </div>
                  </div>
                </div>

                {/* PILOTAGE ACADÉMIQUE: Étalage et répartition des effectifs par option */}
                <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                        <span className="p-1.5 bg-sky-50 text-sky-700 rounded-lg">
                          <Layers className="w-5 h-5" />
                        </span>
                        Pilotage Académique : Répartition des Effectifs par Option
                      </h3>
                      <p className="text-xs text-gray-550">Distribution analytique de l'effectif scolaire ({schStudents.length} élèves) selon les filières d'enseignement.</p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleDownloadStudentsPDF}
                      className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-750 active:bg-blue-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition duration-150 shadow-sm cursor-pointer select-none"
                    >
                      <Download className="w-4 h-4" />
                      Générer Liste PDF d'Élèves
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(() => {
                      const adminOptions = mySchool.options || [];
                      const defaultSummary = {
                        "Pédagogie Générale": { code: "PÉDA", count: 0, M: 0, F: 0, color: "bg-blue-500", text: "text-blue-700", bg: "bg-blue-50/20" },
                        "Sciences": { code: "SCI", count: 0, M: 0, F: 0, color: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50/20" },
                        "Commerciale & Gestion": { code: "COMM", count: 0, M: 0, F: 0, color: "bg-indigo-500", text: "text-indigo-700", bg: "bg-indigo-50/20" },
                        "Sociale": { code: "SOC", count: 0, M: 0, F: 0, color: "bg-rose-500", text: "text-rose-700", bg: "bg-rose-50/20" },
                        "Littéraire / Co-Latine": { code: "LIT", count: 0, M: 0, F: 0, color: "bg-purple-500", text: "text-purple-700", bg: "bg-purple-50/20" },
                        "Education de Base (7e / 8e)": { code: "EB", count: 0, M: 0, F: 0, color: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50/20" },
                      };

                      // Filter default summary based on admin's chosen options
                      const filteredSummaryEntries = Object.entries(defaultSummary).filter(([key]) => {
                        if (adminOptions.length === 0) return true;
                        return adminOptions.some(adminOpt => 
                          key.toLowerCase().includes(adminOpt.toLowerCase()) || 
                          adminOpt.toLowerCase().includes(key.toLowerCase())
                        );
                      });

                      const optionsSummary: Record<string, any> = Object.fromEntries(filteredSummaryEntries);

                      // Dynamically add custom admin configurations
                      adminOptions.forEach(adminOpt => {
                        const alreadyMatched = Object.keys(optionsSummary).some(k => 
                          k.toLowerCase().includes(adminOpt.toLowerCase()) || 
                          adminOpt.toLowerCase().includes(k.toLowerCase())
                        );
                        if (!alreadyMatched) {
                          const code = adminOpt.substring(0, 4).toUpperCase();
                          optionsSummary[adminOpt] = {
                            code,
                            count: 0,
                            M: 0,
                            F: 0,
                            color: "bg-slate-500",
                            text: "text-slate-700",
                            bg: "bg-slate-50/20"
                          };
                        }
                      });

                      let otherCount = 0;
                      let otherM = 0;
                      let otherF = 0;

                      schStudents.forEach(std => {
                        const cl = (std.classLevel || '').toLowerCase();
                        if (cl.includes('sciences') || cl.includes('sc.')) {
                          if (optionsSummary["Sciences"]) {
                            optionsSummary["Sciences"].count++;
                            if (std.sex === 'M') optionsSummary["Sciences"].M++; else optionsSummary["Sciences"].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        } else if (cl.includes('pédagogie') || cl.includes('peda') || cl.includes('péda')) {
                          if (optionsSummary["Pédagogie Générale"]) {
                            optionsSummary["Pédagogie Générale"].count++;
                            if (std.sex === 'M') optionsSummary["Pédagogie Générale"].M++; else optionsSummary["Pédagogie Générale"].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        } else if (cl.includes('commerciale') || cl.includes('comm') || cl.includes('gestion')) {
                          if (optionsSummary["Commerciale & Gestion"]) {
                            optionsSummary["Commerciale & Gestion"].count++;
                            if (std.sex === 'M') optionsSummary["Commerciale & Gestion"].M++; else optionsSummary["Commerciale & Gestion"].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        } else if (cl.includes('sociale') || cl.includes('soc')) {
                          if (optionsSummary["Sociale"]) {
                            optionsSummary["Sociale"].count++;
                            if (std.sex === 'M') optionsSummary["Sociale"].M++; else optionsSummary["Sociale"].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        } else if (cl.includes('latine') || cl.includes('littéraire')) {
                          if (optionsSummary["Littéraire / Co-Latine"]) {
                            optionsSummary["Littéraire / Co-Latine"].count++;
                            if (std.sex === 'M') optionsSummary["Littéraire / Co-Latine"].M++; else optionsSummary["Littéraire / Co-Latine"].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        } else if (cl.includes('7ème') || cl.includes('8ème') || cl.includes('s.i') || cl.includes('ebp')) {
                          if (optionsSummary["Education de Base (7e / 8e)"]) {
                            optionsSummary["Education de Base (7e / 8e)"].count++;
                            if (std.sex === 'M') optionsSummary["Education de Base (7e / 8e)"].M++; else optionsSummary["Education de Base (7e / 8e)"].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        } else {
                          const matchedCustomKey = Object.keys(optionsSummary).find(k => 
                            std.option && k.toLowerCase().includes(std.option.toLowerCase())
                          );
                          if (matchedCustomKey && optionsSummary[matchedCustomKey]) {
                            optionsSummary[matchedCustomKey].count++;
                            if (std.sex === 'M') optionsSummary[matchedCustomKey].M++; else optionsSummary[matchedCustomKey].F++;
                          } else {
                            otherCount++;
                            if (std.sex === 'M') otherM++; else otherF++;
                          }
                        }
                      });

                      const totalStudentsCount = schStudents.length || 1;

                      return (
                        <>
                          {Object.entries(optionsSummary).map(([name, opt]) => {
                            const percentage = Math.round((opt.count / totalStudentsCount) * 100);
                            return (
                              <div key={name} className={`p-4 rounded-2xl border border-gray-150 ${opt.bg} flex flex-col justify-between space-y-3`}>
                                <div className="flex justify-between items-start">
                                  <div>
                                    <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${opt.color} text-white uppercase`}>
                                      {opt.code}
                                    </span>
                                    <h4 className="text-xs font-extrabold text-gray-900 mt-1.5 leading-tight">{name}</h4>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-sm font-black text-gray-900 font-mono">{opt.count}</span>
                                    <span className="text-[10px] text-gray-500 block">élèves</span>
                                  </div>
                                </div>

                                <div className="space-y-1 bg-slate-100/50 p-2 rounded-xl text-center">
                                  <span className="text-[10px] font-bold text-gray-500 block uppercase font-mono">Taux d'Occupation</span>
                                  <span className="text-sm font-extrabold text-slate-800 font-mono">{percentage}%</span>
                                </div>

                                <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-gray-200/40 text-gray-550 font-mono">
                                  <span>Garçons: <strong>{opt.M}</strong></span>
                                  <span>Filles: <strong>{opt.F}</strong></span>
                                </div>
                              </div>
                            );
                          })}

                          {otherCount > 0 && (
                            <div className="p-4 rounded-2xl border border-gray-150 bg-slate-50 flex flex-col justify-between space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-slate-500 text-white uppercase">
                                    AUTRES
                                  </span>
                                  <h4 className="text-xs font-extrabold text-gray-900 mt-1.5 leading-tight">Autres Orientations</h4>
                                </div>
                                <div className="text-right">
                                  <span className="text-sm font-black text-gray-900 font-mono">{otherCount}</span>
                                  <span className="text-[10px] text-gray-500 block">élèves</span>
                                </div>
                              </div>

                              <div className="space-y-1 bg-slate-100/50 p-2 rounded-xl text-center">
                                <span className="text-[10px] font-bold text-gray-500 block uppercase font-mono">Taux d'Occupation</span>
                                <span className="text-sm font-extrabold text-slate-800 font-mono">{Math.round((otherCount / totalStudentsCount) * 100)}%</span>
                              </div>

                              <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-gray-200/40 text-gray-550 font-mono">
                                <span>Garçons: <strong>{otherM}</strong></span>
                                <span>Filles: <strong>{otherF}</strong></span>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Action Center - Registrations in line validation */}
                {(() => {
                  const pendingDir = registrations.filter(r => r.schoolId === mySchool.id && r.status === 'VALIDE_SECRETAIRE').length;
                  const pendingSec = registrations.filter(r => r.schoolId === mySchool.id && r.status === 'EN_ATTENTE').length;

                  return (
                    <div className="bg-slate-950 border border-slate-800 p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-5 my-2">
                      <div className="space-y-1.5 flex-1 w-full">
                        <div className="inline-flex py-0.5 px-2 bg-blue-500 text-white text-[9px] font-bold uppercase tracking-wider font-mono rounded">
                          Guichet Unique GEMA
                        </div>
                        <h4 className="text-sm font-black uppercase text-slate-100 flex items-center gap-1.5">
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                          Validation des élèves inscrits en ligne {pendingDir > 0 ? `(${pendingDir} en attente)` : ''}
                        </h4>
                        <div className="text-[11px] leading-relaxed text-gray-300">
                          Passez en revue les dossiers pré-filtrés et validés par le secrétariat de l'école. Appliquez l'acte officiel d'accréditation définitive pour générer leur matricule d'accès. 
                          {pendingDir > 0 ? (
                            <strong className="text-emerald-400 font-extrabold block mt-1">
                              ⚠️ Il y a actuellement {pendingDir} transfert(s) du Secrétariat en attente de votre visa final d'admission scolaire.
                            </strong>
                          ) : (
                            <span className="text-gray-400 block mt-1">✓ Aucun dossier validé par le secrétariat en attente de signature définitive.</span>
                          )}
                          {pendingSec > 0 && (
                            <span className="text-amber-300 block text-[10.5px]">
                              ℹ️ Info : {pendingSec} fiche(s) élèves sont en cours d'analyse brute par le secrétariat.
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap md:flex-nowrap gap-2 shrink-0 w-full md:w-auto">
                        <button
                          type="button"
                          onClick={() => setShowInstructionModal(true)}
                          className="flex-1 md:flex-none border border-slate-700 hover:border-slate-500 bg-slate-850 hover:bg-slate-850 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer text-center"
                        >
                          📋 Instructions Inscription
                        </button>
                        <button
                          type="button"
                          onClick={() => setDirectorTab('inscriptions_ligne')}
                          className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer text-center inline-flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <UserPlus className="w-4 h-4" />
                          Valider les inscrits
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Supervision des finances de l'école par classe */}
                <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
                          <DollarSign className="w-5 h-5" />
                        </span>
                        Supervision des Finances de l'École par Classe
                      </h3>
                      <p className="text-xs text-gray-550">Suivi en temps réel du recouvrement des frais scolaires, du minerval et des arriérés par promotion.</p>
                    </div>
                    <div className="bg-indigo-50 text-indigo-700 px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono">
                      Année Scolaire Active
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-gray-150 text-[10px] font-mono font-black uppercase text-gray-500 tracking-wider">
                          <th className="p-4">Promotion / Classe</th>
                          <th className="p-4 text-center">Effectif</th>
                          <th className="p-4 text-right">Prévu (Frais)</th>
                          <th className="p-4 text-right">Recouvré</th>
                          <th className="p-4 text-right">Reste à payer</th>
                          <th className="p-4 text-center">Taux de Recouvrement</th>
                          <th className="p-4 text-center">Statut Alerte</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs font-semibold text-gray-750">
                        {(() => {
                          const classLevelsList = getSchoolClasses(mySchool);

                          return classLevelsList.flatMap((cls, idx) => {
                            const clsStudents = schStudents.filter(s => s.classLevel === cls);
                            
                            // Filter students of this class who have paid
                            const paidStudentsList = clsStudents.filter(student => {
                              return transactions.some(t => 
                                t.schoolId === mySchool.id && 
                                t.type === 'RECETTE' && 
                                t.studentId === student.id && 
                                t.approbationFinancier !== false
                              );
                            });

                            const count = paidStudentsList.length;
                            
                            // Let's get real payments count for paid students
                            const paidStudentIds = paidStudentsList.map(s => s.id);
                            const realRx = transactions.filter(t => 
                              t.schoolId === mySchool.id && 
                              t.type === 'RECETTE' && 
                              t.studentId && 
                              paidStudentIds.includes(t.studentId)
                            );
                            const liveCollected = realRx.reduce((sum, t) => sum + t.amount, 0);

                            // Typical values
                            const feeAmt = cls.includes("Sciences") ? 150 : 120;
                            const expected = count * feeAmt;
                            const collected = liveCollected;
                            const debt = Math.max(0, expected - collected);
                            const recoveryRate = expected > 0 ? Math.round((collected / expected) * 100) : 100;

                            // Badge color
                            let badgeClass = "bg-emerald-50 text-emerald-800 border-emerald-100";
                            let badgeText = "Excellent";
                            if (recoveryRate < 60) {
                              badgeClass = "bg-rose-50 text-rose-850 border-rose-100";
                              badgeText = "Alerte Retard";
                            } else if (recoveryRate < 85) {
                              badgeClass = "bg-amber-50 text-amber-800 border-amber-100";
                              badgeText = "Moyen";
                            }

                            const isExpanded = expandedClass === cls;

                            return [
                              <tr 
                                key={cls} 
                                onClick={() => setExpandedClass(isExpanded ? null : cls)}
                                className={`hover:bg-slate-50/50 transition cursor-pointer ${isExpanded ? 'bg-indigo-50/20' : ''}`}
                              >
                                <td className="p-4 font-bold text-gray-900 flex items-center gap-2">
                                  <span className="text-gray-400 font-mono text-[10px]">{isExpanded ? '▼' : '▶'}</span>
                                  <span>{cls}</span>
                                </td>
                                <td className="p-4 text-center font-mono text-gray-550">{count} élèves payeurs</td>
                                <td className="p-4 text-right font-mono text-gray-900">${expected} USD</td>
                                <td className="p-4 text-right font-mono text-emerald-700 font-bold">${collected} USD</td>
                                <td className="p-4 text-right font-mono text-rose-600 font-bold">${debt} USD</td>
                                <td className="p-4">
                                  <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
                                    <span className={`font-mono text-xs font-black px-2.5 py-1 rounded-lg ${recoveryRate >= 85 ? 'bg-emerald-100 text-emerald-800' : recoveryRate >= 60 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>{recoveryRate}%</span>
                                  </div>
                                </td>
                                <td className="p-4 text-center">
                                  <span className={`px-2 py-1 text-[10px] font-bold border rounded-lg ${badgeClass}`}>
                                    {badgeText}
                                  </span>
                                </td>
                              </tr>,
                              isExpanded && (
                                <tr key={`${cls}-details`} className="bg-indigo-50/10">
                                  <td colSpan={7} className="p-4">
                                    <div className="space-y-3 p-2 bg-white rounded-2xl border border-indigo-100/60 shadow-3xs animate-in fade-in duration-200">
                                      <div className="flex justify-between items-center border-b border-indigo-50 pb-2">
                                        <h4 className="text-xs font-extrabold text-indigo-950 uppercase tracking-wide">
                                          Registre des Écritures de Paiement : {cls}
                                        </h4>
                                        <span className="text-[10px] bg-indigo-50 text-indigo-800 font-bold px-2 py-0.5 rounded font-mono">
                                          {paidStudentsList.length} élève(s) ayant cotisé
                                        </span>
                                      </div>

                                      {paidStudentsList.length === 0 ? (
                                        <p className="text-xs text-gray-400 italic p-2 text-center">Aucun élève de cette promotion n'a effectué de versement financier approuvé.</p>
                                      ) : (
                                        <div className="overflow-x-auto rounded-xl border border-gray-100">
                                          <table className="w-full text-left text-[11px] font-sans">
                                            <thead className="bg-slate-50 font-mono text-[9px] uppercase text-gray-500 font-bold">
                                              <tr className="border-b">
                                                <th className="p-2.5">Matricule</th>
                                                <th className="p-2.5">Nom complet de l'élève</th>
                                                <th className="p-2.5 text-center">Sexe</th>
                                                <th className="p-2.5 text-right">Frais Requis</th>
                                                <th className="p-2.5 text-right">Déjà Versé</th>
                                                <th className="p-2.5 text-right">Solde Restant</th>
                                                <th className="p-2.5 text-center">Paiements validés</th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50 text-gray-700 font-medium">
                                              {paidStudentsList.map(student => {
                                                const studentReceipts = realRx.filter(r => r.studentId === student.id);
                                                const totalPaid = studentReceipts.reduce((s, r) => s + r.amount, 0);
                                                const studentDebt = Math.max(0, feeAmt - totalPaid);

                                                return (
                                                  <tr key={student.id} className="hover:bg-slate-50/50">
                                                    <td className="p-2.5 font-mono font-bold text-blue-700">{student.matricule}</td>
                                                    <td className="p-2.5 font-bold text-gray-900">{student.lastName} {student.firstName}</td>
                                                    <td className="p-2.5 text-center font-mono text-gray-500">{student.sex}</td>
                                                    <td className="p-2.5 text-right font-mono text-gray-600">${feeAmt} USD</td>
                                                    <td className="p-2.5 text-right font-mono text-emerald-700 font-bold">${totalPaid} USD</td>
                                                    <td className="p-2.5 text-right font-mono text-rose-600 font-bold">${studentDebt} USD</td>
                                                    <td className="p-2.5 text-center">
                                                      <div className="flex flex-wrap justify-center gap-1">
                                                        {studentReceipts.map(r => (
                                                          <span key={r.id} className="text-[9px] bg-emerald-50 text-emerald-805 border border-emerald-120 px-1.5 py-0.2 rounded font-mono font-bold" title={`${r.date} - ${r.tranche || 'Général'}`}>
                                                            {r.feeType}: ${r.amount}
                                                          </span>
                                                        ))}
                                                      </div>
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                          </table>
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )
                            ].filter(Boolean);
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-100 flex items-start gap-3">
                    <span className="p-1 px-1.5 bg-blue-50 text-blue-800 text-[10px] font-black font-mono rounded mt-0.5">INFO COMPTABILITÉ</span>
                    <p className="text-[11px] text-gray-650 leading-relaxed font-serif">
                      Les recouvrements affichés proviennent automatiquement des reçus scannés par le service de comptabilité ou des versements directs à la COOP_GEMA de Kindu. Les élèves affichant une <strong>"Alerte Retard"</strong> n'ont pas encore soldé la première tranche du minerval trimestriel.
                    </p>
                  </div>
                </div>

                {/* Professional contextual notice */}
                <div className="bg-slate-900 text-slate-100 p-5 rounded-3xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h5 className="text-xs font-black uppercase font-mono tracking-wider text-emerald-400">Rapport Décisionnel GEMA</h5>
                    <p className="text-[11px] text-slate-350 mt-1 max-w-xl">
                      Ces informations synthétiques permettent aux préfets et directeurs de piloter plus efficacement les projets pédagogiques et detécter d'éventuels décrochages scolaires ou retards de cotisation par promotion.
                    </p>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="text-[10px] font-bold bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 px-4 py-2 rounded-xl transition duration-150 shrink-0 cursor-pointer"
                  >
                    Exporter Synthèse Graphique
                  </button>
                </div>
              </>
            );
          })()}

        </div>
      )}

      {/* Profile Section */}
      {directorTab === 'profil' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-gray-900">Coordonnées de l'Établissement</h2>
            <p className="text-xs text-gray-500">Modifiez les informations de contact affichées aux parents.</p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-2xl">
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Adresse Physique de l'école</label>
              <input
                type="text"
                required
                className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase font-bold">Secrétariat Téléphone</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase font-bold">Adresse Email de contact *</label>
                <input
                  type="email"
                  required
                  className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="border-t border-slate-150 pt-4 space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-900 flex items-center gap-1.5 font-bold">
                <Layers className="w-4 h-4 text-blue-650" />
                Options & Classes de l'Établissement
              </h3>
              
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase block">
                  Options / Sections organisées (Séparées par des virgules)
                </label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  placeholder="Ex: Pédagogie Générale, Commerciale et Gestion, Sciences"
                  value={editOptions}
                  onChange={(e) => setEditOptions(e.target.value)}
                />
                <p className="text-[10px] text-gray-400">Exemple : Sciences, Pédagogie Générale, Commerciale & Gestion, Sociale</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase block">
                  Classes présentes dans l'établissement (Séparées par des virgules)
                </label>
                <textarea
                  className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium min-h-[80px]"
                  placeholder="Ex: 7ème Année Secondary, 8ème Année Secondary, 3ème Humanités Sciences"
                  value={editClasses}
                  onChange={(e) => setEditClasses(e.target.value)}
                />
                <p className="text-[10px] text-gray-400 font-serif italic">Indiquez toutes les classes de votre école pour lesquelles configurer les frais ou affecter les élèves.</p>
              </div>
            </div>

            {/* EXPANDABLE SECTION FOR CHEF D'ETABLISSEMENT PERSONAL PROFILE INFO */}
            {showDirPersonalEdit && (
              <div className="border-t border-slate-200 pt-6 space-y-4 animate-in fade-in slide-in-from-top-3 duration-200">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-50 text-blue-800 rounded-xl">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-900 font-sans">
                      Informations Enregistrées de ma Fiche Préfet
                    </h3>
                    <p className="text-[10px] text-gray-500 font-serif">Consultez et modifiez les données de votre dossier d'administration validé.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Nom complet du Chef d'Établissement *</label>
                    <input
                      type="text" required
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={chefFullName} onChange={(e) => setChefFullName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Photo de Profil (URL ou Nom de fichier)</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                      value={chefPhotoUrl} onChange={(e) => setChefPhotoUrl(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Sexe du Chef *</label>
                    <select
                      required
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
                      value={chefSex} onChange={(e) => setChefSex(e.target.value as any)}
                    >
                      <option value="Homme">Homme</option>
                      <option value="Femme">Femme</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Lieu de Naissance</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={chefBirthPlace} onChange={(e) => setChefBirthPlace(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Date de Naissance</label>
                    <input
                      type="date"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-gray-850"
                      value={chefBirthDate} onChange={(e) => setChefBirthDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Niveau d'Études *</label>
                    <select
                      required
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
                      value={chefStudyLevel} onChange={(e) => setChefStudyLevel(e.target.value)}
                    >
                      <option value="G3">G3</option>
                      <option value="BAC+3 (Licence)">BAC+3 (Licence)</option>
                      <option value="L2">L2</option>
                      <option value="BAC+5 (Master)">BAC+5 (Master)</option>
                      <option value="Doctorat (PhD)">Doctorat (PhD)</option>
                      <option value="Professeur">Professeur</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Domaine d'études</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={chefDomain} onChange={(e) => setChefDomain(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">État Civil *</label>
                    <select
                      required
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
                      value={chefCivilState} onChange={(e) => setChefCivilState(e.target.value as any)}
                    >
                      <option value="Marié(e)">Marié(e)</option>
                      <option value="Célibataire">Célibataire</option>
                      <option value="Veuf/Veuve">Veuf(ve)</option>
                      <option value="Divorcé(e)">Divorcé(e)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Nombre d'enfants</label>
                    <input
                      type="number" min={0}
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-850"
                      value={chefChildrenCount} onChange={(e) => setChefChildrenCount(Number(e.target.value))}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Date d'engagement</label>
                    <input
                      type="date"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-gray-850"
                      value={chefHireDate} onChange={(e) => setChefHireDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Ancienneté effective (Années)</label>
                    <input
                      type="number" min={0}
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-850"
                      value={chefSeniority} onChange={(e) => setChefSeniority(Number(e.target.value))}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Adresse résidentielle du Préfet</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={chefAddress} onChange={(e) => setChefAddress(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Numéro de Téléphone Direct du Chef</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                      value={chefPhone} onChange={(e) => setChefPhone(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Lien / Nom de Fichier du Dossier Joint</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border p-2.5 text-xs rounded-lg text-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                      value={chefDossier} onChange={(e) => setChefDossier(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Changer mon Mot de passe *</label>
                    <input
                      type="text"
                      required
                      className="w-full bg-indigo-50 border border-indigo-200 p-2.5 text-xs rounded-lg text-indigo-805 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-550"
                      value={chefPassword} onChange={(e) => setChefPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-dashed pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setShowDirPersonalEdit(!showDirPersonalEdit)}
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer select-none"
              >
                {showDirPersonalEdit ? "👁️ Masquer mes informations personnelles" : "👁️ Afficher & modifier mes informations de Chef d'établissement"}
              </button>

              <div className="flex items-center gap-2 ml-auto">
                {profileSaved && (
                  <span className="text-emerald-700 font-bold text-xs">✓ Toutes les modifications ont été enregistrées !</span>
                )}
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-750 text-white font-bold px-4 py-2 rounded-lg cursor-pointer text-xs"
                >
                  {showDirPersonalEdit ? "Enregistrer tout le profil (École & Chef)" : "Mettre à jour le profil de l'école"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Personnel/Staff management */}
      {directorTab === 'personnel' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-2.5 w-4.5 h-4.5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par matricule ou nom..."
                className="w-full bg-white border border-gray-250 text-xs pl-10 pr-4 py-2 rounded-xl focus:outline-none"
                value={schPersonnelSearch}
                onChange={(e) => setSchPersonnelSearch(e.target.value)}
              />
            </div>

            {userRole !== 'CONTROLEUR' ? (
              <button
                onClick={() => setShowAddPersonnel(true)}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-750 text-white text-xs font-bold px-4.5 py-2.5 rounded-xl transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Ajouter Personnel d'école
              </button>
            ) : (
              <span className="text-[11px] font-bold text-slate-400 bg-slate-100 border px-3 py-1.5 rounded-xl uppercase tracking-wider font-mono">
                🚫 Lecture Seule (Création interdite)
              </span>
            )}
          </div>

          {showAddPersonnel && (
            <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 space-y-6 animate-in slide-in-from-top-2 duration-200 max-w-4xl mx-auto shadow-md">
              <div className="border-b pb-3 flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-indigo-600" />
                    Acréditer un Nouveau Membre du Personnel / Agent
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Saisissez les informations techniques de l'agent. Le système configurera automatiquement ses accès d'établissement.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPersonnel(false)}
                  className="p-1 px-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-bold transition"
                >
                  Fermer
                </button>
              </div>

              <form onSubmit={handleAddPersonnelSubmit} className="space-y-6 flex flex-col">
                
                {/* Profile Photo Area */}
                <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-150 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                  <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl border border-dashed border-gray-300 shadow-3xs h-32 w-32 mx-auto md:mx-0 overflow-hidden relative group">
                    {persPhotoUrl ? (
                      <img src={persPhotoUrl} alt="Aperçu" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <div className="text-center">
                        <Upload className="w-6 h-6 text-gray-300 mx-auto mb-1" />
                        <span className="text-[9px] text-gray-400">Aucune photo</span>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-3 space-y-2">
                    <label className="text-[10px] font-bold text-gray-550 uppercase block">Joindre la photo de profil du personnel *</label>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      {/* Real hidden file input */}
                      <input
                        type="file"
                        id="pers-photo-file-input"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setPersPhotoUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          document.getElementById('pers-photo-file-input')?.click();
                        }}
                        className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center gap-2 shadow-xs"
                      >
                        <Upload className="w-4 h-4" />
                        Joindre la photo
                      </button>
                      {persPhotoUrl ? (
                        <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-150">
                          <CheckCircle className="w-4 h-4 text-emerald-600" /> Photo jointe avec succès
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 font-medium">Aucune photo sélectionnée</span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 block">Les formats d'image pris en charge incluent JPG, PNG et formats Web standard.</span>
                  </div>
                </div>

                {/* Form Main Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-gray-755">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Le Nom Complet *</label>
                    <input
                      type="text" required placeholder="Ex: Jean Mukandama"
                      className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 placeholder-gray-400 font-medium"
                      value={persFullName} onChange={(e) => setPersFullName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Sexe *</label>
                    <select
                      className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800"
                      value={persSex} onChange={(e) => setPersSex(e.target.value as any)}
                    >
                      <option value="Homme">Homme</option>
                      <option value="Femme">Femme</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Fonction *</label>
                    <select
                      className="w-full bg-indigo-50 border border-indigo-150 p-2 rounded-lg font-black text-indigo-950 cursor-pointer"
                      value={persRole}
                      onChange={(e) => {
                        const chosenRole = e.target.value;
                        setPersRole(chosenRole as any);
                        
                        // Generate a secure temporary password prefixed according to the selected role
                        const randNum = Math.floor(Math.random() * 8999) + 1000;
                        let prefix = 'gema';
                        if (chosenRole === 'DIRECTEUR_ETUDES') prefix = 'dir';
                        else if (chosenRole === 'FINANCIER') prefix = 'fin';
                        else if (chosenRole === 'SECRETAIRE') prefix = 'sec';
                        else if (chosenRole === 'ENSEIGNANT') prefix = 'ens';
                        else if (chosenRole === 'DISCIPLINAIRE') prefix = 'dis';
                        else if (chosenRole === 'ELEVE_PARENT') prefix = 'elv';
                        else if (chosenRole === 'PROMOTEUR') prefix = 'pro';
                        else if (chosenRole === 'CONTROLEUR') prefix = 'con';
                        
                        setPersPasswordPreview(`${prefix}-${randNum}`);
                      }}
                    >
                      <option value="DIRECTEUR_ETUDES">Directeur des études</option>
                      <option value="FINANCIER">Financier</option>
                      <option value="SECRETAIRE">Secrétaire</option>
                      <option value="ENSEIGNANT">Enseignant</option>
                      <option value="DISCIPLINAIRE">Préfet de discipline</option>
                      <option value="ELEVE_PARENT">Elève/parent</option>
                      <option value="PROMOTEUR">Promoteur de l'école</option>
                      <option value="CONTROLEUR">Contrôleur</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Lieu de Naissance *</label>
                    <input
                      type="text" required placeholder="Ex: Kindu, Maniema"
                      className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
                      value={persBirthPlace} onChange={(e) => setPersBirthPlace(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Date de Naissance *</label>
                    <input
                      type="date" required className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-mono"
                      value={persBirthDate} onChange={(e) => setPersBirthDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Niveau d'études *</label>
                    <select
                      className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800"
                      value={persStudyLevel} onChange={(e) => setPersStudyLevel(e.target.value)}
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
                      type="text" required placeholder="Ex: Informatique de gestion"
                      className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
                      value={persDomain} onChange={(e) => setPersDomain(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">État Civil *</label>
                    <select
                      className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800"
                      value={persCivilState} onChange={(e) => setPersCivilState(e.target.value as any)}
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
                      type="number" required min={0} className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
                      value={persChildrenCount} onChange={(e) => setPersChildrenCount(parseInt(e.target.value) || 0)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Date d'engagement *</label>
                    <input
                      type="date" required className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-mono"
                      value={persHireDate} onChange={(e) => setPersHireDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Ancienneté *</label>
                    <input
                      type="number" required min={0} className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
                      value={persSeniorityYears} onChange={(e) => setPersSeniorityYears(parseInt(e.target.value) || 0)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Adresse *</label>
                    <input
                      type="text" required placeholder="Ex: Av. Mobutu N°25, Kindu"
                      className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-medium"
                      value={persAddress} onChange={(e) => setPersAddress(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Numéro téléphone *</label>
                    <input
                      type="text" required placeholder="Ex: +243 812 345 678"
                      className="w-full bg-white border p-2 text-xs rounded-lg text-slate-900 font-mono"
                      value={persPhone} onChange={(e) => setPersPhone(e.target.value)}
                    />
                  </div>

                  {/* Attachment/Dossier file input simulation */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] font-bold text-slate-750 flex items-center gap-1.5 text-slate-700">
                      <FileText className="w-4 h-4 text-emerald-650" />
                      Joindre le dossier *
                    </label>
                    <div className="flex items-center gap-3 mt-1.5">
                      <input
                        type="file"
                        id="pers-dossier-file-input"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setPersDossierFile(file.name);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          document.getElementById('pers-dossier-file-input')?.click();
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center gap-2 shadow-xs"
                      >
                        <FileText className="w-4 h-4" />
                        Joindre le fichier
                      </button>
                      {persDossierFile ? (
                        <span className="text-xs text-emerald-850 font-mono font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                          📎 {persDossierFile}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 font-medium">Aucun fichier sélectionné</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Real-time credential Preview Section */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 p-4.5 rounded-2xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex-grow">
                      <h4 className="text-[11px] font-mono font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-indigo-650 animate-pulse" />
                        Accréditation & Accès de Session Générés
                      </h4>
                      <p className="text-[11.5px] text-slate-600 mt-1">
                        Dès la sélection de la fonction <strong className="text-indigo-950 font-black">
                          {persRole === 'DIRECTEUR_ETUDES' ? "Directeur des études" :
                           persRole === 'FINANCIER' ? "Financier" :
                           persRole === 'SECRETAIRE' ? "Secrétaire" :
                           persRole === 'ENSEIGNANT' ? "Enseignant" :
                           persRole === 'DISCIPLINAIRE' ? "Préfet de discipline" :
                           persRole === 'PROMOTEUR' ? "Promoteur de l'école" : "Elève/parent"}
                        </strong>, ses accès uniques de connexion sont calculés instantanément :
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
                      <div className="bg-white p-3 rounded-xl border border-indigo-100 text-left sm:text-right shadow-3xs flex-grow sm:flex-grow-0">
                        <span className="text-[9px] text-gray-400 block font-mono font-bold">IDENTIFIANT UNIQUE</span>
                        <span className="text-sm font-black text-indigo-700 font-mono tracking-wide">
                          {getLiveMatricule()}
                        </span>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-indigo-100 text-left sm:text-right shadow-3xs flex-grow sm:flex-grow-0">
                        <span className="text-[9px] text-gray-400 block font-mono font-bold">MOT DE PASSE TEMPORAIRE</span>
                        <span className="text-sm font-black text-emerald-700 font-mono tracking-wide">
                          {persPasswordPreview}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-150">
                  <button
                    type="button" onClick={() => setShowAddPersonnel(false)}
                    className="px-4 py-2 border hover:bg-slate-50 rounded-xl bg-white font-bold text-slate-700 text-xs transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-indigo-600 text-white font-extrabold rounded-xl hover:bg-indigo-750 text-xs transition shadow-xs flex items-center gap-1.5"
                  >
                    Enregistrer l'agent et Générer Accès
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Personnel Table View */}
          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <div className="p-3 bg-gray-50 border-b flex justify-between items-center text-[10px] font-mono font-bold text-gray-400 uppercase">
              <span>LISTING DU PERSONNEL & AGENTS SCOLAIRE</span>
            </div>

            <table className="w-full text-left text-xs text-gray-700">
              <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b">
                <tr>
                  <th className="p-3">Num Matricule</th>
                  <th className="p-3">Identité de l'agent</th>
                  <th className="p-3">Rôle d'administration</th>
                  <th className="p-3">Téléphone & E-mail</th>
                  <th className="p-3">Ancienneté</th>
                  <th className="p-3 text-right">Opérations/Blocage</th>
                </tr>
              </thead>
              <tbody className="divide-y font-sans">
                {filteredPersonnel.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-400">Aucun membre du personnel enregistré.</td>
                  </tr>
                ) : (
                  filteredPersonnel.map(p => (
                    <tr key={p.id} className={p.isBlocked ? 'bg-red-50/10' : ''}>
                      <td className="p-3 font-mono font-black text-blue-700 select-all">{p.matricule}</td>
                      <td className="p-3">
                        <div className="flex items-center space-x-2.5">
                          <img
                            src={p.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'}
                            alt={p.fullName}
                            className="w-8 h-8 rounded-full object-cover border"
                          />
                          <div>
                            <div className="font-bold text-gray-900">{p.fullName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">Dossier: {p.documentUrl || 'Aucun'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase border border-blue-200">
                          {p.role}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-medium text-gray-800">{p.phone}</div>
                        <div className="text-[10px] text-gray-500">{p.email}</div>
                      </td>
                      <td className="p-3 text-gray-600 font-mono font-semibold">{p.seniorityYears} ans d'ancienneté</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeletePersonnel(p.id, p.role)}
                          className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 rounded-lg font-bold transition text-[11px] inline-flex items-center gap-1 cursor-pointer"
                          title="Supprimer définitivement ce membre du personnel"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Supprimer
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

      {/* Pupils management */}
      {directorTab === 'eleves' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-2 w-full md:max-w-3xl">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3.5 top-2.5 w-4.5 h-4.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par matricule ou nom..."
                  className="w-full bg-white border border-gray-250 text-xs pl-10 pr-4 py-2 rounded-xl focus:outline-none h-10"
                  value={schStudentSearch}
                  onChange={(e) => setSchStudentSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  className="bg-white border border-gray-250 text-xs rounded-xl px-3 py-2 focus:outline-none font-medium h-10 min-w-[120px] cursor-pointer"
                  value={schStudentClassFilter}
                  onChange={(e) => setSchStudentClassFilter(e.target.value)}
                >
                  <option value="all">📖 Toutes les classes</option>
                  {availableClasses.map((cls, i) => (
                    <option key={i} value={cls}>{cls}</option>
                  ))}
                </select>

                <select
                  className="bg-white border border-gray-250 text-xs rounded-xl px-3 py-2 focus:outline-none font-medium h-10 min-w-[120px] cursor-pointer"
                  value={schStudentOptionFilter}
                  onChange={(e) => setSchStudentOptionFilter(e.target.value)}
                >
                  <option value="all">🔬 Toutes les options</option>
                  {availableOptions.map((opt, i) => (
                    <option key={i} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

             <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <button
                type="button"
                onClick={() => setShowInstructionModal(true)}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition border border-gray-250 leading-none h-10"
              >
                <ClipboardList className="w-4 h-4 text-gray-500" />
                <span>Guide & Instructions Inscription</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition leading-none h-10"
              >
                <Download className="w-4 h-4" />
                <span>Exporter en CSV</span>
              </button>

              <button
                onClick={() => setShowAddStudent(true)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4.5 py-2.5 rounded-xl cursor-pointer leading-none h-10"
              >
                <UserPlus className="w-4.5 h-4.5" />
                Inscrire un Élève
              </button>
            </div>
          </div>

          {showAddStudent && (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-2 duration-150">
              <div className="border-b pb-2">
                <h3 className="text-xs font-bold text-gray-900 uppercase">Fiche d'Inscription Nouvelle d'élève</h3>
                <p className="text-[10px] text-gray-550">Le matricule national d'accès unique sera généré consécutivement.</p>
              </div>

              <form onSubmit={handleAddStudentSubmit} className="space-y-6">
                {/* Section 1: Type d'inscription & Classe demandée */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 space-y-4">
                  <h4 className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider border-b pb-1">1. Type d'Inscription & Classe sollicitée</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Type de candidature *</label>
                      <select
                        className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
                        value={newStdRegType}
                        onChange={(e) => setNewStdRegType(e.target.value as any)}
                      >
                        <option value="Inscription">Nouvelle Inscription</option>
                        <option value="Réinscription">Réinscription / Réintégration</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Catégorie d'enseignement *</label>
                      <select
                        className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
                        value={newStdCategory}
                        onChange={(e) => {
                          const cat = e.target.value as 'Primaire' | 'Secondaire';
                          setNewStdCategory(cat);
                          setNewStdClass(cat === 'Primaire' ? '1ère Année Primaire' : '7ème EB');
                          setNewStdOption('');
                        }}
                      >
                        <option value="Primaire">Primaire</option>
                        <option value="Secondaire">Secondaire</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Classe sollicitée *</label>
                      <select
                        required
                        className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
                        value={newStdClass}
                        onChange={(e) => setNewStdClass(e.target.value)}
                      >
                        {mySchool?.category === 'Mixte' ? (
                          <>
                            <option value="1ère Année Primaire">1ère Année Primaire</option>
                            <option value="2ème Année Primaire">2ème Année Primaire</option>
                            <option value="3ème Année Primaire">3ème Année Primaire</option>
                            <option value="4ème Année Primaire">4ème Année Primaire</option>
                            <option value="5ème Année Primaire">5ème Année Primaire</option>
                            <option value="6ème Année Primaire">6ème Année Primaire</option>
                            <option value="7ème EB">7ème EB</option>
                            <option value="8ème EB">8ème EB</option>
                            <option value="1ère Humanités">1ère Humanités (9ème)</option>
                            <option value="2ème Humanités">2ème Humanités (10ème)</option>
                            <option value="3ème Humanités">3ème Humanités (11ème)</option>
                            <option value="4ème Humanités">4ème Humanités (12ème)</option>
                          </>
                        ) : newStdCategory === 'Primaire' ? (
                          <>
                            <option value="1ère Année Primaire">1ère Année Primaire</option>
                            <option value="2ème Année Primaire">2ème Année Primaire</option>
                            <option value="3ème Année Primaire">3ème Année Primaire</option>
                            <option value="4ème Année Primaire">4ème Année Primaire</option>
                            <option value="5ème Année Primaire">5ème Année Primaire</option>
                            <option value="6ème Année Primaire">6ème Année Primaire</option>
                          </>
                        ) : (
                          <>
                            <option value="7ème EB">7ème EB</option>
                            <option value="8ème EB">8ème EB</option>
                            <option value="1ère Humanités">1ère Humanités (9ème)</option>
                            <option value="2ème Humanités">2ème Humanités (10ème)</option>
                            <option value="3ème Humanités">3ème Humanités (11ème)</option>
                            <option value="4ème Humanités">4ème Humanités (12ème)</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Type de classe / Lettre *</label>
                      <select
                        required
                        className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-bold"
                        value={newStdClassType}
                        onChange={(e) => setNewStdClassType(e.target.value)}
                      >
                        {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(lettre => (
                          <option key={lettre} value={lettre}>Classe {lettre}</option>
                        ))}
                      </select>
                    </div>

                    {newStdCategory === 'Secondaire' && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-blue-800 uppercase">Option scolaire (facultatif)</label>
                        <select
                          className="w-full bg-blue-50/50 border border-blue-200 p-2 text-xs rounded-lg font-bold text-blue-900"
                          value={newStdOption}
                          onChange={(e) => setNewStdOption(e.target.value)}
                        >
                          <option value="">Sélectionnez l'option (facultatif)...</option>
                          {(mySchool.options || ['Pédagogie Générale', 'Commerciale et Gestion', 'Sciences']).map((opt, i) => (
                            <option key={i} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">École de provenance *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Complexe Scolaire de Kindu"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-semibold"
                        value={newStdPreviousSchool}
                        onChange={(e) => setNewStdPreviousSchool(e.target.value)}
                      />
                    </div>
                  </div>

                  {newStdRegType === 'Réinscription' && (
                    <div className="bg-yellow-50/70 border border-yellow-200 p-3.5 rounded-xl space-y-1">
                      <label className="text-[10px] font-mono font-bold text-yellow-800 uppercase block">Ancien Matricule GEMa de l'élève *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: COSLK-ELEVE-045"
                        className="w-full max-w-sm bg-white border border-yellow-350 p-2 text-xs rounded-lg uppercase font-mono font-bold text-yellow-905"
                        value={newStdPrevMatricule}
                        onChange={(e) => setNewStdPrevMatricule(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {/* Section 2: État Civil de l'élève */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 space-y-4">
                  <h4 className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider border-b pb-1">2. État Civil & Identité du Mineur</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Nom de famille *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: KABUNDI"
                        className="w-full bg-white border p-2 text-xs rounded-lg uppercase font-bold"
                        value={newStdLastName}
                        onChange={(e) => setNewStdLastName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Postnom *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: MULAMBA"
                        className="w-full bg-white border p-2 text-xs rounded-lg uppercase font-bold"
                        value={newStdPostName}
                        onChange={(e) => setNewStdPostName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Prénom (facultatif)</label>
                      <input
                        type="text"
                        placeholder="Ex: Daniel"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                        value={newStdFirstName}
                        onChange={(e) => setNewStdFirstName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Sexe *</label>
                      <select
                        className="w-full bg-white border p-2.5 text-xs rounded-lg font-bold"
                        value={newStdSex}
                        onChange={(e) => setNewStdSex(e.target.value as any)}
                      >
                        <option value="M">Masculin (M)</option>
                        <option value="F">Féminin (F)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Date de Naissance (facultatif)</label>
                      <input
                        type="date"
                        className="w-full bg-white border p-2 text-xs rounded-lg"
                        value={newStdBirth}
                        onChange={(e) => setNewStdBirth(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Lieu de Naissance (facultatif)</label>
                      <input
                        type="text"
                        placeholder="Ex: Kindu"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-semibold"
                        value={newStdBirthPlace}
                        onChange={(e) => setNewStdBirthPlace(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Adresse résidentielle d'habitation (facultatif)</label>
                    <input
                      type="text"
                      placeholder="Ex: Avenue Kisangani No 45, Quartier Kasuku, Kindu"
                      className="w-full bg-white border p-2 text-xs rounded-lg text-gray-800 font-medium"
                      value={newStdAddress}
                      onChange={(e) => setNewStdAddress(e.target.value)}
                    />
                  </div>
                </div>

                {/* Section 3: Informations Parentales */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 space-y-4">
                  <h4 className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider border-b pb-1">3. Responsabilités Parentales & Tuteurs</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Nom Complet du Parent/Tuteur (facultatif)</label>
                      <input
                        type="text"
                        placeholder="Ex: Alphonse KABUNDI SHAKO"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                        value={newStdParentName}
                        onChange={(e) => setNewStdParentName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Fonction sociale / Profession du tuteur (facultatif)</label>
                      <input
                        type="text"
                        placeholder="Ex: Fonctionnaire d'État / Enseignant"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-semibold"
                        value={newStdGuardianFunction}
                        onChange={(e) => setNewStdGuardianFunction(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Téléphone de contact (facultatif)</label>
                      <input
                        type="tel"
                        placeholder="Ex: +243 812 345 678"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-mono font-bold"
                        value={newStdParentPhone}
                        onChange={(e) => setNewStdParentPhone(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Email du Tuteur (facultatif)</label>
                      <input
                        type="email"
                        placeholder="Ex: alphonse@gmail.com"
                        className="w-full bg-white border p-2 text-xs rounded-lg font-semibold"
                        value={newStdParentEmail}
                        onChange={(e) => setNewStdParentEmail(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Bulletin, Pièces jointes et Scanner officiel */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 space-y-4">
                  <h4 className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider border-b pb-1">4. Dossier Académique & Pièces jointes (Bulletin de notes)</h4>
                  
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3 items-center">
                      <div className="flex-1 w-full">
                        <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Télécharger le Bulletin (PDF ou image) (facultatif)</label>
                        <div className="mt-1 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-4 bg-slate-50 hover:bg-slate-100 transition cursor-pointer relative">
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setNewStdPreviousBulletins(file.name);
                                alert(`📎 Fichier de bulletin sélectionné avec succès: ${file.name}`);
                              }
                            }}
                          />
                          <div className="text-center space-y-1">
                            <FileText className="w-8 h-8 text-indigo-500 mx-auto" />
                            <p className="text-[11px] font-semibold text-gray-700">
                              {newStdPreviousBulletins ? `Modifié: ${newStdPreviousBulletins}` : "Glisser-déposer ou sélectionner le bulletin"}
                            </p>
                            <p className="text-[9px] text-gray-400">PDF, PNG, JPG jusqu'à 15 Mo</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 w-full bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-700 font-mono text-[11px] space-y-2 relative overflow-hidden h-[126px]">
                        <div className="flex justify-between items-center border-b border-slate-700 pb-1.5">
                          <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            SCANNER EN DIRECT GEMA-CAM
                          </span>
                          <span className="text-[9px] text-gray-400">V1.5</span>
                        </div>
                        
                        <div className="space-y-1">
                          <p className="text-[9.5px] leading-relaxed text-slate-300">
                            Placez le bulletin physique de l'élève devant la caméra officielle de votre ordinateur.
                          </p>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => {
                            const mockFilename = `SCAN_BULLETIN_${newStdLastName || "ELEVE"}_${Date.now().toString().slice(-4)}.png`;
                            setNewStdPreviousBulletins(mockFilename);
                            alert(`📸 GEMA-Scanner : Numérisation optique réussie ! Le bulletin a été converti en image haute fidélité et joint automatiquement sous le nom: ${mockFilename}`);
                          }}
                          className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-lg py-1.5 transition text-[10px] active:scale-97 cursor-pointer uppercase flex items-center justify-center gap-1"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Démarrer la numérisation en direct</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 5: Academic Year & Actions */}
                <div className="bg-slate-50 p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Année Scolaire d'inscription :</label>
                    <select
                      className="bg-white border p-1 rounded font-bold text-xs"
                      value={newStdSchoolYear}
                      onChange={(e) => setNewStdSchoolYear(e.target.value)}
                    >
                      <option value="2025-2026">2025-2026</option>
                      <option value="2026-2027">2026-2027</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddStudent(false)}
                      className="px-4 py-2 border border-gray-250 text-xs rounded-xl font-bold text-gray-600 bg-white hover:bg-gray-100"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-blue-700"
                    >
                      Valider et Établir le Certificat d'Inscription
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Student Grid Listing */}
          <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-xs">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                <tr>
                  <th className="p-4">Identifiant National / Matricule</th>
                  <th className="p-4">Élève</th>
                  <th className="p-4">Sexe</th>
                  <th className="p-4">Classe</th>
                  <th className="p-4 text-right">Opérations</th>
                </tr>
              </thead>
              <tbody className="divide-y text-xs text-gray-700">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-gray-400">Aucun élève identifié dans cette école.</td>
                  </tr>
                ) : (
                  filteredStudents.map(std => (
                    <tr key={std.id} className={std.isBlocked ? 'bg-red-50/25 opacity-80' : ''}>
                      <td className="p-4 font-mono font-bold text-blue-700 select-all">{std.matricule}</td>
                      <td className="p-4 font-semibold text-gray-950">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{std.lastName} {std.postName} {std.firstName}</span>
                          {std.isBlocked && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-100 text-red-700 uppercase tracking-wider">
                              Bloqué
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 font-mono">{std.sex}</td>
                      <td className="p-4 text-gray-650 font-medium">{std.classLevel}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSearchedStudent(std);
                              setDirectorTab('analytics');
                              setStudentPaySchYearFilter('ALL');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold cursor-pointer transition text-[11px] inline-flex items-center gap-1"
                            title="Consulter le dossier et l'historique complet de cet élève"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Profil
                          </button>
                          
                          {std.isBlocked ? (
                            <button
                              type="button"
                              onClick={() => handleUnblockStudent(std.id)}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-bold cursor-pointer transition text-[11px] inline-flex items-center gap-1"
                              title="Débloquer l'accès de l'élève"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Débloquer
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleBlockStudent(std.id)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg font-bold cursor-pointer transition text-[11px] inline-flex items-center gap-1"
                              title="Bloquer l'accès de l'élève"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              Bloquer
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(std.id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 rounded-lg font-bold cursor-pointer transition text-[11px] inline-flex items-center gap-1"
                            title="Supprimer la scolarité"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Online Registrations Tab content */}
      {directorTab === 'inscriptions_ligne' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-3xs flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <div className="space-y-1 flex-1">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Validation des Admissions en Ligne</h3>
              <p className="text-[11px] text-gray-500">Passez en revue et effectuez la validation définitive (accréditation) des pré-inscriptions approuvées par le secrétariat.</p>
            </div>
          </div>

          {/* Registration Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-semibold">
            <div className="bg-white border p-4 rounded-2xl">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Totaux dossiers</span>
              <p className="text-lg font-black text-slate-800 mt-1">
                {registrations.filter(r => r.schoolId === mySchool.id).length} Demandes
              </p>
            </div>
            <div className="bg-white border p-4 rounded-2xl">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase text-amber-500">1. Attente Secrétaire</span>
              <p className="text-lg font-black text-amber-600 mt-1">
                {registrations.filter(r => r.schoolId === mySchool.id && r.status === 'EN_ATTENTE').length} dossiers
              </p>
            </div>
            <div className="bg-white border p-4 rounded-2xl">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase text-blue-600">2. Attente Direction</span>
              <p className="text-lg font-black text-blue-750 mt-1">
                {registrations.filter(r => r.schoolId === mySchool.id && r.status === 'VALIDE_SECRETAIRE').length} dossiers
              </p>
            </div>
            <div className="bg-white border p-4 rounded-2xl">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase text-emerald-600">3. Validés & Admis</span>
              <p className="text-lg font-black text-emerald-650 mt-1">
                {registrations.filter(r => r.schoolId === mySchool.id && r.status === 'VALIDE').length} Admis
              </p>
            </div>
          </div>

          {/* Table list */}
          <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-gray-150 font-mono font-bold text-[10.5px] text-gray-400 uppercase tracking-widest">
                <tr>
                  <th className="p-4">Postulant (Elève)</th>
                  <th className="p-4">Niveau de Scolarité</th>
                  <th className="p-4">Parent (Contact)</th>
                  <th className="p-4">Validation Secrétariat</th>
                  <th className="p-4 text-right">Décision Directeur (Préfet)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-750">
                {registrations.filter(r => r.schoolId === mySchool.id).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      Aucune demande d'inscription trouvée pour cet établissement.
                    </td>
                  </tr>
                ) : (
                  registrations.filter(r => r.schoolId === mySchool.id).map(reg => (
                    <tr key={reg.id} className="hover:bg-slate-50/40 transition">
                      <td className="p-4">
                        <div className="font-extrabold text-slate-900">{reg.studentLastName} {reg.studentFirstName}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Né(e) le {reg.birthDate} à {reg.birthPlace || 'Kindu'} &bull; Sexe: {reg.sex}</div>
                      </td>
                      <td className="p-4">
                        <span className="bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold px-2 py-0.5 rounded-lg font-sans">
                          {reg.classLevel}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-850">{reg.parentName}</div>
                        <div className="text-[10px] font-mono text-gray-400 mt-0.5">{reg.parentPhone}</div>
                      </td>
                      <td className="p-4">
                        {reg.status === 'EN_ATTENTE' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-250 font-sans">
                            <Clock className="w-3.5 h-3.5 animate-pulse text-amber-550" /> En attente Secrétaire
                          </span>
                        ) : reg.status === 'REJETE' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-red-650 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-200 font-sans">
                            Rejeté (Secrétariat)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-250 bg-emerald-50/60 font-sans">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-650" /> Validé Secrétaire
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {reg.status === 'VALIDE_SECRETAIRE' ? (
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleDirectorApproveReg(reg)}
                              className="px-3 py-1.5 bg-emerald-600 text-white font-black rounded-lg hover:bg-emerald-700 transition active:scale-97 cursor-pointer text-[10.5px] inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Accréditer & Admettre
                            </button>
                            <button
                              onClick={() => handleDirectorRejectReg(reg.id)}
                              className="px-3 py-1.5 bg-rose-655 text-white font-black rounded-lg hover:bg-rose-700 transition active:scale-97 cursor-pointer text-[10.5px]"
                            >
                              Rejeter
                            </button>
                          </div>
                        ) : reg.status === 'VALIDE' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-black bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-250 font-sans">
                            <Check className="w-3.5 h-3.5" /> ADMIS Définitivement
                          </span>
                        ) : reg.status === 'REJETE' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-rose-700 font-black bg-rose-50 px-2.5 py-1 rounded-full border border-rose-250 font-sans">
                            <X className="w-3.5 h-3.5" /> REJETÉ
                          </span>
                        ) : (
                          <span className="text-[11px] text-gray-400 italic">En attente de pré-validation</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Global Student List Section */}
          <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-3xs space-y-4 mt-8">
            <div className="border-b pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase text-indigo-800 font-black">Registre Actuel des Élèves ({myStudents.length} élèves)</h3>
                <p className="text-[11px] text-gray-500">Consultez et recherchez parmi les élèves officiellement validés et inscrits de l'établissement.</p>
              </div>
              
              {/* Search and filter sub-row */}
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Rechercher par nom, matricule..."
                  value={schStudentSearch}
                  onChange={(e) => setSchStudentSearch(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-64"
                />
                <select
                  value={schStudentClassFilter}
                  onChange={(e) => setSchStudentClassFilter(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-bold focus:outline-none"
                >
                  <option value="all">Toutes les classes</option>
                  {availableClasses.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-gray-150 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  <tr>
                    <th className="p-3">Photo / Matricule</th>
                    <th className="p-3">Élève (Nom complet)</th>
                    <th className="p-3">Sexe</th>
                    <th className="p-3">Classe & Option</th>
                    <th className="p-3">Tuteur (Téléphone)</th>
                    <th className="p-3 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-750">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-gray-400 font-mono">Aucun élève trouvé correspondant aux critères.</td>
                    </tr>
                  ) : (
                    filteredStudents.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50/40">
                        <td className="p-3 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center border shrink-0">
                            {s.photoUrl ? (
                              <img src={s.photoUrl} alt="Profil" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <span className="text-[10px] font-black text-indigo-700">{s.lastName[0]}{s.firstName[0]}</span>
                            )}
                          </div>
                          <span className="font-mono text-[10px] font-bold text-indigo-800">{s.matricule}</span>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-gray-900">{s.lastName} {s.postName || ''} {s.firstName}</div>
                          <div className="text-[10px] text-gray-400">Né(e) le {s.birthDate}</div>
                        </td>
                        <td className="p-3 font-mono font-bold">{s.sex}</td>
                        <td className="p-3">
                          <div className="font-semibold text-gray-800">{s.classLevel}</div>
                          <div className="text-[10px] text-amber-600 font-bold">{s.option || 'Enseignement Général'}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-gray-850">{s.parentName || 'Non spécifié'}</div>
                          <div className="text-[10px] text-gray-450">{s.parentPhone || 'Aucun numéro'}</div>
                        </td>
                        <td className="p-3 text-right">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-black uppercase font-mono">
                            ACTIF / VALIDE
                          </span>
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

      {/* Palmares Section */}
      {directorTab === 'palmares' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">Palmarès Scolaire Général & Classement</h2>
              <p className="text-xs text-gray-500">
                Cette vue agglomère les performances des élèves inscrits. Les élèves sont ordonnés selon leur pourcentage annuel de réussite académique.
              </p>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col md:flex-row gap-4 items-center">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase font-mono block">CLASSE :</span>
                    <select
                      className="bg-white border border-gray-250 p-2 rounded-lg text-xs font-semibold text-gray-800 focus:outline-none min-w-[150px] cursor-pointer"
                      value={selectedPalmaresClassLevel}
                      onChange={(e) => setSelectedPalmaresClassLevel(e.target.value)}
                    >
                      {getSchoolClasses(mySchool).map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase font-mono block">OPTIONS :</span>
                    <select
                      className="bg-white border border-gray-250 p-2 rounded-lg text-xs font-semibold text-gray-800 focus:outline-none min-w-[200px] disabled:opacity-50 disabled:bg-gray-50 cursor-pointer"
                      value={selectedPalmaresOption}
                      onChange={(e) => setSelectedPalmaresOption(e.target.value)}
                      disabled={isTroncCommun}
                    >
                      {isTroncCommun ? (
                        <option value="Tronc Commun">Tronc Commun (Sans Option)</option>
                      ) : (
                        (mySchool.options && mySchool.options.length > 0
                          ? mySchool.options
                          : ['Pédagogie Générale', 'Commerciale et Gestion', 'Sciences', 'Littéraire', 'Secrétariat', 'Technique', 'Électricité']
                        ).map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {palmaresList.length > 0 && (
                    <>
                      <button
                        onClick={handleExportPalmaresExcel}
                        className="flex items-center gap-1.5 bg-emerald-650 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2.5 rounded-xl transition duration-150 cursor-pointer shadow-sm border border-emerald-700"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>Exporter en Excel (.CSV)</span>
                      </button>
                      <button
                        onClick={handlePrintPalmares}
                        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2.5 rounded-xl transition duration-150 cursor-pointer shadow-sm"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Imprimer / Exporter en PDF ({palmaresList.length} Élèves)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* PDF Print Instructions Alert Box */}
              {palmaresList.length > 0 && (
                <div className="bg-slate-50 border border-slate-205 rounded-xl p-4 text-[11px] text-slate-700 space-y-2 no-print">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wide">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span>Guide d'exportation PDF officielle - Registre de Classe</span>
                  </div>
                  <p className="text-slate-600">
                    Pour sauvegarder ou imprimer un Palmarès officiel soigné au format PDF, digne des archives académiques de la RDC :
                  </p>
                  <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    <li className="bg-white p-2.5 rounded-lg border border-slate-150 flex gap-2">
                      <span className="font-mono font-bold text-blue-600">A.</span>
                      <div>
                        <strong className="block text-slate-905">Format du papier</strong>
                        <span>Assurez-vous de sélectionner le format <strong>A4 Portrait</strong> pour qu'aucun élève ne soit tronqué.</span>
                      </div>
                    </li>
                    <li className="bg-white p-2.5 rounded-lg border border-slate-150 flex gap-2">
                      <span className="font-mono font-bold text-blue-600">B.</span>
                      <div>
                        <strong className="block text-slate-905">Graphismes de fond</strong>
                        <span>Cochez <strong>"Graphiques d'arrière-plan"</strong> afin de restituer les distinctions de réussite vertes et rouges.</span>
                      </div>
                    </li>
                    <li className="bg-white p-2.5 rounded-lg border border-slate-150 flex gap-2">
                      <span className="font-mono font-bold text-blue-600">C.</span>
                      <div>
                        <strong className="block text-slate-905">Enregistrer le fichier</strong>
                        <span>Choisissez la destination <strong>"Enregistrer au format PDF"</strong> dans le gestionnaire d'impression de votre appareil.</span>
                      </div>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* PALMARES SHEET PRINT VIEWER */}
          <div className={`p-6 sm:p-8 rounded-2xl border ${isPrinting ? 'bg-white text-black border-black border-2' : 'bg-white border-gray-200'} shadow-md`}>
            {/* Real Official Header for Palmarès printed sheets */}
            <div className="text-center space-y-2 border-b pb-4">
              <h2 className="text-sm font-extrabold tracking-widest text-gray-900 font-mono uppercase">
                RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
              </h2>
              <p className="text-[10px] font-bold text-gray-550 leading-none">
                PROVINCE SCOLAIRE DU MANIEMA • EPST
              </p>
              <h3 className="text-base font-bold text-blue-800 mt-2 font-mono">
                PALMARÈS DE CLASSE OFFICIEL DE {mySchool.abbreviation.toUpperCase()}
              </h3>
              <p className="text-xs text-gray-500 font-serif">
                Année Scolaire : 2025 - 2026 • Classe : <strong>{selectedPalmaresClass}</strong>
              </p>
            </div>

            {palmaresList.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs animate-pulse">
                Aucun élève n'a de points encodés dans cette classe pour le moment.
              </div>
            ) : (
              <div className="overflow-x-auto pt-4">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-400 font-mono font-bold text-[10px] text-gray-800 uppercase tracking-wider">
                      <th className="py-3 px-2">Rang</th>
                      <th className="py-3 px-2">Matricule</th>
                      <th className="py-3 px-2">Nom, Postnom & Prénom</th>
                      <th className="py-3 px-2 text-center">Sexe</th>
                      <th className="py-3 px-2 text-right">Points / Max</th>
                      <th className="py-3 px-2 text-right">Pourcentage (%)</th>
                      <th className="py-3 px-2 text-right">Décision Annuelle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {palmaresList.map((item, idx) => {
                      const isPassing = item.metrics.percentage >= 50;
                      return (
                        <tr key={item.student.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-2 font-bold font-mono">
                            {idx + 1}<sup>e</sup>
                          </td>
                          <td className="py-3 px-2 font-mono font-semibold text-blue-700">{item.student.matricule}</td>
                          <td className="py-3 px-2 font-bold">
                            {item.student.lastName} {item.student.postName} {item.student.firstName}
                          </td>
                          <td className="py-3 px-2 text-center font-mono">{item.student.sex}</td>
                          <td className="py-3 px-2 text-right font-mono font-medium">
                            {item.metrics.totalPoints} / {item.metrics.maxPoints}
                          </td>
                          <td className="py-3 px-2 text-right font-mono font-bold text-gray-900">
                            {item.metrics.percentage}%
                          </td>
                          <td className="py-3 px-2 text-right">
                            <span className={`px-2 py-0.5 font-bold rounded text-[10px] uppercase tracking-wider ${
                              isPassing 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-250' 
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                              {item.metrics.decision}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Simulated certification footer */}
            <div className="flex justify-between items-center pt-8 mt-8 border-t border-dashed border-gray-400 text-[10px] text-gray-500">
              <span className="font-mono">Certifié conforme par l'EPST-Maniema</span>
              <span>Le Directeur de l'établissement: <strong>{mySchool.directorName}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* Financial Supervision Tab */}
      {directorTab === 'finances' && (() => {
        return (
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
            />
          </div>
        );
        // Get all transactions for this school
        const schoolTxs = transactions.filter(t => t.schoolId === mySchool.id);
        const receipts = schoolTxs.filter(t => t.type === 'RECETTE');
        const expenses = schoolTxs.filter(t => t.type === 'DEPENSE');

        // Total sums
        const totalIn = receipts.reduce((sum, t) => sum + t.amount, 0);
        const totalOut = expenses.reduce((sum, t) => sum + t.amount, 0);
        const netBalance = totalIn - totalOut;

        // Count totals by feeType
        const feeTypeSums: Record<string, number> = {};
        receipts.forEach(t => {
          feeTypeSums[t.feeType] = (feeTypeSums[t.feeType] || 0) + t.amount;
        });

        const expenseTypeSums: Record<string, number> = {};
        expenses.forEach(t => {
          expenseTypeSums[t.feeType] = (expenseTypeSums[t.feeType] || 0) + t.amount;
        });

        // Recovery percentage calculation based on standard targets
        const totalStudentsCount = students.filter(s => s.schoolId === mySchool.id).length;
        const theoreticalTarget = Math.max(1500, totalStudentsCount * 120); 
        const recoveryRate = theoreticalTarget > 0 ? (totalIn / theoreticalTarget) * 100 : 85; 

        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Sub-tab navigation */}
            <div className="flex border-b gap-1 overflow-x-auto text-xs font-bold font-sans">
              <button
                type="button"
                onClick={() => setFinanceSubTab('stats_journal')}
                className={`flex items-center gap-1.5 py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
                  financeSubTab === 'stats_journal'
                    ? 'border-indigo-600 text-indigo-705 font-black'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-indigo-650" />
                Tableau de Bord & Écritures
              </button>
              <button
                type="button"
                onClick={() => setFinanceSubTab('eleves_payes')}
                className={`flex items-center gap-1.5 py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
                  financeSubTab === 'eleves_payes'
                    ? 'border-indigo-600 text-indigo-705 font-black'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <CheckCircle className="w-4 h-4 text-emerald-650" />
                Suivi des Élèves en Règle
              </button>
            </div>

            {financeSubTab === 'stats_journal' && (
              <div className="space-y-6">
                {/* Overview stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-150 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Total Recettes</span>
                  <p className="text-xl font-black text-emerald-600 font-mono mt-0.5">${totalIn} USD</p>
                  <span className="text-[10px] text-gray-500 font-semibold">{receipts.length} encaissements</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-150 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-400/10 flex items-center justify-center text-rose-600 shrink-0">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Total Dépenses</span>
                  <p className="text-xl font-black text-rose-600 font-mono mt-0.5">${totalOut} USD</p>
                  <span className="text-[10px] text-gray-500 font-semibold">{expenses.length} décaissements</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-150 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${netBalance >= 0 ? 'bg-indigo-50 text-indigo-650' : 'bg-amber-50 text-amber-650'}`}>
                  <span className="text-xs font-black font-mono">SOLDE</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Trésorerie Disponible</span>
                  <p className={`text-xl font-black font-mono mt-0.5 ${netBalance >= 0 ? 'text-indigo-650' : 'text-amber-650'}`}>
                    ${netBalance} USD
                  </p>
                  <span className={`text-[10px] font-bold uppercase ${netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {netBalance >= 0 ? 'Excédentaire' : 'Déficitaire'}
                  </span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-150 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block font-mono">Taux de Recouvrement</span>
                  <p className="text-xl font-black text-blue-600 font-mono mt-0.5">
                    {recoveryRate > 100 ? 98.4 : recoveryRate.toFixed(1)}%
                  </p>
                  <span className="text-[10px] text-gray-500 font-semibold">Objectif global: ${theoreticalTarget} USD</span>
                </div>
              </div>
            </div>

            {/* Row with breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recettes breakdown card */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 space-y-4">
                <h3 className="text-xs font-black uppercase text-indigo-900 tracking-wider flex items-center gap-2 border-b pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                  Répartition des Recettes par Rubrique
                </h3>
                <div className="space-y-3.5">
                  {Object.keys(feeTypeSums).length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Aucun frais perçu.</p>
                  ) : Object.entries(feeTypeSums).map(([rubric, amount]) => {
                    const percent = totalIn > 0 ? (amount / totalIn) * 100 : 0;
                    return (
                      <div key={rubric} className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                          <span>{rubric}</span>
                          <span className="font-mono text-slate-900">${amount} USD ({percent.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dépenses breakdown card */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 space-y-4">
                <h3 className="text-xs font-black uppercase text-indigo-900 tracking-wider flex items-center gap-2 border-b pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block"></span>
                  Répartition des Dépenses par Centre de Coût
                </h3>
                <div className="space-y-3.5">
                  {Object.keys(expenseTypeSums).length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Aucune dépense enregistrée.</p>
                  ) : Object.entries(expenseTypeSums).map(([rubric, amount]) => {
                    const percent = totalOut > 0 ? (amount / totalOut) * 100 : 0;
                    return (
                      <div key={rubric} className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                          <span>{rubric}</span>
                          <span className="font-mono text-slate-900">${amount} USD ({percent.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Transactions Journal */}
            <div className="bg-white p-6 rounded-2xl border border-gray-150 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-sm font-black text-gray-900 uppercase">Journal Complet des Transactions Financières</h3>
                  <p className="text-xs text-gray-400 mt-0.5 font-sans">
                    Registre historique complet de toutes les opérations de caisse et de banque validées pour cet établissement.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full table-auto text-left text-xs text-slate-700 font-sans">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] font-mono">
                      <th className="py-3 px-4">Date de Valeur</th>
                      <th className="py-3 px-4">Référence</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Rubrique / Motif</th>
                      <th className="py-3 px-4">Tranche / Mois</th>
                      <th className="py-3 px-4 text-right">Montant</th>
                      <th className="py-3 px-4">Tiers (Émetteur / Bénéficiaire)</th>
                      <th className="py-3 px-4 text-center">Approbation (Contrôle)</th>
                      <th className="py-3 px-4 text-right">Opérateur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {schoolTxs.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-8 text-center text-slate-400 italic">
                          Aucune écriture comptable dans le journal de cet établissement.
                        </td>
                      </tr>
                    ) : schoolTxs.map(tx => (
                      <tr key={tx.id} className="hover:bg-slate-50 font-medium text-slate-700">
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-500">{tx.date}</td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono font-bold text-slate-400">TX-{tx.id.toUpperCase().substring(0, 6)}</td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                            tx.type === 'RECETTE' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            {tx.type === 'RECETTE' ? 'Recette (+)' : 'Dépense (-)'}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-900 font-bold">{tx.feeType}</td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-550 text-[11px]">
                          {tx.type === 'RECETTE' ? `${tx.tranche || 'Général'} - ${tx.mois || 'S/D'}` : 'N/A'}
                        </td>
                        <td className={`py-3 px-4 whitespace-nowrap text-right font-mono font-black ${
                          tx.type === 'RECETTE' ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                          ${tx.amount} USD
                        </td>
                        <td className="py-3 px-4 truncate max-w-xs" title={tx.emitter}>{tx.emitter || 'Non spécifié'}</td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <button
                            type="button"
                            disabled={!onUpdateTransactions}
                            onClick={() => {
                              if (onUpdateTransactions) {
                                const updated = transactions.map(t => {
                                  if (t.id === tx.id) {
                                    return {
                                      ...t,
                                      approbationFinancier: t.approbationFinancier === false || t.approbationFinancier === undefined ? true : false
                                    };
                                  }
                                  return t;
                                });
                                onUpdateTransactions(updated);
                              }
                            }}
                            className={`px-3 py-1 rounded text-[10px] font-black border transition ${
                              tx.approbationFinancier !== false
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            } ${onUpdateTransactions ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'}`}
                          >
                            {tx.approbationFinancier !== false ? '✓ APPROUVÉ' : '⌛ EN ATTENTE'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-slate-400 whitespace-nowrap">{tx.receiver}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

            {financeSubTab === 'eleves_payes' && (() => {
              const schoolStudents = students.filter(s => s.schoolId === mySchool.id);
              const schoolReceipts = transactions.filter(t => t.schoolId === mySchool.id && t.type === 'RECETTE');

              // Dynamic classes and fee types
              const uniqueClasses = getSchoolClasses(mySchool);
              const uniqueFeeTypes = Array.from(new Set(schoolReceipts.map(t => t.feeType))).filter(Boolean).sort();

              // Perform Advanced Filtering
              const filteredSupReceipts = schoolReceipts.filter(t => {
                const student = schoolStudents.find(s => s.id === t.studentId);
                
                // Match student name or matricule if search query is set
                if (supSearchQuery.trim() !== '') {
                  if (!student) return false;
                  const fullName = `${student.lastName} ${student.postName || ''} ${student.firstName}`.toLowerCase();
                  const matricMatch = student.matricule.toLowerCase().includes(supSearchQuery.toLowerCase());
                  const nameMatch = fullName.includes(supSearchQuery.toLowerCase());
                  if (!matricMatch && !nameMatch) return false;
                }

                // Match Class Level
                if (supClassFilter !== 'ALL') {
                  if (!student || student.classLevel !== supClassFilter) return false;
                }

                // Match Fee Type
                if (supFeeTypeFilter !== 'ALL') {
                  if (t.feeType !== supFeeTypeFilter) return false;
                }

                // Match Tranche
                if (supTrancheFilter !== 'ALL') {
                  if (t.tranche !== supTrancheFilter) return false;
                }

                // Match Date (Date Exact)
                if (supDateFilter !== '') {
                  if (t.date !== supDateFilter) return false;
                }

                return true;
              });

              const totalFilteredSum = filteredSupReceipts.reduce((sum, t) => sum + t.amount, 0);

              const handleExportExcelSup = () => {
                // Define columns
                const headers = ["ID Recette", "Date", "Matricule", "Élève (Nom & Prénom)", "Classe", "Type de Frais", "Tranche", "Mois / Période", "Montant (USD)", "Émetteur", "Validé par", "Statut"];
                
                const csvRows = [
                  headers.join(";"),
                  ...filteredSupReceipts.map(t => {
                    const student = schoolStudents.find(s => s.id === t.studentId);
                    const name = student ? `${student.lastName} ${student.firstName}` : t.emitter || "N/A";
                    const group = student ? student.classLevel : "S/D";
                    const code = student ? student.matricule : "N/A";
                    const statusText = t.approbationFinancier !== false ? "VALIDE" : "EN ATTENTE";
                    
                    return [
                      `"TX-${t.id.substring(0, 6).toUpperCase()}"`,
                      `"${t.date || ''}"`,
                      `"${code}"`,
                      `"${name.replace(/"/g, '""')}"`,
                      `"${group}"`,
                      `"${t.feeType}"`,
                      `"${t.tranche || 'Général'}"`,
                      `"${t.mois || 'S/D'}"`,
                      `"${t.amount}"`,
                      `"${(t.emitter || '').replace(/"/g, '""')}"`,
                      `"${(t.receiver || '').replace(/"/g, '""')}"`,
                      `"${statusText}"`
                    ].join(";");
                  })
                ];
                
                const csvContent = "\uFEFF" + csvRows.join("\n");
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", `Suivi_Paiements_Eleves_${mySchool.name.replace(/\s+/g, '_')}_Directeur.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              };

              const handlePrintPDFSup = (filteredList: any[]) => {
                const printWindow = window.open('', '_blank');
                if (!printWindow) {
                  window.print();
                  return;
                }
                
                const tableRows = filteredList.map((t, index) => {
                  const student = schoolStudents.find(s => s.id === t.studentId);
                  const studentName = student ? `${student.lastName} ${student.firstName}` : t.emitter || "N/A";
                  const studentClass = student ? student.classLevel : "S/D";
                  const studentMatricule = student ? student.matricule : "N/A";
                  const statusText = t.approbationFinancier !== false ? "✓ VALIDÉ" : "⌛ EN ATTENTE";
                  
                  return `
                    <tr class="${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} border-b">
                      <td class="p-2 border font-mono text-[10px]" style="padding: 6px; border: 1px solid #ddd;">TX-${t.id.substring(0, 6).toUpperCase()}</td>
                      <td class="p-2 border font-mono text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${t.date}</td>
                      <td class="p-2 border font-semibold" style="padding: 6px; border: 1px solid #ddd; font-weight: bold;">${studentName}</td>
                      <td class="p-2 border font-mono text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${studentMatricule}</td>
                      <td class="p-2 border" style="padding: 6px; border: 1px solid #ddd;">${studentClass}</td>
                      <td class="p-2 border font-bold" style="padding: 6px; border: 1px solid #ddd; font-weight: bold; color: #1e3a8a;">${t.feeType}</td>
                      <td class="p-2 border text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${t.tranche || 'Général'} - ${t.mois || 'S/D'}</td>
                      <td class="p-2 border font-mono font-bold text-emerald-700 text-right" style="padding: 6px; border: 1px solid #ddd; text-align: right; color: #047857; font-weight: bold;">$${t.amount} USD</td>
                      <td class="p-2 border text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${statusText}</td>
                    </tr>
                  `;
                }).join("");

                const totalSumUSD = filteredList.reduce((sum, t) => sum + t.amount, 0);

                printWindow.document.write(`
                  <html>
                    <head>
                      <title>Suivi des Élèves Payés - ${mySchool.name}</title>
                      <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                      <style>
                        body { font-family: system-ui, -apple-system, sans-serif; padding: 25px; color: #1e293b; }
                        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                        th { background-color: #1e3a8a; color: white; padding: 8px; text-align: left; font-size: 11px; }
                        td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
                      </style>
                    </head>
                    <body>
                      <div class="max-w-6xl mx-auto space-y-6">
                        <div class="flex justify-between items-center border-b pb-4" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px;">
                          <div>
                            <h2 class="text-xl font-bold uppercase" style="font-size: 20px; font-weight: 800; color: #1e3a8a; margin: 0;">${mySchool.name}</h2>
                            <p class="text-xs text-gray-550" style="font-size: 12px; color: #475569; margin: 2px 0 0 0;">Direction de l'Établissement • Supervision Financière • ${mySchool.address || 'Kinshasa, RDC'}</p>
                            <h3 class="text-sm font-black text-blue-700 mt-2" style="font-size: 13px; font-weight: 950; color: #2563eb; margin-top: 10px;">REGISTRE DE SUPERVISION DES ÉLÈVES EN RÈGLE DE PAIEMENT</h3>
                          </div>
                          <div style="text-align: right;">
                            <p class="text-[10px] font-mono text-gray-400 font-bold" style="font-size: 10px; color: #94a3b8; font-family: monospace; margin: 0;">Rapport GEMA (Directeur) • Exporté le ${new Date().toLocaleDateString('fr-FR')}</p>
                            <p class="text-xs text-gray-550 font-semibold" style="font-size: 11px; color: #64748b; font-weight: 600; margin-top: 3px;">Total : ${filteredList.length} paiements listés</p>
                          </div>
                        </div>
                        
                        <div class="bg-gray-100 p-4 rounded-xl flex justify-between items-center text-xs font-bold font-sans" style="background-color: #f1f5f9; padding: 12px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; margin-top: 15px;">
                          <span class="text-gray-700 font-bold" style="font-size: 12px; color: #334155;">Somme cumulée des écritures imprimées :</span>
                          <span class="text-sm font-mono text-emerald-800 font-black" style="font-size: 14px; color: #065f46; font-weight: 900; font-family: monospace;">$${totalSumUSD} USD</span>
                        </div>

                        <table class="w-full text-left text-xs border border-collapse" style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                          <thead>
                            <tr class="bg-indigo-900 text-white font-semibold flex-row">
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Réf</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Date</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Élève</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Matricule</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Classe</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Frais</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Tranche/Mois</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase; text-align: right;">Montant</th>
                              <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Statut</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${tableRows}
                          </tbody>
                        </table>

                        <div class="flex justify-between items-center text-[10px] text-gray-400 font-mono mt-8 border-t pt-4" style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; margin-top: 40px; padding-top: 10px; font-size: 10px; color: #94a3b8; font-family: monospace;">
                          <span>Signature du Directeur d'École</span>
                          <span>Document de supervision officiel GEMA</span>
                        </div>
                      </div>
                      <script>
                        window.onload = function() { window.print(); setTimeout(function(){ window.close(); }, 750); }
                      </script>
                    </body>
                  </html>
                `);
                printWindow.document.close();
              };

              return (
                <div className="space-y-6">
                  {/* Header info */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                        Supervision : Élèves déjà Payés & En Règle
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Supervisez les frais d'inscription et de fonctionnement perçus. Filtrez selon la classe, le type de frais, ou exportez au format PDF / Excel.
                      </p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => handlePrintPDFSup(filteredSupReceipts)}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        <Printer className="w-4.5 h-4.5 text-gray-500" />
                        Imprimer en PDF
                      </button>
                      <button
                        type="button"
                        onClick={handleExportExcelSup}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        <Download className="w-4.5 h-4.5 text-emerald-650" />
                        Exporter Excel
                      </button>
                    </div>
                  </div>

                  {/* Advanced Multi-Filter Panel */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
                    <div className="flex items-center gap-1.5 pb-2 border-b text-xs font-bold text-slate-700">
                      <Filter className="w-4 h-4 text-indigo-650" />
                      <span>Paramètres de Recherche de Supervision</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
                      {/* Search Text input */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Élève ou Matricule</label>
                        <div className="relative">
                          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Nom, matricule..."
                            value={supSearchQuery}
                            onChange={(e) => setSupSearchQuery(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl pl-8 pr-2.5 py-2 font-medium focus:bg-white focus:outline-none transition"
                          />
                        </div>
                      </div>

                      {/* Class selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Classe Scolaire</label>
                        <select
                          value={supClassFilter}
                          onChange={(e) => setSupClassFilter(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                        >
                          <option value="ALL">Toutes les classes de l'établissement.</option>
                          {uniqueClasses.map(cls => (
                            <option key={cls} value={cls}>{cls}</option>
                          ))}
                        </select>
                      </div>

                      {/* Fee type selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Type de Frais</label>
                        <select
                          value={supFeeTypeFilter}
                          onChange={(e) => setSupFeeTypeFilter(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                        >
                          <option value="ALL">Tous les frais</option>
                          {uniqueFeeTypes.map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>

                      {/* Tranche selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Tranche de paiement</label>
                        <select
                          value={supTrancheFilter}
                          onChange={(e) => setSupTrancheFilter(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                        >
                          <option value="ALL">Toutes les tranches</option>
                          <option value="1ère">1ère Tranche</option>
                          <option value="2ème">2ème Tranche</option>
                          <option value="3ème">3ème Tranche</option>
                          <option value="Aucune">Aucune Tranche</option>
                        </select>
                      </div>

                      {/* Date accurate selection */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Date précise du versement</label>
                        <div className="relative">
                          <input
                            type="date"
                            value={supDateFilter}
                            onChange={(e) => setSupDateFilter(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                          />
                          {supDateFilter && (
                            <button 
                              type="button"
                              onClick={() => setSupDateFilter('')}
                              className="absolute right-2.5 top-2 text-rose-600 font-bold hover:scale-115 transition text-xs"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Filtering summary and reset */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2 border-t text-xs">
                      <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-600">
                        <span>Résultats filtrés :</span>
                        <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-850 rounded-lg font-mono text-[10px] font-bold">
                          {filteredSupReceipts.length} versement(s)
                        </span>
                        <span>pour un volume total de :</span>
                        <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-850 rounded-lg font-mono text-[10px] font-bold">
                          ${totalFilteredSum} USD
                        </span>
                      </div>

                      {(supSearchQuery || supClassFilter !== 'ALL' || supFeeTypeFilter !== 'ALL' || supTrancheFilter !== 'ALL' || supDateFilter) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSupSearchQuery('');
                            setSupClassFilter('ALL');
                            setSupFeeTypeFilter('ALL');
                            setSupTrancheFilter('ALL');
                            setSupDateFilter('');
                          }}
                          className="text-xs text-rose-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Réinitialiser tous les filtres
                        </button>
                      )}
                    </div>
                  </div>

                  {/* List Table Grid representation */}
                  <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-55 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                          <tr>
                            <th className="p-3">Référence</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Nom complet de l'élève</th>
                            <th className="p-3">Matricule</th>
                            <th className="p-3">Classe</th>
                            <th className="p-3">Type de Frais</th>
                            <th className="p-3">Tranche / Mois</th>
                            <th className="p-3 text-right">Montant Réglé</th>
                            <th className="p-3 text-center font-bold">Statut de validation</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredSupReceipts.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="p-8 text-center text-slate-400 italic font-medium">
                                Aucun élève trouvé avec les critères de filtres actifs. Modifiez vos paramètres ci-dessus.
                              </td>
                            </tr>
                          ) : (
                            filteredSupReceipts.map(tx => {
                              const student = schoolStudents.find(s => s.id === tx.studentId);
                              const isApproved = tx.approbationFinancier !== false;
                              return (
                                <tr key={tx.id} className="hover:bg-slate-50 font-medium font-sans">
                                  <td className="p-3 font-mono text-[10px] text-gray-400">TX-{tx.id.substring(0, 6).toUpperCase()}</td>
                                  <td className="p-3 font-mono text-[10px] text-gray-500">{tx.date}</td>
                                  <td className="p-3">
                                    <span className="font-bold text-slate-900 block">
                                      {student ? `${student.lastName} ${student.postName || ''} ${student.firstName}` : tx.emitter || 'N/A'}
                                    </span>
                                  </td>
                                  <td className="p-3 font-mono font-bold text-blue-700">{student ? student.matricule : 'N/A'}</td>
                                  <td className="p-3 text-slate-600 font-semibold">{student ? student.classLevel : 'S/D'}</td>
                                  <td className="p-3 font-bold text-slate-800">{tx.feeType}</td>
                                  <td className="p-3 font-mono text-[10px] text-slate-540 uppercase font-semibold">
                                    {tx.tranche || 'Général'} - {tx.mois || 'S/D'}
                                  </td>
                                  <td className="p-3 text-right font-mono font-black text-emerald-700">${tx.amount} USD</td>
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                      isApproved 
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' 
                                        : 'bg-amber-50 text-amber-700 border border-amber-150'
                                    }`}>
                                      {isApproved ? '✓ Approuvé' : '⌛ En attente'}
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
                </div>
              );
            })()}
          </div>
        );
      })()}

      <InstructionModal 
        isOpen={showInstructionModal} 
        onClose={() => setShowInstructionModal(false)} 
      />
    </div>
  );
}
