import React, { useState } from 'react';
import { 
  Building, Users, TrendingUp, PlusCircle, Trash2, ShieldCheck, 
  Activity, Sliders, Search, BookOpen, Plus, Key, Sparkles, 
  UserCheck, UserPlus, Lock, FileText, AlertTriangle, DollarSign,
  GraduationCap, Briefcase, ChevronRight, HelpCircle, Upload, Paperclip,
  Mail, MessageSquare, Mic, Play, Download, Share2, CheckCircle,
  IdCard, Printer, Camera, QrCode, RefreshCw, History, ListFilter
} from 'lucide-react';
import { 
  School, Student, Teacher, Course, Grade, Personnel, 
  FinancialTransaction, OnlineRegistration, DisciplinaryRecord, 
  ModificationLog, SchoolFeeConfig, Inspector, SchoolObjective,
  Message, TrashItem
} from '../types';

import DashboardAdmin from './DashboardAdmin';
import DashboardDirector from './DashboardDirector';
import DashboardStudies from './DashboardStudies';
import DashboardFinance from './DashboardFinance';
import DashboardSecretary from './DashboardSecretary';
import DashboardDiscipline from './DashboardDiscipline';
import DashboardTeacher from './DashboardTeacher';
import DashboardPromoteur from './DashboardPromoteur';
import PersonnelProfileEditor from './PersonnelProfileEditor';
import PageMessages from './PageMessages';

interface DashboardSuperAdminProps {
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
  feeConfigs: SchoolFeeConfig[];
  inspectors: Inspector[];
  objectives: SchoolObjective[];
  resultsPublished: boolean;
  loginLogs: any[];
  onUpdateSchools: (schools: School[]) => void;
  onUpdateTeachers: (teachers: Teacher[]) => void;
  onUpdateStudents: (students: Student[]) => void;
  onUpdateCourses: (courses: Course[]) => void;
  onUpdateGrades: (grades: Grade[]) => void;
  onUpdatePersonnel: (pers: Personnel[]) => void;
  onUpdateTransactions: (txs: FinancialTransaction[]) => void;
  onUpdateRegistrations: (regs: OnlineRegistration[]) => void;
  onUpdateDisciplineRecords: (records: DisciplinaryRecord[]) => void;
  onUpdateInspectors: (inspectors: Inspector[]) => void;
  onUpdateFeeConfigs: (configs: SchoolFeeConfig[]) => void;
  onUpdateObjectives?: (objectives: SchoolObjective[]) => void;
  onUpdateResultsPublished?: (published: boolean) => void;
  onAddModificationLog: (log: ModificationLog) => void;
  currentPersonnelId: string;
  superAdminPassword?: string;
  onUpdateSuperAdminPassword?: (newPass: string) => void;
  messages?: Message[];
  onUpdateMessages?: (msgs: Message[]) => void;
  onLogDeletion?: (targetId: string, targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE', targetName: string, oldValue?: string, changedBy?: string, userRole?: string, deletedObject?: any) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
  trash?: TrashItem[];
  onRestoreTrashItem?: (item: TrashItem) => void;
  onDeleteTrashItemPermanently?: (id: string) => void;
  onEmptyTrash?: () => void;
}

interface SchoolBackup {
  id: string;
  timestamp: string;
  school: School;
  students: Student[];
  teachers: Teacher[];
  personnel: Personnel[];
  courses: Course[];
  transactions: FinancialTransaction[];
  registrations: OnlineRegistration[];
  disciplineRecords: DisciplinaryRecord[];
  feeConfigs: SchoolFeeConfig[];
  grades: Grade[];
  objectives?: SchoolObjective[];
  isDataWipeOnly?: boolean;
}

export default function DashboardSuperAdmin({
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
  feeConfigs,
  inspectors = [],
  objectives,
  resultsPublished,
  loginLogs,
  onUpdateSchools,
  onUpdateTeachers,
  onUpdateStudents,
  onUpdateCourses,
  onUpdateGrades,
  onUpdatePersonnel,
  onUpdateTransactions,
  onUpdateRegistrations,
  onUpdateDisciplineRecords,
  onUpdateInspectors,
  onUpdateFeeConfigs,
  onUpdateObjectives,
  onUpdateResultsPublished,
  onAddModificationLog,
  currentPersonnelId,
  superAdminPassword = 'superadmin123',
  onUpdateSuperAdminPassword,
  messages = [],
  onUpdateMessages,
  onLogDeletion,
  requestConfirm,
  trash = [],
  onRestoreTrashItem,
  onDeleteTrashItemPermanently,
  onEmptyTrash
}: DashboardSuperAdminProps) {

  // Current sub-view: console system OR operative delegated workspace OR profil OR credentials OR audit logs OR all_messages
  const [mainTab, setMainTab] = useState<'console' | 'delegated' | 'credentials' | 'profil' | 'audit' | 'all_messages' | 'corbeille'>('console');

  // Trash/Corbeille search & filter states
  const [trashSearch, setTrashSearch] = useState('');
  const [trashTypeFilter, setTrashTypeFilter] = useState('ALL');
  const [trashSubTab, setTrashSubTab] = useState<'items' | 'journal'>('items');

  // Super Admin Password Management Form States
  const [newSuperAdminPass, setNewSuperAdminPass] = useState('');
  const [confirmSuperAdminPass, setConfirmSuperAdminPass] = useState('');
  const [passSuccessMessage, setPassSuccessMessage] = useState('');
  const [passErrorMessage, setPassErrorMessage] = useState('');

  // Search and filter states for global messages management
  const [globalMessageSearch, setGlobalMessageSearch] = useState('');
  const [globalMessageSchoolFilter, setGlobalMessageSchoolFilter] = useState('all');
  const [globalMessageRoleFilter, setGlobalMessageRoleFilter] = useState('all');
  const [messageViewMode, setMessageViewMode] = useState<'moderation' | 'conversations'>('conversations');

  // Master Student Search and Filter states
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [studentSchoolFilter, setStudentSchoolFilter] = useState('all');
  const [studentClassFilter, setStudentClassFilter] = useState('all');

  // Selected student for professional card generation
  const [selectedCardStudent, setSelectedCardStudent] = useState<Student | null>(null);

  // Selected student IDs for batch card printing (max 10)
  const [selectedBatchStudents, setSelectedBatchStudents] = useState<string[]>([]);
  const [showBatchCardModal, setShowBatchCardModal] = useState(false);

  // QR Code Scanner states
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [scannedStudentData, setScannedStudentData] = useState<Student | null>(null);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scannerInfo, setScannerInfo] = useState<string | null>(null);
  const [scannerSimulateId, setScannerSimulateId] = useState('');

  // Backups of wiped schools for restore capability
  const [schoolBackups, setSchoolBackups] = useState<SchoolBackup[]>(() => {
    try {
      const saved = localStorage.getItem('gema_school_backups');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  React.useEffect(() => {
    try {
      localStorage.setItem('gema_school_backups', JSON.stringify(schoolBackups));
    } catch (e) {
      console.error("Failed to save school backups:", e);
    }
  }, [schoolBackups]);

  // Play soft beep synthesiser sound on validation success
  const playScanSuccessSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      gain1.gain.setValueAtTime(0.08, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.15);
      
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880, ctx.currentTime); // A5
        gain2.gain.setValueAtTime(0.08, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.2);
      }, 100);
    } catch (e) {
      console.warn("Could not play scan sound:", e);
    }
  };

  // QR Code parse and validation
  const handleQrCodeDecoded = (text: string, scannerInstance?: any) => {
    playScanSuccessSound();
    
    if (scannerInstance && typeof scannerInstance.stop === 'function') {
      try {
        scannerInstance.stop().catch((e: any) => console.warn(e));
      } catch (e) {
        console.warn("Error stopping scanner:", e);
      }
    }
    
    // Parse the QR code format we generated
    const idMatch = text.match(/ID ELEVE:\s*([^\n\r]+)/i);
    const matriculeMatch = text.match(/MATRICULE:\s*([^\n\r]+)/i);
    
    const id = idMatch ? idMatch[1].trim() : null;
    const matricule = matriculeMatch ? matriculeMatch[1].trim() : null;
    
    const matched = students.find(s => 
      (id && s.id === id) || 
      (matricule && s.matricule.toLowerCase() === matricule.toLowerCase())
    );
    
    if (matched) {
      setScannedStudentData(matched);
      setScannerError(null);
    } else {
      setScannedStudentData(null);
      setScannerError(
        `Aucun élève correspondant trouvé.\n\nMatricule extrait: ${matricule || 'aucun'}\nID extrait: ${id || 'aucun'}\n\nTexte brut décodé:\n${text}`
      );
    }
  };

  // QR Code Scanner dynamic initializer effect
  React.useEffect(() => {
    if (!showQrScanner) return;
    
    let html5QrCode: any = null;
    let isMounted = true;
    
    const startScanner = async () => {
      // Small timeout to guarantee div is mounted
      await new Promise(resolve => setTimeout(resolve, 350));
      if (!isMounted) return;
      
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        const element = document.getElementById("gema-qr-reader");
        if (!element) return;
        
        html5QrCode = new Html5Qrcode("gema-qr-reader");
        
        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 15,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.75;
              return { width: size, height: size };
            },
            aspectRatio: 1.0
          },
          (decodedText) => {
            handleQrCodeDecoded(decodedText, html5QrCode);
          },
          () => {
            // scan fails silenty as it polls
          }
        );
        
        if (isMounted) {
          setScannerInfo("Caméra active. Visez le code QR au dos de la carte de l'élève.");
          setScannerError(null);
        }
      } catch (err: any) {
        console.warn("Erreur démarrage caméra:", err);
        if (isMounted) {
          setScannerError(
            "Impossible d'accéder à la caméra de votre appareil. Les permissions de la caméra peuvent être désactivées ou bloquées par la politique de sécurité de l'iframe. Utilisez le simulateur de scan ci-dessous !"
          );
        }
      }
    };
    
    startScanner();
    
    return () => {
      isMounted = false;
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().catch((e: any) => console.warn("Erreur d'arrêt du scanner:", e));
      }
    };
  }, [showQrScanner]);

  // Simulate scanning code QR
  const handleSimulateScan = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    
    const school = schools.find(sch => sch.id === student.schoolId);
    const schoolName = school ? school.name : "Établissement du Maniema";
    const schoolYearStr = student.schoolYear || "2025-2026";
    
    const simulatedText = `REGISTRE EDUCATIF DU MANIEMA (GEMA)
--------------------------------------
ID ELEVE: ${student.id}
MATRICULE: ${student.matricule}
NOM: ${student.lastName}
POST-NOM: ${student.postName || ''}
PRENOM: ${student.firstName}
GENRE: ${student.sex === 'M' ? 'Masculin' : 'Feminin'}
CLASSE: ${student.classLevel}
OPTION: ${student.option || 'Generale'}
ECOLE: ${schoolName}
ID ECOLE: ${student.schoolId}
ANNEE SCOLAIRE: ${schoolYearStr}
STATUT: CERTIFIE & VALIDE PAR LA PREFECTURE`;
    
    handleQrCodeDecoded(simulatedText);
  };

  // Operative delegation configuration (Super Admin triggers any workspace for any school!)
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(schools[0]?.id || '');
  const [selectedOperativeRole, setSelectedOperativeRole] = useState<string>('ADMIN_PRINCIPAL');

  // School selected for credentials modal
  const [selectedCredsSchool, setSelectedCredsSchool] = useState<School | null>(null);

  // Search filter query
  const [searchTerm, setSearchTerm] = useState('');

  // Audit logs filtering and display states
  const [auditSearch, setAuditSearch] = useState('');
  const [auditTypeFilter, setAuditTypeFilter] = useState<'all' | 'login_failed' | 'login_success' | 'db_mods'>('all');

  // School creation states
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
      changedBy: 'Super Administrateur',
      userRole: 'SUPER_ADMIN',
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
    setShowAddSchool(false);
  };

  // Form state to create a new Inspecteur Provincial
  const [showAddInspector, setShowAddInspector] = useState(false);
  const [newInsFullName, setNewInsFullName] = useState('');
  const [newInsEmail, setNewInsEmail] = useState('');
  const [newInsPhone, setNewInsPhone] = useState('');
  const [newInsJurisdiction, setNewInsJurisdiction] = useState('Kasuku');
  const [newInsMatricule, setNewInsMatricule] = useState('');
  const [newInsPassword, setNewInsPassword] = useState('');
  const [newInsAccreditation, setNewInsAccreditation] = useState('Privilèges Totaux');

  const activeSchool = schools.find(s => s.id === selectedSchoolId) || schools[0];

  const handleAutoGenerateCredentials = () => {
    const code = Math.floor(Math.random() * 900 + 100);
    setNewInsMatricule(`INS-MANIEMA-${code}`);
    setNewInsPassword('isp' + Math.floor(Math.random() * 9000 + 1000));
  };

  const handleAddInspectorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInsFullName || !newInsEmail) return;

    const matricule = newInsMatricule || `INS-MAN-${Math.floor(Math.random() * 899 + 100)}`;
    const password = newInsPassword || `pass` + Math.floor(Math.random() * 9000 + 1000);

    const newInspector: Inspector = {
      id: 'ins-' + Date.now(),
      fullName: newInsFullName,
      email: newInsEmail,
      phone: newInsPhone || '+243 813 000 000',
      jurisdiction: newInsJurisdiction,
      matricule,
      password,
      accreditation: newInsAccreditation
    };

    onUpdateInspectors([newInspector, ...inspectors]);

    // reset form
    setNewInsFullName('');
    setNewInsEmail('');
    setNewInsPhone('');
    setNewInsMatricule('');
    setNewInsPassword('');
    setNewInsAccreditation('Privilèges Totaux');
    setShowAddInspector(false);

    alert(`Félicitations! L'Inspecteur Provincial ${newInsFullName} a été créé avec succès avec le matricule ${matricule} et se voit accorder toutes les fonctionnalités (${newInsAccreditation}).`);
  };

  const handleDeleteInspector = (id: string, name: string) => {
    const insObj = inspectors.find(ins => ins.id === id);

    const performDelete = () => {
      onUpdateInspectors(inspectors.filter(ins => ins.id !== id));
      if (onLogDeletion) {
        onLogDeletion(id, 'PERSONNEL', name, 'Inspecteur Provincial', undefined, 'SUPER_ADMIN', insObj);
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Révocation d'Inspecteur",
        `Êtes-vous sûr de vouloir révoquer définitivement les accès de l'Inspecteur Provincial : ${name} ? Cette action l'enverra à la Corbeille.`,
        name,
        "INSPECTEUR",
        performDelete
      );
    } else if (confirm(`Êtes-vous sûr de vouloir révoquer les accès de l'Inspecteur Provincial : ${name} ?`)) {
      performDelete();
    }
  };

  const [wipeSchoolId, setWipeSchoolId] = useState<string>('');

  const handleWipeSchoolDataOnly = (targetSchoolId: string) => {
    if (!targetSchoolId) {
      alert("Veuillez sélectionner un établissement dont vous souhaitez purger les données.");
      return;
    }
    const schoolToWipe = schools.find(s => s.id === targetSchoolId);
    if (!schoolToWipe) return;

    const firstConfirm = confirm(`⚠️ ATTENTION SUPRÊME : Vous êtes sur le point de VIDER COMPLETEMENT les données enregistrées de l'école : [ ${schoolToWipe.name} ].\n\nCela effacera de la base de données :\n- Tous les élèves et parents (${students.filter(s => s.schoolId === targetSchoolId).length})\n- Tous les enseignants (${teachers.filter(t => t.schoolId === targetSchoolId).length})\n- Tout le personnel (${personnel.filter(p => p.schoolId === targetSchoolId).length})\n- Tous les cours de l'école\n- Toutes les notes obtenues par les élèves\n- Toutes les transactions financières (reçus, dépenses)\n- Toutes les inscriptions en ligne, sanctions disciplinaires, configurations de frais.\n\nL'établissement restera enregistré sur la plateforme, mais toutes ses données internes seront réinitialisées. Un backup de sécurité sera généré automatiquement.\n\nVoulez-vous continuer ?`);
    if (!firstConfirm) return;

    const secondConfirm = confirm(`🚨 CONFIRMATION DE SÉCURITÉ : Confirmez-vous la purge totale des données de l'école "${schoolToWipe.name}" ? (L'établissement lui-même ne sera PAS supprimé)`);
    if (!secondConfirm) return;

    const schoolStudents = students.filter(s => s.schoolId === targetSchoolId);
    const schoolTeachers = teachers.filter(t => t.schoolId === targetSchoolId);
    const schoolPersonnel = personnel.filter(p => p.schoolId === targetSchoolId);
    const schoolCourses = courses.filter(c => c.schoolId === targetSchoolId);
    const schoolTransactions = transactions.filter(t => t.schoolId === targetSchoolId);
    const schoolRegistrations = registrations.filter(r => r.schoolId === targetSchoolId);
    const schoolDisciplineRecords = disciplineRecords.filter(d => d.schoolId === targetSchoolId);
    const schoolFeeConfigs = feeConfigs.filter(f => f.schoolId === targetSchoolId);
    const schoolStudentIds = new Set(schoolStudents.map(s => s.id));
    const schoolGrades = grades.filter(g => schoolStudentIds.has(g.studentId));
    const schoolObjectives = objectives ? objectives.filter(o => o.schoolId === targetSchoolId) : [];

    const backup: SchoolBackup = {
      id: targetSchoolId + '-' + Date.now(),
      timestamp: new Date().toLocaleString(),
      school: schoolToWipe,
      students: schoolStudents,
      teachers: schoolTeachers,
      personnel: schoolPersonnel,
      courses: schoolCourses,
      transactions: schoolTransactions,
      registrations: schoolRegistrations,
      disciplineRecords: schoolDisciplineRecords,
      feeConfigs: schoolFeeConfigs,
      grades: schoolGrades,
      objectives: schoolObjectives,
      isDataWipeOnly: true
    };

    setSchoolBackups(prev => [backup, ...prev]);

    // Update current states keeping others intact
    onUpdateStudents(students.filter(s => s.schoolId !== targetSchoolId));
    onUpdateTeachers(teachers.filter(t => t.schoolId !== targetSchoolId));
    onUpdatePersonnel(personnel.filter(p => p.schoolId !== targetSchoolId));
    onUpdateCourses(courses.filter(c => c.schoolId !== targetSchoolId));
    onUpdateTransactions(transactions.filter(t => t.schoolId !== targetSchoolId));
    onUpdateRegistrations(registrations.filter(r => r.schoolId !== targetSchoolId));
    onUpdateDisciplineRecords(disciplineRecords.filter(d => d.schoolId !== targetSchoolId));
    onUpdateFeeConfigs(feeConfigs.filter(f => f.schoolId !== targetSchoolId));
    onUpdateGrades(grades.filter(g => !schoolStudentIds.has(g.studentId)));

    if (onUpdateObjectives && objectives) {
      onUpdateObjectives(objectives.filter(o => o.schoolId !== targetSchoolId));
    }

    setWipeSchoolId('');

    onAddModificationLog({
      id: 'log-' + Date.now(),
      targetId: targetSchoolId,
      targetType: 'PERSONNEL',
      targetName: schoolToWipe.name,
      changedBy: 'Super Administrateur Provincial',
      userRole: 'SUPER_ADMIN',
      changedField: 'Purge des Données d\'Établissement (sans suppression)',
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleString(),
      oldValue: 'Données Actives',
      newValue: 'Données Vides (Backup sauvegardé)'
    });

    alert(`✓ Toutes les informations académiques et financières de "${schoolToWipe.name}" ont été purgées avec succès. L'établissement reste enregistré sur le site.`);
  };

  const handleWipeSchoolTrialDataOnly = (targetSchoolId: string) => {
    if (!targetSchoolId) {
      alert("Veuillez sélectionner un établissement dont vous souhaitez purger les données d'essai.");
      return;
    }
    const schoolToWipe = schools.find(s => s.id === targetSchoolId);
    if (!schoolToWipe) return;

    // A helper to detect sequential demo/trial IDs (sequential or less than 1,000,000)
    const isDemoId = (id: string) => {
      if (!id) return false;
      const match = id.match(/^(std|tch|pers|crs|grd|tx|reg|disc|scl)-(\d+)$/);
      if (match) {
        const num = parseInt(match[2], 10);
        return num < 1000000;
      }
      return false;
    };

    const schoolStudents = students.filter(s => s.schoolId === targetSchoolId);
    const trialStudents = schoolStudents.filter(s => isDemoId(s.id));
    
    const schoolTeachers = teachers.filter(t => t.schoolId === targetSchoolId);
    const trialTeachers = schoolTeachers.filter(t => isDemoId(t.id));

    const schoolPersonnel = personnel.filter(p => p.schoolId === targetSchoolId);
    const trialPersonnel = schoolPersonnel.filter(p => isDemoId(p.id));

    const schoolCourses = courses.filter(c => c.schoolId === targetSchoolId);
    const trialCourses = schoolCourses.filter(c => isDemoId(c.id));

    const schoolTransactions = transactions.filter(t => t.schoolId === targetSchoolId);
    const trialTransactions = schoolTransactions.filter(t => isDemoId(t.id));

    const schoolRegistrations = registrations.filter(r => r.schoolId === targetSchoolId);
    const trialRegistrations = schoolRegistrations.filter(r => isDemoId(r.id));

    const schoolDisciplineRecords = disciplineRecords.filter(d => d.schoolId === targetSchoolId);
    const trialDisciplineRecords = schoolDisciplineRecords.filter(d => isDemoId(d.id));

    const schoolFeeConfigs = feeConfigs.filter(f => f.schoolId === targetSchoolId);
    const trialFeeConfigs = schoolFeeConfigs.filter(f => isDemoId(f.id));

    const trialStudentIds = new Set(trialStudents.map(s => s.id));
    const trialGrades = grades.filter(g => trialStudentIds.has(g.studentId));

    if (
      trialStudents.length === 0 &&
      trialTeachers.length === 0 &&
      trialPersonnel.length === 0 &&
      trialCourses.length === 0 &&
      trialTransactions.length === 0 &&
      trialRegistrations.length === 0 &&
      trialDisciplineRecords.length === 0 &&
      trialFeeConfigs.length === 0
    ) {
      alert(`ℹ️ Aucune donnée d'essai (démo préinstallée) n'a été détectée pour l'établissement "${schoolToWipe.name}".\nToutes les données présentes ont été saisies par les utilisateurs ou l'administration locale.`);
      return;
    }

    const firstConfirm = confirm(`⚠️ ATTENTION : Vous êtes sur le point de supprimer uniquement les informations d'essai (démo initiales) de l'école : [ ${schoolToWipe.name} ].\n\nCela retirera du système :\n- ${trialStudents.length} élèves d'essai\n- ${trialTeachers.length} enseignants d'essai\n- ${trialPersonnel.length} agents d'essai\n- ${trialCourses.length} cours d'essai\n- ${trialGrades.length} notes d'essai\n- ${trialTransactions.length} transactions d'essai\n- ${trialRegistrations.length} inscriptions d'essai\n- ${trialDisciplineRecords.length} sanctions d'essai\n\nToutes les informations réelles saisies manuellement par l'administration ou les utilisateurs seront STRICTEMENT conservées.`);
    if (!firstConfirm) return;

    // Create backup
    const backup: SchoolBackup = {
      id: 'trial-wipe-' + targetSchoolId + '-' + Date.now(),
      timestamp: new Date().toLocaleString(),
      school: schoolToWipe,
      students: trialStudents,
      teachers: trialTeachers,
      personnel: trialPersonnel,
      courses: trialCourses,
      transactions: trialTransactions,
      registrations: trialRegistrations,
      disciplineRecords: trialDisciplineRecords,
      feeConfigs: trialFeeConfigs,
      grades: trialGrades,
      objectives: [],
      isDataWipeOnly: true
    };

    setSchoolBackups(prev => [backup, ...prev]);

    // Update state to filter out trial data
    onUpdateStudents(students.filter(s => !(s.schoolId === targetSchoolId && isDemoId(s.id))));
    onUpdateTeachers(teachers.filter(t => !(t.schoolId === targetSchoolId && isDemoId(t.id))));
    onUpdatePersonnel(personnel.filter(p => !(p.schoolId === targetSchoolId && isDemoId(p.id))));
    onUpdateCourses(courses.filter(c => !(c.schoolId === targetSchoolId && isDemoId(c.id))));
    onUpdateTransactions(transactions.filter(t => !(t.schoolId === targetSchoolId && isDemoId(t.id))));
    onUpdateRegistrations(registrations.filter(r => !(r.schoolId === targetSchoolId && isDemoId(r.id))));
    onUpdateDisciplineRecords(disciplineRecords.filter(d => !(d.schoolId === targetSchoolId && isDemoId(d.id))));
    onUpdateFeeConfigs(feeConfigs.filter(f => !(f.schoolId === targetSchoolId && isDemoId(f.id))));
    onUpdateGrades(grades.filter(g => !trialStudentIds.has(g.studentId)));

    setWipeSchoolId('');

    onAddModificationLog({
      id: 'log-' + Date.now(),
      targetId: targetSchoolId,
      targetType: 'PERSONNEL',
      targetName: schoolToWipe.name,
      changedBy: 'Super Administrateur Provincial',
      userRole: 'SUPER_ADMIN',
      changedField: 'Purge sélective des Données d\'Essai / Démo',
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleString(),
      oldValue: 'Contient des données de démonstration',
      newValue: 'Uniquement données réelles (Backup des essais créé)'
    });

    alert(`✓ Les données d'essai de l'établissement "${schoolToWipe.name}" ont été supprimées avec succès ! Les données saisies restent intactes.`);
  };

  const handleWipeSchoolAndData = (targetSchoolId: string) => {
    if (!targetSchoolId) {
      alert("Veuillez sélectionner un établissement à supprimer définitivement.");
      return;
    }
    const schoolToWipe = schools.find(s => s.id === targetSchoolId);
    if (!schoolToWipe) return;

    const firstConfirm = confirm(`⚠️ ATTENTION SUPRÊME : Vous êtes sur le point de SUPPRIMER ENTIÈREMENT l'école : [ ${schoolToWipe.name} ] ainsi que TOUTES ses informations.\n\nCela effacera définitivement :\n- L'établissement lui-même du registre provincial\n- Tous les élèves et parents (${students.filter(s => s.schoolId === targetSchoolId).length})\n- Tous les enseignants (${teachers.filter(t => t.schoolId === targetSchoolId).length})\n- Tout le personnel (${personnel.filter(p => p.schoolId === targetSchoolId).length})\n- Tous les cours, notes, transactions comptables, sanctions, frais, etc.\n\nCette action est réversible uniquement grâce au système de Backups provinciaux.`);
    if (!firstConfirm) return;

    const secondConfirm = confirm(`🚨 CONFIRMATION FINALE RE-DEMANDÉE : Êtes-vous absolument sûr de vouloir détruire l'établissement "${schoolToWipe.name}" et de le rayer de la carte provinciale ?`);
    if (!secondConfirm) return;

    // Create backup first
    const schoolStudents = students.filter(s => s.schoolId === targetSchoolId);
    const schoolTeachers = teachers.filter(t => t.schoolId === targetSchoolId);
    const schoolPersonnel = personnel.filter(p => p.schoolId === targetSchoolId);
    const schoolCourses = courses.filter(c => c.schoolId === targetSchoolId);
    const schoolTransactions = transactions.filter(t => t.schoolId === targetSchoolId);
    const schoolRegistrations = registrations.filter(r => r.schoolId === targetSchoolId);
    const schoolDisciplineRecords = disciplineRecords.filter(d => d.schoolId === targetSchoolId);
    const schoolFeeConfigs = feeConfigs.filter(f => f.schoolId === targetSchoolId);
    const schoolStudentIds = new Set(schoolStudents.map(s => s.id));
    const schoolGrades = grades.filter(g => schoolStudentIds.has(g.studentId));
    const schoolObjectives = objectives ? objectives.filter(o => o.schoolId === targetSchoolId) : [];

    const backup: SchoolBackup = {
      id: targetSchoolId + '-' + Date.now(),
      timestamp: new Date().toLocaleString(),
      school: schoolToWipe,
      students: schoolStudents,
      teachers: schoolTeachers,
      personnel: schoolPersonnel,
      courses: schoolCourses,
      transactions: schoolTransactions,
      registrations: schoolRegistrations,
      disciplineRecords: schoolDisciplineRecords,
      feeConfigs: schoolFeeConfigs,
      grades: schoolGrades,
      objectives: schoolObjectives,
      isDataWipeOnly: false
    };

    setSchoolBackups(prev => [backup, ...prev]);

    // Filter and update everything
    onUpdateStudents(students.filter(s => s.schoolId !== targetSchoolId));
    onUpdateTeachers(teachers.filter(t => t.schoolId !== targetSchoolId));
    onUpdatePersonnel(personnel.filter(p => p.schoolId !== targetSchoolId));
    onUpdateCourses(courses.filter(c => c.schoolId !== targetSchoolId));
    onUpdateTransactions(transactions.filter(t => t.schoolId !== targetSchoolId));
    onUpdateRegistrations(registrations.filter(r => r.schoolId !== targetSchoolId));
    onUpdateDisciplineRecords(disciplineRecords.filter(d => d.schoolId !== targetSchoolId));
    onUpdateFeeConfigs(feeConfigs.filter(f => f.schoolId !== targetSchoolId));
    onUpdateGrades(grades.filter(g => !schoolStudentIds.has(g.studentId)));

    if (onUpdateObjectives && objectives) {
      onUpdateObjectives(objectives.filter(o => o.schoolId !== targetSchoolId));
    }

    // Finally delete the school itself
    onUpdateSchools(schools.filter(s => s.id !== targetSchoolId));

    if (onLogDeletion) {
      onLogDeletion(targetSchoolId, 'SCHOOL', schoolToWipe.name, `Sigle: ${schoolToWipe.abbreviation}, Commune: ${schoolToWipe.commune || 'Kindu'}`);
    }

    // Reset selectedSchoolId to another school if it was the wiped one
    if (selectedSchoolId === targetSchoolId) {
      const remainingSchools = schools.filter(s => s.id !== targetSchoolId);
      setSelectedSchoolId(remainingSchools[0]?.id || '');
    }
    setWipeSchoolId('');

    // Add modification log
    onAddModificationLog({
      id: 'log-' + Date.now(),
      targetId: targetSchoolId,
      targetType: 'PERSONNEL',
      targetName: schoolToWipe.name,
      changedBy: 'Super Administrateur Provincial',
      userRole: 'SUPER_ADMIN',
      changedField: 'Purge Complète de la Base de Données & Suppression d\'Établissement',
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleString(),
      oldValue: schoolToWipe.name,
      newValue: 'Purge & Suppression accomplie (Backup provincial créé)'
    });

    alert(`✓ L'école "${schoolToWipe.name}" ainsi que toutes ses données rattachées ont été supprimées. Vous pouvez la restaurer ("Rétablir") depuis la section des Backups.`);
  };

  const handleRestoreSchool = (backupId: string) => {
    const backup = schoolBackups.find(b => b.id === backupId);
    if (!backup) return;

    const performRestore = () => {
      // Add school back to lists if missing
      const schoolExists = schools.some(s => s.id === backup.school.id);
      if (!schoolExists) {
        onUpdateSchools([...schools, backup.school]);
      }

      // Restore other collections carefully avoiding duplicates
      onUpdateStudents([...students.filter(s => s.schoolId !== backup.school.id), ...backup.students]);
      onUpdateTeachers([...teachers.filter(t => t.schoolId !== backup.school.id), ...backup.teachers]);
      onUpdatePersonnel([...personnel.filter(p => p.schoolId !== backup.school.id), ...backup.personnel]);
      onUpdateCourses([...courses.filter(c => c.schoolId !== backup.school.id), ...backup.courses]);
      onUpdateTransactions([...transactions.filter(t => t.schoolId !== backup.school.id), ...backup.transactions]);
      onUpdateRegistrations([...registrations.filter(r => r.schoolId !== backup.school.id), ...backup.registrations]);
      onUpdateDisciplineRecords([...disciplineRecords.filter(d => d.schoolId !== backup.school.id), ...backup.disciplineRecords]);
      onUpdateFeeConfigs([...feeConfigs.filter(f => f.schoolId !== backup.school.id), ...backup.feeConfigs]);
      
      const backupStudentIds = new Set(backup.students.map(s => s.id));
      onUpdateGrades([...grades.filter(g => !backupStudentIds.has(g.studentId)), ...backup.grades]);

      if (onUpdateObjectives && objectives && backup.objectives) {
        onUpdateObjectives([...objectives.filter(o => o.schoolId !== backup.school.id), ...backup.objectives]);
      }

      // Remove backup from list
      setSchoolBackups(prev => prev.filter(b => b.id !== backupId));

      // Log action
      onAddModificationLog({
        id: 'log-' + Date.now(),
        targetId: backup.school.id,
        targetType: 'PERSONNEL',
        targetName: backup.school.name,
        changedBy: 'Super Administrateur Provincial',
        userRole: 'SUPER_ADMIN',
        changedField: backup.isDataWipeOnly ? 'Restauration des Données de l\'Établissement' : 'Rétablissement Complet de l\'Établissement',
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toLocaleString(),
        oldValue: backup.isDataWipeOnly ? 'Données Purgées' : 'Établissement Supprimé',
        newValue: 'Données Restaurées avec succès'
      });

      alert(`✓ Les données de l'établissement "${backup.school.name}" ont été restaurées avec succès dans le réseau provincial de Maniema !`);
    };

    if (requestConfirm) {
      requestConfirm(
        "Restauration d'Établissement",
        `Voulez-vous restaurer / rétablir l'établissement "${backup.school.name}" ainsi que toutes ses données (${backup.students.length} élèves, ${backup.teachers.length} enseignants, ${backup.personnel.length} agents) ?`,
        backup.school.name,
        "BACKUP RESTORE",
        performRestore
      );
    } else if (confirm(`Voulez-vous restaurer / rétablir l'établissement "${backup.school.name}" ainsi que toutes ses données (${backup.students.length} élèves, ${backup.teachers.length} enseignants, ${backup.personnel.length} agents) ?`)) {
      performRestore();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Super Admin Top Control Banner */}
      <div className="bg-gradient-to-r from-red-950 via-gray-900 to-slate-900 text-white rounded-3xl p-6 shadow-md border-b-4 border-red-650">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono shadow-xs animate-pulse">
                SUPER GLOBAL ROOT CONTROL
              </span>
              <Sparkles className="w-4.5 h-4.5 text-amber-400" />
            </div>
            <h2 className="text-xl font-bold font-sans tracking-tight">Console de Supervision GEMA Services</h2>
            <p className="text-xs text-gray-300">
              Gouvernez d'un seul point la province éducationnelle du Maniema. Vous disposez de l'ensemble des délégations administratives.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setMainTab('console')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                mainTab === 'console' 
                  ? 'bg-red-600 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Sliders className="w-4 h-4" />
              Console Centrale GEMA
            </button>
            <button
              onClick={() => setMainTab('delegated')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                mainTab === 'delegated' 
                  ? 'bg-indigo-650 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Building className="w-4 h-4" />
              Espaces de Travail GEMA
            </button>
             <button
              onClick={() => setMainTab('credentials')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                mainTab === 'credentials' 
                  ? 'bg-amber-500 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Key className="w-4 h-4" />
              Identifiants CS Mapon
            </button>
            <button
              id="btn-super-audit"
              onClick={() => setMainTab('audit')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                mainTab === 'audit' 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Activity className="w-4 h-4 text-white animate-pulse" />
              Logs d'Audit & Sécurité
            </button>
            <button
              id="btn-super-profil"
              onClick={() => setMainTab('profil')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                mainTab === 'profil' 
                  ? 'bg-amber-650 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Users className="w-4 h-4 text-white" />
              Modifier mon Profil
            </button>
            <button
              id="btn-super-messages"
              onClick={() => setMainTab('all_messages')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                mainTab === 'all_messages' 
                  ? 'bg-sky-650 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Mail className="w-4 h-4 text-white" />
              Messagerie Globale du Site
            </button>
            <button
              id="btn-super-corbeille"
              onClick={() => setMainTab('corbeille')}
              className={`px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer transition flex items-center gap-1.5 relative ${
                mainTab === 'corbeille' 
                  ? 'bg-red-650 text-white shadow-xs' 
                  : 'bg-white/10 text-gray-200 hover:bg-white/15'
              }`}
            >
              <Trash2 className="w-4 h-4 text-white animate-bounce" />
              Corbeille Provinciale
              {trash.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-slate-900 animate-pulse">
                  {trash.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {mainTab === 'console' ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Quick general KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Établissements Actifs</span>
                  <strong className="text-xl font-bold text-gray-900 block mt-1">{schools.length} Écoles</strong>
                  <span className="text-[9.5px] text-emerald-650 font-bold mt-1 inline-block">100% de souveraineté</span>
                </div>
                <div className="bg-red-50 p-2.5 rounded-xl">
                  <Building className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => {
                    setShowAddSchool(true);
                    setTimeout(() => {
                      document.getElementById('form-school-name')?.scrollIntoView({ behavior: 'smooth' });
                    }, 150);
                  }}
                  className="text-[10px] text-indigo-600 hover:text-indigo-850 font-black cursor-pointer bg-indigo-50/70 hover:bg-indigo-100 border border-indigo-100/50 px-2 py-0.5 rounded-lg transition"
                >
                  + CRÉER UN ÉTABLISSEMENT
                </button>
              </div>
            </div>

            <div className="bg-white border rounded-2xl p-4 shadow-3xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Inspecteurs Créés</span>
                  <strong className="text-xl font-bold text-gray-900 block mt-1">{inspectors.length + 1} Provinciaux</strong>
                  <span className="text-[9.5px] text-emerald-650 font-bold mt-1 inline-block">Secteurs Kasongo, Kailo...</span>
                </div>
                <div className="bg-blue-50 p-2.5 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white border rounded-2xl p-4 shadow-3xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Effectif Global Élèves</span>
                  <strong className="text-xl font-bold text-gray-900 block mt-1">{students.length} Élèves</strong>
                  <span className="text-[9.5px] text-indigo-650 font-bold mt-1 inline-block">Inscriptions certifiées</span>
                </div>
                <div className="bg-indigo-50 p-2.5 rounded-xl">
                  <Users className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
            </div>

            <div className="bg-white border rounded-2xl p-4 shadow-3xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Masse Trésorerie GEMA</span>
                  <strong className="text-xl font-bold text-emerald-650 block mt-1">
                    {transactions
                      .filter(t => t.type === 'RECETTE')
                      .reduce((sum, t) => sum + t.amount, 0)
                      .toLocaleString()}{' '}
                    USD
                  </strong>
                  <span className="text-[9.5px] text-zinc-500 font-medium">Cumul global des frais scolaires</span>
                </div>
                <div className="bg-emerald-50 p-2.5 rounded-xl">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Active Schools list section with credentials and delete actions */}
          <div className="bg-white border rounded-3xl p-6 shadow-3xs space-y-4" id="active-schools-panel">
            <div className="border-b pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-950 text-sm flex items-center gap-1.5">
                  <Building className="w-5 h-5 text-indigo-600" />
                  Établissements Scolaires Actifs du Réseau Maniema
                </h3>
                <p className="text-[11px] text-gray-500">
                  Liste complète des écoles enregistrées. Consultez les identifiants de connexion ou gérez leur état provincial.
                </p>
              </div>

              <button
                id="btn-super-trigger-add-school"
                type="button"
                onClick={() => setShowAddSchool(!showAddSchool)}
                className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer shadow-sm transition active:scale-97 self-start sm:self-center"
              >
                <Plus className="w-4 h-4" />
                <span>Nvel. Établissement</span>
              </button>
            </div>

            {/* Elegant add school drawer/form */}
            {showAddSchool && (
              <form onSubmit={handleAddSchoolSubmit} className="bg-gradient-to-br from-white to-slate-50/50 border border-indigo-100 p-6 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-5 shadow-xs animate-in slide-in-from-top-3 duration-200 text-xs text-slate-900">
                <div className="md:col-span-2 border-b border-gray-150 pb-2.5 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">Créer une école de Maniema</h4>
                      <p className="text-[10px] text-gray-400 font-mono">Génère automatiquement le compte du Préfet</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Nom de l'établissement *</label>
                  <input
                    id="form-school-name"
                    type="text" required placeholder="Ex: Collège des Anges de Kindu"
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition"
                    value={newSchoolName} onChange={(e) => setNewSchoolName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Sigle abrégé *</label>
                  <input
                    id="form-school-abbr"
                    type="text" required placeholder="Ex: CAK"
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-sans font-bold placeholder:font-normal"
                    value={newSchoolAbbr} onChange={(e) => setNewSchoolAbbr(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Gestion de l'établissement *</label>
                  <select
                    required
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-xs text-gray-800"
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
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-xs text-gray-800 font-semibold"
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
                    <div className="space-y-2.5 bg-indigo-50/20 border border-indigo-100 p-4 rounded-2xl animate-in fade-in duration-200">
                      <div className="flex flex-col gap-0.5">
                        <label className="text-[9.5px] font-bold text-indigo-900 uppercase font-mono tracking-wider block">Options / Sections organisées par l'école secondaire *</label>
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
                                  ? 'bg-indigo-100/50 border-indigo-300 text-indigo-800 font-extrabold shadow-sm' 
                                  : 'bg-white border-gray-200 text-gray-600 hover:bg-slate-50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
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
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-semibold"
                    value={newSchoolClassCount || ''}
                    onChange={(e) => setNewSchoolClassCount(e.target.value ? Number(e.target.value) : 12)}
                  />
                </div>

                <div className="space-y-1.5 font-sans">
                  <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Commune / Territoire *</label>
                  <select
                    required
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-xs text-gray-800 font-semibold"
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
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition"
                    value={newSchoolAddress} onChange={(e) => setNewSchoolAddress(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Photo de profil de l'école (Logo)</label>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-3 py-2.5 rounded-xl transition inline-flex items-center gap-1.5 shadow-xs shrink-0 select-none">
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
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-mono"
                    value={newSchoolPhone} onChange={(e) => setNewSchoolPhone(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-gray-405 uppercase font-mono tracking-wider block">Adresse Mail officielle de l'École</label>
                  <input
                    type="email" placeholder="contact@ecolegema.cd"
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-sans"
                    value={newSchoolEmail} onChange={(e) => setNewSchoolEmail(e.target.value)}
                  />
                </div>

                {/* SECTION ZONE: COMPREHENSIVE CHEF D'ETABLISSEMENT PROFILE INFO */}
                <div className="md:col-span-2 bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
                  <div className="border-b border-gray-200 pb-2 flex items-center gap-2">
                    <div className="p-1 bg-indigo-100 text-indigo-800 rounded-lg shrink-0">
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
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition"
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
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-gray-800"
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
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition"
                        value={newDirBirthPlace} onChange={(e) => setNewDirBirthPlace(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Date de naissance</label>
                      <input
                        type="date"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-mono text-gray-850"
                        value={newDirBirthDate} onChange={(e) => setNewDirBirthDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Niveau d'études *</label>
                      <select
                        required
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-gray-800"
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
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition"
                        value={newDirDomain} onChange={(e) => setNewDirDomain(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Université / Institution d'études</label>
                      <input
                        type="text" placeholder="Ex: Université de Kindu (UNIKI) (Optionnel)"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-semibold"
                        value={newDirUniversity} onChange={(e) => setNewDirUniversity(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Année d'obtention de diplôme</label>
                      <input
                        type="text" placeholder="Ex: 2012 (Optionnel)"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-semibold font-mono"
                        value={newDirDiplomaYear} onChange={(e) => setNewDirDiplomaYear(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">État Civil *</label>
                      <select
                        required
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-gray-800"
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
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-gray-850"
                        value={newDirChildren} onChange={(e) => setNewDirChildren(Number(e.target.value))}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Date d'engagement</label>
                      <input
                        type="date"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-mono text-gray-850"
                        value={newDirEngagementDate} onChange={(e) => setNewDirEngagementDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Ancienneté (en années)</label>
                      <input
                        type="number" min={0} placeholder="Ex: 5"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition text-gray-850"
                        value={newDirAnciennete} onChange={(e) => setNewDirAnciennete(Number(e.target.value))}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Adresse de résidence du chef</label>
                      <input
                        type="text" placeholder="Ex: Croisement des avenues Ndoki et Maniema, Kindu"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition"
                        value={newDirAddress} onChange={(e) => setNewDirAddress(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-650 uppercase font-mono tracking-wider block">Numéro de téléphone chef</label>
                      <input
                        type="text" placeholder="Ex: +243 813 001 002"
                        className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none transition font-mono"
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
                      className="bg-white border border-gray-200 text-xs font-bold text-gray-800 p-2 py-2.5 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-none transition shrink-0"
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
                    className="px-6 py-2 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 shadow-sm transition cursor-pointer"
                  >
                    Valider & Enregistrer l'École
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[9.5px]">
                    <th className="p-3">Nom Établissement</th>
                    <th className="p-3">Commune & Type</th>
                    <th className="p-3">Directeur Principal</th>
                    <th className="p-3">Effectifs Actifs</th>
                    <th className="p-3 text-right">Actions de Supervision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schools.map(sch => {
                    const schStudentsCount = students.filter(s => s.schoolId === sch.id).length;
                    const schTeachersCount = teachers.filter(t => t.schoolId === sch.id).length;
                    const schPersonnelCount = personnel.filter(p => p.schoolId === sch.id).length;

                    return (
                      <tr key={sch.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-3 font-semibold text-gray-900">
                          <div className="flex items-center gap-2.5">
                            <span className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                              <Building className="w-4 h-4" />
                            </span>
                            <div>
                              <p className="font-bold text-slate-800 text-xs">{sch.name}</p>
                              <p className="text-[9.5px] text-gray-400 font-mono uppercase font-black tracking-wider">{sch.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-slate-700">{sch.commune || 'N/A'}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{sch.category || 'Secondaire'} • {sch.gestion || 'Conventionnée'}</p>
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-slate-850">{sch.directorName}</p>
                          <p className="text-[10px] text-indigo-650 font-mono font-bold">{sch.directorMatricule || 'Non généré'}</p>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-750 text-[10px] font-black rounded-lg border border-blue-100">
                              {schStudentsCount} Éléves
                            </span>
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-750 text-[10px] font-black rounded-lg border border-emerald-100">
                              {schTeachersCount} Enseignants
                            </span>
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCredsSchool(sch)}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-800 font-bold text-[11px] rounded-lg transition flex items-center gap-1 cursor-pointer shadow-3xs uppercase tracking-wide"
                            >
                              <Key className="w-3.5 h-3.5" />
                              Identifiants
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setWipeSchoolId(sch.id);
                                const section = document.getElementById('danger-zone-purge');
                                if (section) section.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-800 font-bold text-[11px] rounded-lg transition flex items-center gap-1 cursor-pointer shadow-3xs uppercase tracking-wide"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Effacer les données
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form to create Inspections */}
          <div className="bg-white border rounded-3xl p-6 shadow-3xs space-y-4">
            <div className="flex justify-between items-center border-b pb-3.5">
              <div>
                <h3 className="font-bold text-gray-950 text-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-red-650" />
                  Membres de l'Inspection Provinciale du Maniema
                </h3>
                <p className="text-[11px] text-gray-500">
                  Créez et configurez d'autres Inspecteurs Provinciaux pour opérer et auditer en cascade.
                </p>
              </div>
              <button
                onClick={() => setShowAddInspector(!showAddInspector)}
                className="px-3.5 py-1.5 bg-red-650 text-white font-bold text-xs rounded-xl hover:bg-red-700 flex items-center gap-1.5 cursor-pointer shadow-xs transition"
              >
                <UserPlus className="w-4 h-4" />
                {showAddInspector ? "Fermer Formulaire" : "Nouvel Inspecteur Provincial"}
              </button>
            </div>

            {showAddInspector && (
              <form onSubmit={handleAddInspectorSubmit} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5 animate-in slide-in-from-top-4 duration-200">
                
                <div className="space-y-1">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block">Nom Complet *</label>
                  <input
                    type="text" required placeholder="Ex: Hon. Prof. Dieudonné Radjabu"
                    value={newInsFullName} onChange={(e) => setNewInsFullName(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-red-400 focus:outline-none transition font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block">Adresse Courriel *</label>
                  <input
                    type="email" required placeholder="Ex: inspectur.maniema@gema.cd"
                    value={newInsEmail} onChange={(e) => setNewInsEmail(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-red-400 focus:outline-none transition font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block">Téléphone Portable</label>
                  <input
                    type="text" placeholder="Ex: +243 813 543 903"
                    value={newInsPhone} onChange={(e) => setNewInsPhone(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-red-400 focus:outline-none transition"
                  />
                </div>

                <div className="space-y-1 font-sans">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block">Région de Juridiction (Commune/Territoire) *</label>
                  <select
                    value={newInsJurisdiction} onChange={(e) => setNewInsJurisdiction(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl text-gray-800 font-semibold"
                  >
                    {['Kasuku', 'Mikelenge', 'Alunguli', 'Pangi', 'Kasongo', 'Kailo', 'Kabambare', 'Kibombo', 'Punia', 'Lubutu'].map(comm => (
                      <option key={comm} value={comm}>{comm}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block flex justify-between">
                    <span>Matricule Professionnel</span>
                    <button type="button" onClick={handleAutoGenerateCredentials} className="text-red-650 hover:underline text-[9px] font-bold">Générer Auto</button>
                  </label>
                  <input
                    type="text" placeholder="INS-MANIEMA-XXX"
                    value={newInsMatricule} onChange={(e) => setNewInsMatricule(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs font-mono rounded-xl focus:ring-1 focus:ring-red-400 focus:outline-none transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block flex justify-between">
                    <span>Mot de passe d'accès</span>
                    <button type="button" onClick={handleAutoGenerateCredentials} className="text-red-650 hover:underline text-[9px] font-bold">Générer Auto</button>
                  </label>
                  <input
                    type="text" placeholder="Mot_de_passe_123"
                    value={newInsPassword} onChange={(e) => setNewInsPassword(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-red-400 focus:outline-none transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9.5px] font-bold text-slate-600 uppercase font-mono tracking-wider block">
                    Accréditations & Fonctionnalités *
                  </label>
                  <select
                    value={newInsAccreditation}
                    onChange={(e) => setNewInsAccreditation(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-xl text-gray-800 font-bold"
                  >
                    <option value="Privilèges Totaux">Privilèges Totaux (Toutes les fonctionnalités d'Inspection)</option>
                    <option value="Lecture et Rapports seulement">Lecture et Rapports seulement (Audit)</option>
                    <option value="Gestion des Écoles">Gestion des Écoles uniquement</option>
                  </select>
                </div>

                <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-2 pt-2 border-t mt-1">
                  <button
                    type="button" onClick={() => setShowAddInspector(false)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold font-mono hover:bg-gray-100 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-650 text-white font-bold text-xs rounded-xl hover:bg-red-750 flex items-center gap-1 font-mono cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    Créer l'Inspecteur & Assigner Accès
                  </button>
                </div>

              </form>
            )}

            {/* Inspectors List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Main default inspector */}
              <div className="border border-red-200 bg-red-50/20 rounded-2xl p-4 space-y-3.5 relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 w-16 h-16 bg-red-600/5 rounded-full pointer-events-none" />
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono text-[9px] font-black tracking-wider text-red-700 bg-red-100/60 px-2 py-0.5 rounded leading-none">
                      INSPECTEUR EN CHEF
                    </span>
                    <h4 className="font-black text-gray-900 text-sm mt-2">Inspecteur Provincial GEMA</h4>
                    <p className="text-[10px] text-gray-500 mt-1">Maniema • Bureau Central de Kindu</p>
                  </div>
                  <Lock className="w-5 h-5 text-red-600/30" />
                </div>
                <div className="border-t pt-2.5 space-y-1 text-[11px] text-gray-600 font-mono">
                  <div>Email: <strong className="text-gray-900">admin@gema.cd</strong></div>
                  <div>Matricule: <strong className="text-gray-900">ADMIN-PRINCIPAL</strong></div>
                  <div>Accréditations: <strong className="text-red-750">Privilèges Totaux</strong></div>
                </div>
              </div>

              {/* Created Inspectors list */}
              {inspectors.map(ins => (
                <div key={ins.id} className="border border-slate-200 hover:border-slate-350 bg-white shadow-2xs rounded-2xl p-4 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-[9px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded uppercase">
                        Secteur {ins.jurisdiction}
                      </span>
                      <button
                        onClick={() => handleDeleteInspector(ins.id, ins.fullName)}
                        className="text-red-500 hover:text-red-700 font-bold p-1 hover:bg-red-50 rounded cursor-pointer"
                        title="Régler / révoquer cet inspecteur"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{ins.fullName}</h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">{ins.phone} • IP {ins.jurisdiction}</p>
                    </div>
                  </div>

                  <div className="border-t pt-2.5 space-y-1 text-[11.5px] text-gray-600 font-mono leading-none">
                    <div>Email: <strong className="text-gray-900 font-bold">{ins.email}</strong></div>
                    <div>Matricule: <strong className="text-gray-900 font-bold">{ins.matricule}</strong></div>
                    <div>Accréditations: <strong className="text-red-700 font-bold">{ins.accreditation || 'Privilèges Totaux'}</strong></div>
                    <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-dashed">
                      <span className="text-[10px] text-gray-400">Clef d'accès:</span>
                      <span className="bg-slate-100 text-slate-800 px-1 py-0.5 rounded text-[10.5px] font-extrabold">{ins.password}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Danger Zone: Wipe School Database */}
          <div className="bg-red-50 border border-red-200 rounded-3xl p-6 shadow-3xs space-y-4" id="danger-zone-purge">
            <div className="flex items-start gap-3">
              <div className="bg-red-100 p-2.5 rounded-xl text-red-650 shrink-0">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-red-950 text-xs font-mono uppercase tracking-wider">
                  ⚠️ ZONE DE DANGER CRITIQUE : EFFACER LES DONNÉES / PURGE
                </h3>
                <p className="text-[11px] text-red-800 leading-normal">
                  Sélectionnez un établissement pour soit <strong>effacer l'intégralité de ses données internes</strong> (élèves, tuteurs, bulletins, finances) tout en conservant l'école dans le système, soit <strong>supprimer définitivement l'école et toutes ses données</strong>. Un backup provincial automatique est systématiquement créé.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-red-900 uppercase block mb-1">Sélectionner l'établissement cible :</label>
                <select
                  value={wipeSchoolId}
                  onChange={(e) => setWipeSchoolId(e.target.value)}
                  className="w-full bg-white border border-red-250 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-red-500 text-gray-850 font-semibold cursor-pointer"
                >
                  <option value="">-- Sélectionnez l'établissement ciblé --</option>
                  {schools.map(sch => (
                    <option key={sch.id} value={sch.id}>
                      {sch.name} ({sch.commune}) — {students.filter(s => s.schoolId === sch.id).length} élèves, {personnel.filter(p => p.schoolId === sch.id).length} agents
                    </option>
                  ))}
                </select>
              </div>

              {wipeSchoolId && (
                <div className="flex flex-col lg:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleWipeSchoolTrialDataOnly(wipeSchoolId)}
                    className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition duration-150 flex items-center justify-center gap-1.5 font-mono cursor-pointer shadow-xs uppercase tracking-wide"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    Supprimer les données d'essai (Démo)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWipeSchoolDataOnly(wipeSchoolId)}
                    className="flex-1 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition duration-150 flex items-center justify-center gap-1.5 font-mono cursor-pointer shadow-xs uppercase tracking-wide"
                  >
                    <Trash2 className="w-4 h-4" />
                    Purger TOUTES les données (Garder l'école)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWipeSchoolAndData(wipeSchoolId)}
                    className="flex-1 px-4 py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs rounded-xl transition duration-150 flex items-center justify-center gap-1.5 font-mono cursor-pointer shadow-xs uppercase tracking-wide"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Supprimer l'Établissement et ses données
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Backups & Restoration section */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-3xs space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-xs font-mono uppercase tracking-wider">
                  📂 BACKUPS & RÉTABLISSEMENT DES ÉTABLISSEMENTS PURGÉS
                </h3>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Chaque fois qu'une purge ou suppression a lieu, un snapshot complet est archivé ci-dessous. Vous pouvez restaurer ou injecter à nouveau l'intégralité des données en un seul clic.
                </p>
              </div>
            </div>

            {schoolBackups.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-gray-200 rounded-2xl bg-white text-gray-400 text-[11px] italic">
                Aucun backup disponible actuellement. Les snapshots des établissements purgés ou supprimés apparaîtront ici.
              </div>
            ) : (
              <div className="space-y-3.5">
                {schoolBackups.map(backup => (
                  <div key={backup.id} className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition hover:border-gray-300">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-gray-900 text-sm">{backup.school.name}</h4>
                        {backup.isDataWipeOnly ? (
                          <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-black rounded-lg border border-amber-150 uppercase tracking-wider">
                            Données Purgées
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[9px] font-black rounded-lg border border-rose-150 uppercase tracking-wider">
                            École Supprimée
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500">
                        Commune : <strong className="text-gray-700">{backup.school.commune || 'N/A'}</strong> • Archivé le : <strong className="text-gray-700">{backup.timestamp}</strong>
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-mono text-[9px] rounded font-semibold">
                          {backup.students.length} Élèves
                        </span>
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-mono text-[9px] rounded font-semibold">
                          {backup.teachers.length} Enseignants
                        </span>
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-mono text-[9px] rounded font-semibold">
                          {backup.personnel.length} Agents
                        </span>
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-mono text-[9px] rounded font-semibold">
                          {backup.transactions.length} Transactions
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreSchool(backup.id)}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-xs uppercase tracking-wider font-mono shrink-0 font-bold"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      {backup.isDataWipeOnly ? "Rétablir les Données" : "Rétablir l'Établissement & Données"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Master Employee Database Registry */}
          <div className="bg-white border rounded-3xl p-6 shadow-3xs space-y-4">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <Users className="w-5 h-5 text-gray-500" />
                Base de personnel & Enseignants unifiée de Maniema
              </h3>
              <p className="text-[11px] text-gray-500">
                Visualisez l'intégralité des Directeurs, Enseignants, Financiers et Secrétaires rattachés aux différents établissements.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher par nom d'enseignant ou personnel scolaire de Maniema..."
                  className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-4 py-1.5 text-xs font-semibold focus:outline-red-500"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b text-[10px] uppercase font-mono tracking-wider font-bold text-gray-500">
                  <tr>
                    <th className="p-3">Matricule / Nom</th>
                    <th className="p-3">Rôle Éducatif</th>
                    <th className="p-3">Établissement</th>
                    <th className="p-3">Ville/Commune</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3 text-right">Statut Gema</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {personnel.concat(teachers as any).filter(p => {
                    if (!searchTerm.trim()) return true;
                    return p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (p.matricule && p.matricule.toLowerCase().includes(searchTerm.toLowerCase()));
                  }).map(p => {
                    const sc = schools.find(s => s.id === p.schoolId);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{p.fullName}</div>
                          <div className="text-[10px] text-gray-400 font-mono">{p.matricule || 'N/A (Enseignant)'}</div>
                        </td>
                        <td className="p-3 font-semibold uppercase tracking-wide text-indigo-750 text-[10px]">
                          {p.role || 'ENSEIGNANT'}
                        </td>
                        <td className="p-3 text-slate-800 font-semibold">{sc ? sc.name : "Non Rattaché"}</td>
                        <td className="p-3 font-mono text-[10px] uppercase text-zinc-500">{sc ? sc.commune : "N/A"}</td>
                        <td className="p-3">
                          <div className="font-mono text-xs">{p.phone}</div>
                          <div className="text-[10px] text-gray-400">{p.email}</div>
                        </td>
                        <td className="p-3 text-right">
                          <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded text-[9px] font-bold">ACTIF / PRÉFECTURE OK</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>

          {/* Master Students database */}
          <div className="bg-white border rounded-3xl p-6 shadow-3xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                  <GraduationCap className="w-5 h-5 text-indigo-600" />
                  Registre global des élèves & parents du Maniema
                </h3>
                <p className="text-[11px] text-gray-500">
                  Portail complet d'élèves de toutes les écoles provinciales inscrites au projet GEMA.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 self-start sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedBatchStudents.length === 0) {
                      const available = students.slice(0, 10).map(s => s.id);
                      if (available.length === 0) {
                        alert("Aucun élève n'est inscrit dans le système pour générer une planche.");
                        return;
                      }
                      setSelectedBatchStudents(available);
                      setShowBatchCardModal(true);
                      return;
                    }
                    if (selectedBatchStudents.length > 10) {
                      alert("Vous ne pouvez sélectionner que 10 élèves au maximum pour imprimer une planche.");
                      return;
                    }
                    setShowBatchCardModal(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition duration-150 shadow-xs flex items-center gap-1.5 cursor-pointer h-9"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer Planche ({selectedBatchStudents.length || 'Sélection Auto'}/10)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (selectedBatchStudents.length === 0) {
                      const available = students.slice(0, 10).map(s => s.id);
                      if (available.length === 0) {
                        alert("Aucun élève n'est inscrit dans le système pour générer une planche.");
                        return;
                      }
                      setSelectedBatchStudents(available);
                      setShowBatchCardModal(true);
                      setTimeout(() => {
                        alert("💡 ASTUCE EXPORT PDF :\n\nPour télécharger ou exporter cette planche en PDF :\n1. Dans la boîte de dialogue d'impression, changez la Destination pour 'Enregistrer au format PDF'.\n2. Cochez l'option 'Graphiques d'arrière-plan' pour inclure les couleurs et styles des cartes GEMA.\n3. Cliquez sur Enregistrer.");
                      }, 500);
                      return;
                    }
                    if (selectedBatchStudents.length > 10) {
                      alert("Vous ne pouvez sélectionner que 10 élèves au maximum pour exporter une planche.");
                      return;
                    }
                    setShowBatchCardModal(true);
                    setTimeout(() => {
                      alert("💡 ASTUCE EXPORT PDF :\n\nPour télécharger ou exporter cette planche en PDF :\n1. Dans la boîte de dialogue d'impression, changez la Destination pour 'Enregistrer au format PDF'.\n2. Cochez l'option 'Graphiques d'arrière-plan' pour inclure les couleurs et styles des cartes GEMA.\n3. Cliquez sur Enregistrer.");
                    }, 500);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl transition duration-150 shadow-xs flex items-center gap-1.5 cursor-pointer h-9"
                >
                  <FileText className="w-4 h-4" />
                  <span>Exporter en PDF ({selectedBatchStudents.length || 'Sélection Auto'}/10)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowQrScanner(true);
                    setScannedStudentData(null);
                    setScannerError(null);
                    setScannerInfo("Veuillez patienter pendant l'initialisation...");
                    if (students.length > 0) {
                      setScannerSimulateId(students[0].id);
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition duration-150 shadow-xs flex items-center gap-1.5 cursor-pointer h-9"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Scanner Carte Élève</span>
                </button>
              </div>
            </div>

            {/* Master student search and filters row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-2xl border">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par matricule ou nom..."
                  className="w-full bg-white border border-gray-200 text-xs pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-400 h-9 font-medium"
                  value={studentSearchTerm}
                  onChange={(e) => setStudentSearchTerm(e.target.value)}
                />
              </div>

              <div>
                <select
                  className="w-full bg-white border border-gray-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-400 h-9 font-medium cursor-pointer"
                  value={studentSchoolFilter}
                  onChange={(e) => setStudentSchoolFilter(e.target.value)}
                >
                  <option value="all">🏢 Tous les Établissements</option>
                  {schools.map(sch => (
                    <option key={sch.id} value={sch.id}>{sch.name} ({sch.abbreviation})</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  className="w-full bg-white border border-gray-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-400 h-9 font-medium cursor-pointer"
                  value={studentClassFilter}
                  onChange={(e) => setStudentClassFilter(e.target.value)}
                >
                  <option value="all">📖 Toutes les Classes</option>
                  {Array.from(new Set(students.map(std => std.classLevel).filter(Boolean))).sort().map((cls, i) => (
                    <option key={i} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b text-[10px] uppercase font-mono tracking-wider font-bold text-gray-400">
                  <tr>
                    <th className="p-3 w-12 text-center">Sélec.</th>
                    <th className="p-3">Élève (Nom & Matricule)</th>
                    <th className="p-3">Niveau & Option</th>
                    <th className="p-3">Établissement</th>
                    <th className="p-3">Tuteur Légal (Parent)</th>
                    <th className="p-3 text-right">Statut Inscription</th>
                    <th className="p-3 text-center">Carte Scolaire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    const filtered = students.filter(s => {
                      const fullName = `${s.lastName} ${s.postName || ''} ${s.firstName}`.toLowerCase();
                      const matchesSearch = !studentSearchTerm.trim() || 
                        fullName.includes(studentSearchTerm.toLowerCase()) ||
                        s.matricule.toLowerCase().includes(studentSearchTerm.toLowerCase());
                      const matchesSchool = studentSchoolFilter === 'all' || s.schoolId === studentSchoolFilter;
                      const matchesClass = studentClassFilter === 'all' || s.classLevel === studentClassFilter;
                      return matchesSearch && matchesSchool && matchesClass;
                    });

                    if (filtered.length === 0) {
                      return (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-gray-400 font-medium">
                            Aucun élève trouvé correspondant à vos critères de recherche.
                          </td>
                        </tr>
                      );
                    }

                    return filtered.map(s => {
                      const sc = schools.find(sch => sch.id === s.schoolId);
                      const isChecked = selectedBatchStudents.includes(s.id);
                      return (
                        <tr key={s.id} className={`hover:bg-slate-50/50 transition ${isChecked ? 'bg-indigo-50/20' : ''}`}>
                          <td className="p-3 text-center">
                            <input 
                              type="checkbox" 
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  if (selectedBatchStudents.length >= 10) {
                                    alert("Vous ne pouvez sélectionner que 10 élèves au maximum pour une planche.");
                                    return;
                                  }
                                  setSelectedBatchStudents([...selectedBatchStudents, s.id]);
                                } else {
                                  setSelectedBatchStudents(selectedBatchStudents.filter(id => id !== s.id));
                                }
                              }}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                            />
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{s.lastName} {s.postName || ''} {s.firstName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">{s.matricule}</div>
                          </td>
                          <td className="p-3 font-semibold text-gray-700">
                            {s.classLevel}
                            {s.option ? (
                              <span className="block text-[10px] text-indigo-600 font-medium font-mono">Option: {s.option}</span>
                            ) : null}
                          </td>
                          <td className="p-3 text-slate-800 font-semibold">{sc ? sc.name : "N/A"}</td>
                          <td className="p-3">
                            <div className="font-bold">{s.parentName}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{s.parentPhone || 'Aucun contact'}</div>
                          </td>
                          <td className="p-3 text-right">
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-0.5 rounded-full text-[9px] font-mono leading-none font-bold">
                              VALIDÉ
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => setSelectedCardStudent(s)}
                              className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg shadow-2xs transition cursor-pointer"
                            >
                              <IdCard className="w-3.5 h-3.5" />
                              <span>Carte Élève</span>
                            </button>
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Operative delegate switcher panel */}
          <div className="bg-slate-100 p-5 rounded-3xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-gray-900 text-xs font-mono uppercase tracking-wider">
              ⚙️ DELEGATION ACTIONS : Choisissez votre établissement de Maniema & le rôle d'opération
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-sans">
              
              <div className="space-y-1">
                <label className="text-[9.5px] font-bold text-gray-600 uppercase font-mono tracking-wider">
                  Établissement à superviser :
                </label>
                <select
                  value={selectedSchoolId}
                  onChange={(e) => setSelectedSchoolId(e.target.value)}
                  className="w-full bg-white border border-gray-300 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 text-xs text-gray-800 font-semibold cursor-pointer"
                >
                  {schools.map(sch => (
                    <option key={sch.id} value={sch.id}>
                      {sch.name} • {sch.commune} ({sch.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9.5px] font-bold text-gray-600 uppercase font-mono tracking-wider">
                  Rôle de délégation active :
                </label>
                <select
                  value={selectedOperativeRole}
                  onChange={(e) => setSelectedOperativeRole(e.target.value)}
                  className="w-full bg-white border border-gray-300 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-blue-400 text-xs text-gray-800 font-bold cursor-pointer"
                >
                  <option value="ADMIN_PRINCIPAL">Inspecteur Provincial (Rapports & Établissements)</option>
                  <option value="PROMOTEUR">Promoteur (Anlaytics, Audit finances Lecture Seule)</option>
                  <option value="DIRECTEUR">Directeur / Préfet (Contrôle total de l'Établissement)</option>
                  <option value="DIRECTEUR_ETUDES">Directeur des Études (Cours & Horaires)</option>
                  <option value="SECRETAIRE">Secrétaire Scolaire (Inscriptions, Documents)</option>
                  <option value="FINANCIER">Comptable Financier (Saisie Frais & Encaissement)</option>
                  <option value="DISCIPLINAIRE">Directeur de Discipline (Punition & Sanction)</option>
                  <option value="ENSEIGNANT">Enseignant (Saisie des Points & Bulletins)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-4 justify-end md:col-span-2 lg:col-span-1">
                <span className="p-2 bg-blue-100 text-blue-800 rounded-xl">
                  <UserCheck className="w-5 h-5 animate-bounce" />
                </span>
                <p className="text-[10px] text-gray-500 font-medium leading-tight">
                  L'ensemble des formulaires de modification, de saisie, de validation d'élèves, de notes, et de comptabilité s'exécutent en temps réel sur la base principale du Maniema.
                </p>
              </div>

            </div>

            <div className="bg-amber-50 text-amber-900 border-l-4 border-amber-500 p-3.5 rounded-r-xl text-xs font-bold flex justify-between items-center whitespace-normal leading-tight">
              <span>
                💡 Vous opérez actuellement avec les droits d'administration d'ordre Supérieur. Vous usurpez l'identité {selectedOperativeRole} de l'école {activeSchool?.name || schools[0].name}.
              </span>
            </div>
          </div>

          {/* Rendering the exact sub-dashboard dynamically representing the chosen role */}
          <div className="border border-slate-200 p-4 bg-white/50 rounded-3xl backdrop-blur-3xl">
            {selectedOperativeRole === 'ADMIN_PRINCIPAL' ? (
              <DashboardAdmin
                schools={schools}
                students={students}
                teachers={teachers}
                courses={courses}
                grades={grades}
                resultsPublished={resultsPublished}
                onUpdateSchools={onUpdateSchools}
                onUpdateTeachers={onUpdateTeachers}
                onUpdateResultsPublished={onUpdateResultsPublished || (() => {})}
                personnel={personnel}
                onUpdatePersonnel={onUpdatePersonnel}
                transactions={transactions}
                onUpdateTransactions={onUpdateTransactions}
                registrations={registrations}
                onUpdateRegistrations={onUpdateRegistrations}
                loginLogs={loginLogs}
                onClearLoginLogs={() => {}}
                objectives={objectives}
                onUpdateObjectives={onUpdateObjectives}
                disciplineRecords={disciplineRecords}
              />
            ) : selectedOperativeRole === 'PROMOTEUR' ? (
              <DashboardPromoteur
                currentSchoolId={selectedSchoolId}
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
                feeConfigs={feeConfigs}
                currentPersonnelId={currentPersonnelId}
                onUpdateRegistrations={onUpdateRegistrations}
                onUpdateStudents={onUpdateStudents}
                onUpdateTeachers={onUpdateTeachers}
                onUpdateSchools={onUpdateSchools}
                onUpdatePersonnel={onUpdatePersonnel}
                onUpdateTransactions={onUpdateTransactions}
                onUpdateCourses={onUpdateCourses}
                onUpdateGrades={onUpdateGrades}
                onUpdateFeeConfigs={onUpdateFeeConfigs}
                onAddModificationLog={onAddModificationLog}
              />
            ) : selectedOperativeRole === 'DIRECTEUR' ? (
              <DashboardDirector
                currentSchoolId={selectedSchoolId}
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
            ) : selectedOperativeRole === 'DIRECTEUR_ETUDES' ? (
              <DashboardStudies
                currentSchoolId={selectedSchoolId}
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
            ) : selectedOperativeRole === 'FINANCIER' ? (
              <DashboardFinance
                currentSchoolId={selectedSchoolId}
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
                onAddModificationLog={onAddModificationLog}
              />
            ) : selectedOperativeRole === 'SECRETAIRE' ? (
              <DashboardSecretary
                currentSchoolId={selectedSchoolId}
                schools={schools}
                students={students}
                registrations={registrations}
                onUpdateStudents={onUpdateStudents}
                onUpdateRegistrations={onUpdateRegistrations}
                currentPersonnelId={currentPersonnelId}
                personnel={personnel}
                onUpdatePersonnel={onUpdatePersonnel}
                modificationLogs={modificationLogs}
                onAddModificationLog={onAddModificationLog}
              />
            ) : selectedOperativeRole === 'DISCIPLINAIRE' ? (
              <DashboardDiscipline
                currentSchoolId={selectedSchoolId}
                schools={schools}
                students={students}
                disciplineRecords={disciplineRecords}
                onUpdateDisciplineRecords={onUpdateDisciplineRecords}
                currentPersonnelId={currentPersonnelId}
                personnel={personnel}
                onUpdatePersonnel={onUpdatePersonnel}
                modificationLogs={modificationLogs}
                onAddModificationLog={onAddModificationLog}
              />
            ) : (
              <DashboardTeacher
                currentTeacherId={teachers.find(t => t.schoolId === selectedSchoolId)?.id || teachers[0]?.id || ''}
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
            )}
          </div>

        </div>
      )}

      {mainTab === 'credentials' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
            <div className="border-b pb-4">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase tracking-widest font-mono mb-2">
                🔒 Espace Super-Admin Sécurisé
              </span>
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-500" />
                Répertoire des Identifiants (Complexe Scolaire Mapon)
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                En tant que Super Administrateur GEMA, vous avez un accès exclusif à la liste de contrôle des identifiants et mots de passe pour chaque personnel de l'établissement du Complexe Scolaire Mapon (CMSM).
              </p>
            </div>

            {/* Super Admin Password Change Form */}
            <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-600 animate-bounce" />
                <h4 className="font-bold text-sm text-amber-950">Gestion du mot de passe Super-Administrateur</h4>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Modifier le mot de passe principal pour le compte de connexion <strong className="font-bold">superadmin@gema.cd</strong>. 
                Le mot de passe actuel stocké est : <strong className="font-bold bg-amber-100 px-1.5 py-0.5 rounded text-amber-950 font-mono text-xs">{superAdminPassword}</strong>.
              </p>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  setPassErrorMessage('');
                  setPassSuccessMessage('');
                  if (!newSuperAdminPass) {
                    setPassErrorMessage('Veuillez spécifier un nouveau mot de passe.');
                    return;
                  }
                  if (newSuperAdminPass.length < 5) {
                    setPassErrorMessage('Le mot de passe doit contenir au moins 5 caractères.');
                    return;
                  }
                  if (newSuperAdminPass !== confirmSuperAdminPass) {
                    setPassErrorMessage('Les deux mots de passe ne correspondent pas.');
                    return;
                  }

                  if (onUpdateSuperAdminPassword) {
                    onUpdateSuperAdminPassword(newSuperAdminPass);
                    onAddModificationLog({
                      id: 'log-' + Date.now(),
                      targetId: 'super-admin',
                      targetType: 'PERSONNEL',
                      targetName: 'Super Administrateur',
                      changedBy: 'Super Administrateur',
                      userRole: 'SUPER_ADMIN',
                      changedField: 'Mot de passe Super-Admin',
                      date: new Date().toISOString().split('T')[0],
                      timestamp: new Date().toLocaleString(),
                      newValue: `Nouveau mdp: ${newSuperAdminPass.slice(0, 2)}***`
                    });
                    setPassSuccessMessage('✓ Le mot de passe Super-Admin a été mis à jour avec succès et enregistré dans la base de données !');
                    setNewSuperAdminPass('');
                    setConfirmSuperAdminPass('');
                  } else {
                    setPassErrorMessage('Le service de mise à jour du mot de passe est momentanément indisponible.');
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
              >
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-amber-900 block font-mono">Nouveau mot de passe</label>
                  <input 
                    type="password"
                    value={newSuperAdminPass}
                    onChange={(e) => setNewSuperAdminPass(e.target.value)}
                    placeholder="Saisir nouveau mdp..."
                    className="w-full text-xs p-2.5 rounded-xl border border-amber-200 bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-amber-900 block font-mono">Confirmer mot de passe</label>
                  <input 
                    type="password"
                    value={confirmSuperAdminPass}
                    onChange={(e) => setConfirmSuperAdminPass(e.target.value)}
                    placeholder="Ressaisir nouveau mdp..."
                    className="w-full text-xs p-2.5 rounded-xl border border-amber-200 bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4 text-white" />
                  Mettre à jour le mot de passe
                </button>
              </form>

              {passSuccessMessage && (
                <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                  {passSuccessMessage}
                </div>
              )}
              {passErrorMessage && (
                <div className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                  ⚠️ {passErrorMessage}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  role: "👑 Inspecteur Provincial",
                  name: "M. Adrien Lubumba Mukala",
                  matricule: "adrien@gema.cd",
                  password: "password123",
                  desc: "Supervision globale de la province éducationnelle de Maniema.",
                  color: "border-blue-205 bg-blue-50/10 text-blue-800"
                },
                {
                  role: "🎓 Préfet / Directeur",
                  name: "M. Polycarpe Ramazani",
                  matricule: "CMSM-DIR-001",
                  password: "password123",
                  desc: "Directeur de l'établissement du Complexe Scolaire Mapon.",
                  color: "border-emerald-205 bg-emerald-50/10 text-emerald-800"
                },
                {
                  role: "📖 Directeur des Études (D.D.)",
                  name: "Prof. Mathieu Kisoni Kasiba",
                  matricule: "CMSM-DET-001",
                  password: "password123",
                  desc: "Gestion de l'horaire, des cours, examens et bulletins scolaires.",
                  color: "border-amber-205 bg-amber-50/10 text-amber-800"
                },
                {
                  role: "💰 Comptable Financier",
                  name: "Mme Clarisse Zawadi Sifa",
                  matricule: "CMSM-FIN-001",
                  password: "password123",
                  desc: "Gestion de la caisse, des frais scolaires des élèves et fiches financières.",
                  color: "border-purple-205 bg-purple-50/10 text-purple-800"
                },
                {
                  role: "✍️ Secrétaire d'École",
                  name: "M. Gaston Katende Kabenge",
                  matricule: "CMSM-SEC-001",
                  password: "password123",
                  desc: "Enregistrement des élèves, inscriptions et fiches de renseignements.",
                  color: "border-teal-205 bg-teal-50/10 text-teal-800"
                },
                {
                  role: "⚖️ Chef de Discipline",
                  name: "Frère Bruno Kimwanga Lusangi",
                  matricule: "CMSM-DIS-001",
                  password: "password123",
                  desc: "Rapports de conduite, absences, retards et sanctions disciplinaires.",
                  color: "border-orange-205 bg-orange-50/10 text-orange-800"
                },
                {
                  role: "👨‍🏫 Enseignant Titulaire",
                  name: "Prof. Jean-Robert Amisi Mukandama",
                  matricule: "CMSM-ENS-001",
                  password: "demo123",
                  desc: "Encodage des cotes journalières et de périodes d'examens.",
                  color: "border-sky-205 bg-sky-50/10 text-sky-800"
                },
                {
                  role: "👪 Élève ou Parent",
                  name: "Daniel KABUNDI MULAMBA",
                  matricule: "GEMa-26-001",
                  password: "password123",
                  desc: "Consultation directe des bulletins et de la situation financière.",
                  color: "border-gray-205 bg-gray-50/10 text-gray-800"
                }
              ].map((item, idx) => (
                <div key={idx} className={`border rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between space-y-4 ${item.color}`}>
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider font-mono">
                      {item.role}
                    </span>
                    <h4 className="font-bold text-gray-950 text-sm tracking-tight">{item.name}</h4>
                    <p className="text-[11px] text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-150 space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-[10px]">Identifiant (Matricule) :</span>
                      <strong className="text-gray-900 font-bold">{item.matricule}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-[10px]">Mot de passe :</span>
                      <strong className="bg-amber-105 text-amber-950 px-1.5 py-0.5 rounded text-[10px] font-extrabold">{item.password}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-150 rounded-2xl p-4 text-xs text-blue-800 leading-relaxed">
              💡 <strong>Rappel de Gouvernance :</strong> Pour des raisons de sécurité de la Province du Maniema, ces profils de démonstration du Complexe Scolaire Mapon ne sont affichés qu'aux super-administrateurs connectés. Aucun mot de passe n'est exposé en clair au public sur la page de connexion.
            </div>
          </div>
        </div>
      )}

      {mainTab === 'audit' && (() => {
        // Prepare combined log entries
        const allLogins = (loginLogs || []).map(log => ({
          ...log,
          logType: 'LOGIN' as const,
          sortByTime: log.timestamp
        }));

        const allMods = (modificationLogs || []).map(log => ({
          ...log,
          logType: 'MODIFICATION' as const,
          sortByTime: log.date + ' ' + (log.timestamp?.split('à ')[1] || '00:00')
        }));

        // Filter based on search and type filters
        let combinedLogs = [
          ...allLogins.map(l => ({ ...l, key: `login-${l.id}` })),
          ...allMods.map(m => ({ ...m, key: `mod-${m.id}` }))
        ];

        // Sort descending by time
        combinedLogs.sort((a, b) => b.sortByTime.localeCompare(a.sortByTime));

        if (auditSearch.trim()) {
          const query = auditSearch.toLowerCase();
          combinedLogs = combinedLogs.filter(log => {
            if (log.logType === 'LOGIN') {
              return (
                (log as any).username?.toLowerCase().includes(query) ||
                (log as any).role?.toLowerCase().includes(query) ||
                (log as any).ipAddress?.toLowerCase().includes(query) ||
                (log as any).details?.toLowerCase().includes(query)
              );
            } else {
              return (
                (log as any).targetName?.toLowerCase().includes(query) ||
                (log as any).changedBy?.toLowerCase().includes(query) ||
                (log as any).changedField?.toLowerCase().includes(query) ||
                (log as any).oldValue?.toLowerCase().includes(query) ||
                (log as any).newValue?.toLowerCase().includes(query)
              );
            }
          });
        }

        if (auditTypeFilter === 'login_failed') {
          combinedLogs = combinedLogs.filter(log => log.logType === 'LOGIN' && (log as any).status === 'ECHOUE');
        } else if (auditTypeFilter === 'login_success') {
          combinedLogs = combinedLogs.filter(log => log.logType === 'LOGIN' && (log as any).status === 'REUSSI');
        } else if (auditTypeFilter === 'db_mods') {
          combinedLogs = combinedLogs.filter(log => log.logType === 'MODIFICATION');
        }

        const failedLoginsCount = allLogins.filter(l => l.status === 'ECHOUE').length;
        const totalModsCount = allMods.length;

        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white border rounded-2xl p-4 shadow-3xs flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Sécurité du Système</span>
                  <strong className="text-lg font-bold text-emerald-600 block mt-1">SOUVERAIN & PROTÉGÉ</strong>
                  <span className="text-[9.5px] text-slate-500 font-medium mt-1 inline-block">Filtre anti-DDoS & Helmet actifs</span>
                </div>
                <div className="bg-emerald-50 p-2.5 rounded-xl">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>
              </div>

              <div className="bg-white border rounded-2xl p-4 shadow-3xs flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Tentatives Échouées (15j)</span>
                  <strong className="text-lg font-bold text-red-650 block mt-1">{failedLoginsCount} alertes bloquées</strong>
                  <span className="text-[9.5px] text-red-600 font-bold mt-1 inline-block">Protection brute-force active</span>
                </div>
                <div className="bg-red-50 p-2.5 rounded-xl">
                  <AlertTriangle className="w-6 h-6 text-red-600 animate-pulse" />
                </div>
              </div>

              <div className="bg-white border rounded-2xl p-4 shadow-3xs flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block tracking-wider">Modifications Critiques</span>
                  <strong className="text-lg font-bold text-indigo-600 block mt-1">{totalModsCount} fiches révisées</strong>
                  <span className="text-[9.5px] text-slate-500 font-medium mt-1 inline-block">Intégrité de la base auditée</span>
                </div>
                <div className="bg-indigo-50 p-2.5 rounded-xl">
                  <Activity className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
            </div>

            {/* Main content table area */}
            <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
              <div className="border-b pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-widest font-mono mb-2">
                    🛡️ Registre de Sécurité GEMA
                  </span>
                  <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-600" />
                    Journal des Logs d'Audit & Modifications
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Visualisation complète en temps réel des tentatives de connexions (réussies/échouées) et des altérations critiques dans la base de données provinciale.
                  </p>
                </div>

                {/* Simulated log control action */}
                <button
                  type="button"
                  onClick={() => {
                    alert("🔒 Tout est sécurisé ! Le système de limitation de requêtes (Rate Limiter) et Helmet s'exécutent en arrière-plan pour empêcher les intrusions.");
                  }}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider rounded-xl transition font-mono flex items-center gap-1.5 cursor-pointer self-start md:self-center"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Tester la Sécurité
                </button>
              </div>

              {/* Filters bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-150">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    id="input-audit-search"
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Filtrer par utilisateur, IP, cible..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-300 rounded-xl focus:ring-1 focus:ring-blue-400 font-medium"
                  />
                </div>

                <div>
                  <select
                    id="select-audit-type"
                    value={auditTypeFilter}
                    onChange={(e) => setAuditTypeFilter(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-white border border-gray-300 rounded-xl focus:ring-1 focus:ring-blue-400 font-bold text-gray-700 cursor-pointer"
                  >
                    <option value="all">Filtre : Tous les Logs d'Audit</option>
                    <option value="login_failed">🛑 Tentatives Échouées uniquement</option>
                    <option value="login_success">✅ Connexions Réussies uniquement</option>
                    <option value="db_mods">✍️ Modifications de la Base de Données</option>
                  </select>
                </div>

                <div className="text-[11px] text-gray-500 font-medium flex items-center justify-end font-mono">
                  Affichage de <strong className="text-gray-900 mx-1">{combinedLogs.length}</strong> événements d'audit
                </div>
              </div>

              {/* Log stream list */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {combinedLogs.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl text-gray-400 text-xs font-mono">
                    Aucun événement d'audit ne correspond à vos filtres de recherche.
                  </div>
                ) : (
                  combinedLogs.map((log: any) => {
                    const isLogin = log.logType === 'LOGIN';

                    if (isLogin) {
                      const isFailed = log.status === 'ECHOUE';
                      return (
                        <div
                          key={log.key}
                          className={`p-4 rounded-2xl border transition hover:shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3 ${
                            isFailed 
                              ? 'border-rose-200 bg-rose-50/20 text-rose-950' 
                              : 'border-emerald-200 bg-emerald-50/10 text-emerald-950'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-xl shrink-0 ${isFailed ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {isFailed ? <AlertTriangle className="w-4.5 h-4.5 animate-pulse" /> : <ShieldCheck className="w-4.5 h-4.5" />}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[9.5px] font-extrabold uppercase font-mono px-2 py-0.5 rounded-full ${isFailed ? 'bg-rose-100 text-rose-850' : 'bg-emerald-100 text-emerald-850'}`}>
                                  {isFailed ? '⚠️ TENTATIVE ÉCHOUE' : '✅ CONNEXION RÉUSSIE'}
                                </span>
                                <span className="text-gray-400 text-[10.5px] font-mono">{log.timestamp}</span>
                              </div>
                              <p className="text-xs font-bold font-sans">
                                Utilisateur : <strong className="text-slate-900">{log.username}</strong> ({log.role})
                              </p>
                              {log.details && (
                                <p className="text-[11px] text-red-650 font-mono mt-0.5 leading-tight">
                                  Motif d'échec : {log.details}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg">
                              IP: {log.ipAddress}
                            </span>
                          </div>
                        </div>
                      );
                    } else {
                      // DB Modification log
                      const isStudent = log.targetType === 'STUDENT';
                      return (
                        <div
                          key={log.key}
                          className="p-4 rounded-2xl border border-indigo-150 bg-indigo-50/5 hover:bg-indigo-50/10 transition hover:shadow-xs space-y-3"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-indigo-100 pb-2.5">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg shrink-0">
                                <Activity className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-[9.5px] font-extrabold font-mono bg-indigo-100 text-indigo-850 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                  ✍️ ALTÉRATION BASE DE DONNÉES ({log.targetType})
                                </span>
                                <span className="text-gray-400 text-[10.5px] font-mono ml-2">{log.timestamp || log.date}</span>
                              </div>
                            </div>

                            <div className="text-xs text-indigo-950 font-medium">
                              Modifié par : <strong className="text-indigo-900 font-bold">{log.changedBy}</strong> ({log.userRole})
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Cible de la modification</span>
                              <p className="font-extrabold text-gray-900">{log.targetName}</p>
                              <p className="text-[11px] text-gray-500">
                                Champ modifié : <span className="text-indigo-650 font-mono font-bold">{log.changedField}</span>
                              </p>
                            </div>

                            <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-red-650 font-bold font-mono">[-] Ancien :</span>
                                <span className="text-gray-700 font-mono truncate max-w-[200px]" title={log.oldValue}>{log.oldValue || 'vide'}</span>
                              </div>
                              <div className="flex justify-between items-center text-[11px] border-t border-slate-200 pt-1">
                                <span className="text-emerald-650 font-bold font-mono">[+] Nouveau :</span>
                                <span className="text-gray-950 font-mono font-bold truncate max-w-[200px]" title={log.newValue}>{log.newValue}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  })
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {mainTab === 'profil' && (() => {
        const matchingSuper: Personnel = personnel.find(p => p.id === currentPersonnelId) || {
          id: currentPersonnelId || 'sys-super-admin',
          matricule: 'S-ADMIN-01',
          password: 'password123',
          fullName: 'Super Administrateur central',
          sex: 'Homme',
          role: 'SUPER_ADMIN',
          phone: '+243 999 999 999',
          email: 'provincial-admin@maniema.cd',
          birthDate: '1980-01-01',
          birthPlace: 'Kindu',
          address: 'Kindu Centre',
          studyLevel: 'Licence',
          domain: 'Informatique',
          hireDate: '2020-01-01',
          seniorityYears: 6,
          diplomaDate: '2005-07-15',
          civilState: 'Marié(e)',
          schoolId: 'ALL',
          isBlocked: false
        };

        const exists = personnel.some(p => p.id === matchingSuper.id);
        const safePersonnel = exists ? personnel : [...personnel, matchingSuper];

        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <PersonnelProfileEditor
              currentPersonnelId={matchingSuper.id}
              personnel={safePersonnel}
              onUpdatePersonnel={onUpdatePersonnel}
              modificationLogs={modificationLogs}
              onAddModificationLog={onAddModificationLog}
            />
          </div>
        );
      })()}

      {/* School Credentials Modal Overlay */}
      {selectedCredsSchool && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200 font-sans">
            <div className="flex justify-between items-start border-b pb-3">
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-black bg-indigo-100 text-indigo-800 border border-indigo-200 uppercase tracking-widest font-mono mb-1">
                  🔒 GEMA IDENTIFIANTS OFFICIELS
                </span>
                <h3 className="font-black text-slate-900 text-base uppercase tracking-wide">
                  Identifiants de l'établissement
                </h3>
                <p className="text-xs text-indigo-650 font-black mt-0.5">{selectedCredsSchool.name}</p>
              </div>
              <button 
                onClick={() => setSelectedCredsSchool(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold bg-slate-50 hover:bg-slate-100 p-1.5 rounded-lg transition"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-gray-500 leading-relaxed">
              En tant que Super Administrateur Provincial, vous avez un accès exclusif à la liste de contrôle des identifiants et clés d'accès générés lors de la création de l'établissement.
            </p>

            <div className="space-y-3 pt-1">
              <div className="p-3 bg-slate-50 rounded-2xl border space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">🎓 Rôle : Préfet / Directeur</span>
                  <span className="text-[10px] text-emerald-650 font-black uppercase tracking-wider">Compte Principal</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="space-y-0.5 bg-white p-2 rounded-xl border">
                    <span className="text-[9px] text-gray-400 font-bold block">Matricule / Identifiant</span>
                    <strong className="text-slate-800 font-mono break-all">{selectedCredsSchool.directorMatricule || 'Non généré'}</strong>
                  </div>
                  <div className="space-y-0.5 bg-white p-2 rounded-xl border">
                    <span className="text-[9px] text-gray-400 font-bold block">Mot de passe de Connexion</span>
                    <strong className="text-indigo-600 font-mono break-all">{selectedCredsSchool.directorPassword || 'Non généré'}</strong>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">🔒 Formats d'Accès pour les Autres Rôles</span>
                  <span className="text-[9.5px] text-gray-400 font-bold italic">Règles d'authentification GEMA</span>
                </div>
                
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center p-2 bg-white rounded-xl border text-[11px]">
                    <span className="font-bold text-slate-750">📖 Dir. des Études</span>
                    <span className="font-mono font-bold text-slate-700">{selectedCredsSchool.directorMatricule?.replace("-DIR-", "-DET-") || 'N/A'}</span>
                    <span className="font-mono text-slate-500">password123</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-white rounded-xl border text-[11px]">
                    <span className="font-bold text-slate-750">💰 Comptable Financier</span>
                    <span className="font-mono font-bold text-slate-700">{selectedCredsSchool.directorMatricule?.replace("-DIR-", "-FIN-") || 'N/A'}</span>
                    <span className="font-mono text-slate-500">password123</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-white rounded-xl border text-[11px]">
                    <span className="font-bold text-slate-750">✍️ Secrétaire d'École</span>
                    <span className="font-mono font-bold text-slate-700">{selectedCredsSchool.directorMatricule?.replace("-DIR-", "-SEC-") || 'N/A'}</span>
                    <span className="font-mono text-slate-500">password123</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-white rounded-xl border text-[11px]">
                    <span className="font-bold text-slate-750">⚖️ Préfet Discipline</span>
                    <span className="font-mono font-bold text-slate-700">{selectedCredsSchool.directorMatricule?.replace("-DIR-", "-DIS-") || 'N/A'}</span>
                    <span className="font-mono text-slate-500">password123</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`Préfet : ${selectedCredsSchool.directorMatricule} / ${selectedCredsSchool.directorPassword}`);
                  alert("Identifiants principaux copiés dans le presse-papiers !");
                }}
                className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Copier les Identifiants
              </button>
              <button
                type="button"
                onClick={() => setSelectedCredsSchool(null)}
                className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {mainTab === 'all_messages' && (() => {
        // Filter messages
        const filteredMsgs = (messages || []).filter(msg => {
          // Search query
          const matchSearch = !globalMessageSearch 
            || msg.content.toLowerCase().includes(globalMessageSearch.toLowerCase())
            || (msg.senderName && msg.senderName.toLowerCase().includes(globalMessageSearch.toLowerCase()))
            || (msg.recipientName && msg.recipientName.toLowerCase().includes(globalMessageSearch.toLowerCase()));

          // School Filter
          const matchSchool = globalMessageSchoolFilter === 'all' || msg.schoolId === globalMessageSchoolFilter;

          // Role Filter
          const matchRole = globalMessageRoleFilter === 'all' 
            || msg.senderRole === globalMessageRoleFilter 
            || msg.recipientRole === globalMessageRoleFilter;

          return matchSearch && matchSchool && matchRole;
        });

        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
              <div className="border-b pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200 uppercase tracking-widest font-mono mb-2">
                    💬 Supervision de la Correspondance Scolaire
                  </span>
                  <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-sky-500 animate-pulse" />
                    Console de Modération & Gestion des Messages
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    En tant que Super-Administrateur provincial, vous supervisez l'ensemble des échanges scolaires pour prévenir les débordements et assurer le suivi de la correspondance inter-écoles du Maniema.
                  </p>
                </div>

                <div className="bg-sky-50/50 p-3 rounded-2xl border border-sky-100 flex items-center gap-3 font-mono text-xs text-sky-950">
                  <MessageSquare className="w-5 h-5 text-sky-600" />
                  <div>
                    <span className="block text-[10px] text-sky-700 font-bold uppercase">Volume Provincial</span>
                    <strong className="text-base font-black">{messages.length} messages stockés</strong>
                  </div>
                </div>
              </div>

              {/* Message sub-navigation */}
              <div className="flex border-b border-gray-200">
                <button
                  type="button"
                  onClick={() => setMessageViewMode('conversations')}
                  className={`px-4 py-2.5 text-xs font-bold font-mono border-b-2 transition duration-150 cursor-pointer flex items-center gap-2 ${
                    messageViewMode === 'conversations'
                      ? 'border-sky-600 text-sky-700 font-black'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Espace Conversations & Chat en Direct
                </button>
                <button
                  type="button"
                  onClick={() => setMessageViewMode('moderation')}
                  className={`px-4 py-2.5 text-xs font-bold font-mono border-b-2 transition duration-150 cursor-pointer flex items-center gap-2 ${
                    messageViewMode === 'moderation'
                      ? 'border-sky-600 text-sky-700 font-black'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  Table de Modération Globale
                </button>
              </div>

              {messageViewMode === 'conversations' ? (
                <div className="pt-2">
                  <PageMessages
                    schoolId="all"
                    senderId="super-admin"
                    senderName="Super Administrateur"
                    senderRoleLabel="SUPER_ADMIN"
                    messages={messages || []}
                    onSendMessage={(content, voiceUrl, voiceDuration, recipientId, recipientName, recipientRole, attachments) => {
                      if (onUpdateMessages) {
                        const newMsg: Message = {
                          id: 'msg-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
                          schoolId: 'all',
                          senderId: 'super-admin',
                          senderName: 'Super Administrateur',
                          senderRole: 'Super Administrateur',
                          content,
                          voiceUrl,
                          voiceDuration,
                          recipientId,
                          recipientName,
                          recipientRole,
                          attachments,
                          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
                        };
                        onUpdateMessages([...(messages || []), newMsg]);
                      }
                    }}
                    onDeleteMessage={(msgId) => {
                      if (onUpdateMessages) {
                        onUpdateMessages((messages || []).filter(m => m.id !== msgId));
                      }
                    }}
                    schools={schools}
                    personnel={personnel}
                    teachers={teachers}
                    inspectors={inspectors}
                    activeRole="SUPER_ADMIN"
                  />
                </div>
              ) : (
                <>
                  {/* Filters Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-gray-150">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-gray-500 block">Recherche textuelle / Contacts</label>
                      <input 
                        type="text"
                        value={globalMessageSearch}
                        onChange={(e) => setGlobalMessageSearch(e.target.value)}
                        placeholder="Chercher un mot, un nom..."
                        className="w-full text-xs p-2 rounded-xl border bg-white focus:outline-none text-gray-950"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-gray-500 block">Établissement d'origine</label>
                      <select
                        value={globalMessageSchoolFilter}
                        onChange={(e) => setGlobalMessageSchoolFilter(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border bg-white focus:outline-none text-gray-950"
                      >
                        <option value="all">Toutes les écoles du site</option>
                        <option value="scl-3">Complexe Scolaire Mapon</option>
                        {schools.filter(s => s.id !== 'scl-3').map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-gray-500 block font-mono">Filtrer par Rôle participant</label>
                      <select
                        value={globalMessageRoleFilter}
                        onChange={(e) => setGlobalMessageRoleFilter(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border bg-white focus:outline-none text-gray-950"
                      >
                        <option value="all">Tous les rôles scolaires</option>
                        <option value="SUPER_ADMIN">Super Administrateur</option>
                        <option value="ADMIN_PRINCIPAL">Inspecteur Provincial</option>
                        <option value="PROMOTEUR">Promoteur / Directeur</option>
                        <option value="FINANCIER">Comptable Financier</option>
                        <option value="DISCIPLINARIAN">Chef de Discipline</option>
                        <option value="TEACHER">Enseignant Titulaire</option>
                        <option value="ELEVE_PARENT">Élève ou Parent</option>
                      </select>
                    </div>
                  </div>

                  {/* Messages Table */}
                  <div className="border rounded-2xl overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-gray-200 text-gray-600 font-bold font-mono">
                            <th className="p-3">Horodateur (UTC)</th>
                            <th className="p-3">Établissement</th>
                            <th className="p-3">Expéditeur</th>
                            <th className="p-3">Destinataire</th>
                            <th className="p-3">Message / Pièces jointes</th>
                            <th className="p-3 text-center">Actions de Modération</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-150">
                          {filteredMsgs.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-gray-400 font-mono">
                                Aucun message ne correspond aux critères de surveillance spécifiés.
                              </td>
                            </tr>
                          ) : (
                            filteredMsgs.map((msg) => {
                              const isVocalMsg = msg.voiceUrl !== undefined || msg.content.includes("🎤");
                              const hasAtt = msg.attachments && msg.attachments.length > 0;
                              const schoolObj = schools.find(s => s.id === msg.schoolId);
                              const schoolLabel = schoolObj ? schoolObj.name : "Direction Provinciale";

                              return (
                                <tr key={msg.id} className="hover:bg-slate-50/50 transition">
                                  <td className="p-3 font-mono text-[11px] whitespace-nowrap text-gray-500">
                                    {msg.timestamp}
                                  </td>
                                  <td className="p-3 font-bold text-gray-700">
                                    {schoolLabel}
                                  </td>
                                  <td className="p-3 whitespace-nowrap">
                                    <span className="font-bold text-gray-900 block">{msg.senderName || 'Système GEMA'}</span>
                                    <span className="text-[9px] bg-slate-100 text-slate-700 px-1 py-0.5 rounded uppercase font-bold font-mono">
                                      {msg.senderRole}
                                    </span>
                                  </td>
                                  <td className="p-3 whitespace-nowrap">
                                    <span className="font-bold text-gray-900 block">{msg.recipientName || 'Tous les Parents'}</span>
                                    <span className="text-[9px] bg-sky-50 text-sky-700 px-1 py-0.5 rounded uppercase font-bold font-mono">
                                      {msg.recipientRole || 'PUBLIC'}
                                    </span>
                                  </td>
                                  <td className="p-3 max-w-xs sm:max-w-md">
                                    {isVocalMsg ? (
                                      <div className="flex items-center gap-2 bg-blue-50/70 border border-blue-100 p-2 rounded-xl text-blue-900 text-[11px]">
                                        <Mic className="w-4 h-4 text-blue-600 shrink-0" />
                                        <span className="font-bold text-blue-950">🎤 Message Vocal ({msg.voiceDuration || 5}s)</span>
                                        <button
                                          onClick={() => alert("🔊 Écoute du message de démonstration...")}
                                          className="p-1 hover:bg-blue-100 text-blue-800 rounded transition"
                                          title="Écouter l'enregistrement"
                                        >
                                          <Play className="w-3.5 h-3.5 fill-current" />
                                        </button>
                                      </div>
                                    ) : (
                                      <p className="text-gray-800 font-medium break-words leading-relaxed">{msg.content}</p>
                                    )}

                                    {hasAtt && (
                                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {msg.attachments.map((att: any, attIdx: number) => (
                                          <div key={attIdx} className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-150 rounded-lg px-2 py-0.5 text-[10px] text-emerald-950 font-bold">
                                            <FileText className="w-3 h-3 text-emerald-600" />
                                            <span>{att.name}</span>
                                            <span className="text-[9px] text-gray-400 font-mono">({att.size})</span>
                                            <button
                                              onClick={() => alert(`📥 Téléchargement simulé : ${att.name}`)}
                                              className="text-emerald-700 hover:text-emerald-950 ml-1 cursor-pointer"
                                              title="Télécharger"
                                            >
                                              <Download className="w-3 h-3" />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <div className="flex items-center justify-center gap-1.5">
                                      {/* Transfer / Forward Message */}
                                      <button
                                        onClick={() => {
                                          const targetName = prompt("Entrez le nom complet du destinataire pour le transfert de ce message :");
                                          if (!targetName) return;
                                          const targetRole = prompt("Entrez le rôle (e.g. Inspecteur, Comptable, Préfet, Enseignant, Parent) :");
                                          if (!targetRole) return;

                                          if (onUpdateMessages) {
                                            const forwarded: Message = {
                                              id: `msg-${Date.now()}`,
                                              schoolId: msg.schoolId,
                                              senderId: 'super-admin',
                                              senderName: 'Super Administrateur (Transféré)',
                                              senderRole: 'SUPER_ADMIN',
                                              recipientId: 'custom-forward',
                                              recipientName: targetName,
                                              recipientRole: targetRole,
                                              content: `↪️ Message transféré : ${msg.content}`,
                                              voiceUrl: msg.voiceUrl,
                                              voiceDuration: msg.voiceDuration,
                                              attachments: msg.attachments,
                                              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
                                            };
                                            onUpdateMessages([...messages, forwarded]);
                                            alert(`✓ Message transféré avec succès à : ${targetName} (${targetRole})`);
                                          }
                                        }}
                                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition text-[10px] flex items-center gap-1 cursor-pointer"
                                        title="Transférer ce message ou son contenu vocal/joint"
                                      >
                                        <Share2 className="w-3.5 h-3.5" />
                                        <span>Transférer</span>
                                      </button>

                                      {/* Delete Message completely from site */}
                                      <button
                                        onClick={() => {
                                          const performDelete = () => {
                                            if (onUpdateMessages) {
                                              const next = messages.filter(m => m.id !== msg.id);
                                              onUpdateMessages(next);
                                              onAddModificationLog({
                                                id: 'log-' + Date.now(),
                                                targetId: msg.id,
                                                targetType: 'PERSONNEL',
                                                targetName: `Message de ${msg.senderName || 'Système'}`,
                                                changedBy: 'Super Administrateur',
                                                userRole: 'SUPER_ADMIN',
                                                changedField: 'Modération Messagerie (Suppression)',
                                                date: new Date().toISOString().split('T')[0],
                                                timestamp: new Date().toLocaleString(),
                                                oldValue: msg.content.slice(0, 30) + '...',
                                                newValue: 'Supprimé définitivement par le Super-Admin'
                                              });
                                              alert("✓ Le message a été supprimé des archives globales avec succès !");
                                            }
                                          };
                                          const truncatedContent = msg.content.length > 25 ? msg.content.substring(0, 25) + '...' : msg.content;
                                          if (requestConfirm) {
                                            requestConfirm(
                                              "Modération Globale : Message",
                                              "Voulez-vous supprimer définitivement ce message de la messagerie provinciale ? Cette action est définitive.",
                                              truncatedContent || "Message vocal / joint",
                                              "MODÉRATION",
                                              performDelete
                                            );
                                          } else if (confirm("⚠️ Êtes-vous sûr de vouloir supprimer définitivement ce message du site scolaire ? Cette action est irréversible et sera consignée dans les logs d'audit.")) {
                                            performDelete();
                                          }
                                        }}
                                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg transition text-[10px] flex items-center gap-1 cursor-pointer"
                                        title="Supprimer définitivement ce message"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Supprimer</span>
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
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {mainTab === 'corbeille' && (() => {
        // Filter trash items
        const filteredTrash = trash.filter(item => {
          const itemSchoolId = item.data?.schoolId || '';
          const originSchoolName = itemSchoolId ? (schools.find(s => s.id === itemSchoolId)?.name || `Établissement #${itemSchoolId}`) : 'Global / Provincial';
          
          if (trashTypeFilter !== 'ALL' && item.type !== trashTypeFilter) {
            return false;
          }
          
          if (trashSearch.trim()) {
            const query = trashSearch.toLowerCase();
            const matchesName = item.name?.toLowerCase().includes(query);
            const matchesSchool = originSchoolName.toLowerCase().includes(query);
            const matchesDeletedBy = item.deletedBy?.toLowerCase().includes(query);
            return matchesName || matchesSchool || matchesDeletedBy;
          }
          
          return true;
        });

        // Filter restoration logs
        const restorationLogs = (modificationLogs || []).filter(
          log => 
            log.changedField === 'RESTAURATION' || 
            log.changedField?.toLowerCase().includes('restaur') || 
            log.changedField?.toLowerCase().includes('rétabliss')
        );

        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-6">
              {/* Header and Main Actions */}
              <div className="border-b pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 uppercase tracking-widest font-mono mb-2">
                    🗑️ Archives de Sécurité Provinciales
                  </span>
                  <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                    <Trash2 className="w-5 h-5 text-rose-500 animate-pulse" />
                    Corbeille Provinciale & Récupération
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    En tant que Super-Administrateur provincial de Maniema (GEMa), vous seul avez accès à la corbeille globale. Vous pouvez restaurer ou purger définitivement les éléments en cache.
                  </p>
                </div>

                <div className="flex items-center flex-wrap gap-3">
                  <div className="bg-rose-50/50 p-3 rounded-2xl border border-rose-100 flex items-center gap-3 font-mono text-xs text-rose-950">
                    <Trash2 className="w-5 h-5 text-rose-600" />
                    <div>
                      <span className="block text-[10px] text-rose-700 font-bold uppercase">Éléments Supprimés</span>
                      <strong className="text-base font-black">{trash.length} fiches en cache</strong>
                    </div>
                  </div>

                  {trash.length > 0 && onEmptyTrash && (
                    <button
                      id="btn-empty-trash"
                      onClick={() => {
                        const performDeleteAll = () => {
                          onEmptyTrash();
                        };
                        if (requestConfirm) {
                          requestConfirm(
                            "Vider la Corbeille",
                            "⚠️ ATTENTION : Êtes-vous absolument sûr de vouloir vider l'intégralité de la corbeille ? Tous les éléments seront définitivement supprimés sans aucune possibilité de récupération.",
                            "Tous les éléments de la corbeille",
                            "CORBEILLE GLOBALE",
                            performDeleteAll
                          );
                        } else if (confirm("⚠️ Voulez-vous vraiment vider définitivement toute la corbeille ? Cette action est totalement irréversible !")) {
                          performDeleteAll();
                        }
                      }}
                      className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold font-mono rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
                      title="Vider tous les éléments de la corbeille définitivement"
                    >
                      <Trash2 className="w-4 h-4" />
                      Vider la corbeille
                    </button>
                  )}
                </div>
              </div>

              {/* Sub-Tabs Toggles */}
              <div className="flex border-b border-gray-100 pb-1 gap-2">
                <button
                  onClick={() => setTrashSubTab('items')}
                  className={`px-4 py-2 text-xs font-bold font-mono border-b-2 transition ${
                    trashSubTab === 'items'
                      ? 'border-rose-500 text-rose-600'
                      : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
                >
                  📁 Éléments Supprimés ({filteredTrash.length})
                </button>
                <button
                  onClick={() => setTrashSubTab('journal')}
                  className={`px-4 py-2 text-xs font-bold font-mono border-b-2 transition ${
                    trashSubTab === 'journal'
                      ? 'border-rose-500 text-rose-600'
                      : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <History className="w-3.5 h-3.5 inline mr-1" />
                  📜 Journal de Restauration ({restorationLogs.length})
                </button>
              </div>

              {/* VIEW 1: TRASH ITEMS VIEW */}
              {trashSubTab === 'items' && (
                <div className="space-y-4">
                  {/* Search and Filters panel */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Rechercher par nom, école, auteur de suppression..."
                        value={trashSearch}
                        onChange={(e) => setTrashSearch(e.target.value)}
                        className="w-full bg-white pl-9 pr-4 py-2 text-xs border rounded-xl focus:outline-hidden focus:ring-1 focus:ring-rose-500 focus:border-rose-500"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <ListFilter className="w-4 h-4 text-slate-500" />
                      <select
                        value={trashTypeFilter}
                        onChange={(e) => setTrashTypeFilter(e.target.value)}
                        className="bg-white border text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                      >
                        <option value="ALL">Tous les types</option>
                        <option value="STUDENT">Élèves</option>
                        <option value="TEACHER">Enseignants</option>
                        <option value="PERSONNEL">Personnel</option>
                        <option value="SCHOOL">Établissements</option>
                        <option value="COURSE">Cours</option>
                        <option value="DISCIPLINE">Sanctions Disciplinaires</option>
                        <option value="OBJECTIVE">Objectifs</option>
                        <option value="MESSAGE">Messages</option>
                      </select>
                    </div>
                  </div>

                  {filteredTrash.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-3xl">🎉</span>
                      <h4 className="text-sm font-bold text-slate-800 mt-2">Aucun élément trouvé</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        {trash.length === 0 
                          ? "La corbeille provinciale est actuellement vide."
                          : "Aucun élément supprimé ne correspond à vos critères de recherche ou de filtrage."}
                      </p>
                    </div>
                  ) : (
                    <div className="border rounded-2xl overflow-hidden bg-white">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-bold font-mono uppercase tracking-wider">
                              <th className="px-4 py-3">Élément</th>
                              <th className="px-4 py-3">Type</th>
                              <th className="px-4 py-3">Origine (École)</th>
                              <th className="px-4 py-3">Supprimé par</th>
                              <th className="px-4 py-3">Le</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredTrash.map((item) => {
                              const itemSchoolId = item.data?.schoolId || '';
                              const originSchoolName = itemSchoolId ? (schools.find(s => s.id === itemSchoolId)?.name || `Établissement #${itemSchoolId}`) : 'Global / Provincial';
                              return (
                                <tr key={item.id} className="hover:bg-slate-50/50 transition">
                                  <td className="px-4 py-3 font-bold text-slate-900">
                                    {item.name}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono border uppercase ${
                                      item.type === 'STUDENT' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                                      item.type === 'PERSONNEL' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                      item.type === 'TEACHER' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                      item.type === 'SCHOOL' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                      item.type === 'COURSE' ? 'bg-sky-50 text-sky-700 border-sky-100' :
                                      item.type === 'DISCIPLINE' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                      item.type === 'MESSAGE' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                      'bg-slate-50 text-slate-700 border-slate-100'
                                    }`}>
                                      {item.type === 'STUDENT' ? 'Élève' :
                                       item.type === 'TEACHER' ? 'Enseignant' :
                                       item.type === 'PERSONNEL' ? 'Personnel' :
                                       item.type === 'SCHOOL' ? 'Établissement' :
                                       item.type === 'COURSE' ? 'Cours' :
                                       item.type === 'DISCIPLINE' ? 'Sanction' :
                                       item.type === 'MESSAGE' ? 'Message' :
                                       item.type}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-slate-500 font-medium">
                                    {originSchoolName}
                                  </td>
                                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                                    {item.deletedBy}
                                  </td>
                                  <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">
                                    {item.deletedAt.split('T')[0]}
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => {
                                          const performRestore = () => {
                                            if (onRestoreTrashItem) {
                                              onRestoreTrashItem(item);
                                            }
                                          };
                                          if (requestConfirm) {
                                            requestConfirm(
                                              "Restauration d'Élément",
                                              `Voulez-vous restaurer cet élément supprimé vers sa base de données d'origine ?`,
                                              item.name,
                                              "CORBEILLE RESTORE",
                                              performRestore
                                            );
                                          } else {
                                            performRestore();
                                          }
                                        }}
                                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg transition text-[10px] flex items-center gap-1 cursor-pointer"
                                        title="Restaurer cet élément"
                                      >
                                        <span>Restaurer</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          const performDelete = () => {
                                            if (onDeleteTrashItemPermanently) {
                                              onDeleteTrashItemPermanently(item.id);
                                            }
                                          };
                                          if (requestConfirm) {
                                            requestConfirm(
                                              "Purge Définitive",
                                              "⚠️ ATTENTION : Voulez-vous supprimer définitivement cet élément de la corbeille globale ? Cette action est irréversible.",
                                              item.name,
                                              "PURGE DÉFINITIVE",
                                              performDelete
                                            );
                                          } else {
                                            performDelete();
                                          }
                                        }}
                                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg transition text-[10px] flex items-center gap-1 cursor-pointer"
                                        title="Supprimer définitivement"
                                      >
                                        <span>Purger</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* VIEW 2: RESTORATION JOURNAL VIEW */}
              {trashSubTab === 'journal' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 text-xs text-emerald-900 leading-relaxed">
                    ℹ️ <strong>Rapport de Traçabilité :</strong> Ce registre audite l'ensemble des opérations de restauration effectuées depuis les archives ou la corbeille provinciale. Il garantit la traçabilité des modifications et l'intégrité des bases de données de Maniema.
                  </div>

                  {restorationLogs.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-3xl">📜</span>
                      <h4 className="text-sm font-bold text-slate-800 mt-2">Aucune restauration enregistrée</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        Aucune action de récupération ou de restauration d'établissement, élève ou agent n'a encore été effectuée sur cette plateforme.
                      </p>
                    </div>
                  ) : (
                    <div className="border rounded-2xl overflow-hidden bg-white">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-bold font-mono uppercase tracking-wider">
                              <th className="px-4 py-3">Élément restauré</th>
                              <th className="px-4 py-3">Type / Contexte</th>
                              <th className="px-4 py-3">Restauré par</th>
                              <th className="px-4 py-3">Date & Heure</th>
                              <th className="px-4 py-3">Statut opérationnel</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {restorationLogs.map((log) => {
                              return (
                                <tr key={log.id} className="hover:bg-slate-50/50 transition">
                                  <td className="px-4 py-3 font-bold text-slate-900">
                                    {log.targetName}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-50 text-emerald-800 border border-emerald-100 uppercase">
                                      {log.changedField}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 font-medium text-slate-700">
                                    {log.changedBy} <span className="text-slate-400 font-normal">({log.userRole})</span>
                                  </td>
                                  <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                                    {log.date} <span className="text-slate-400">à {log.timestamp?.split('à ')[1] || log.timestamp}</span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      {log.newValue}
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
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {selectedCardStudent && (() => {
        const student = selectedCardStudent;
        const school = schools.find(sch => sch.id === student.schoolId);
        const schoolName = school ? school.name : "ÉTABLISSEMENT DU MANIEMA";
        const schoolAbbr = school ? school.abbreviation : "GEMA";
        const schoolYearStr = student.schoolYear || "2025-2026";
        
        // Structured student information for the QR code
        const qrContent = `REGISTRE EDUCATIF DU MANIEMA (GEMA)
--------------------------------------
ID ELEVE: ${student.id}
MATRICULE: ${student.matricule}
NOM: ${student.lastName}
POST-NOM: ${student.postName || ''}
PRENOM: ${student.firstName}
GENRE: ${student.sex === 'M' ? 'Masculin' : 'Feminin'}
CLASSE: ${student.classLevel}
OPTION: ${student.option || 'Generale'}
ECOLE: ${schoolName}
ID ECOLE: ${student.schoolId}
ANNEE SCOLAIRE: ${schoolYearStr}
STATUT: CERTIFIE & VALIDE PAR LA PREFECTURE`;

        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrContent)}`;

        return (
          <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
            {/* Inject dynamic print CSS styling to isolate the badge layout when printing */}
            <style dangerouslySetInnerHTML={{ __html: `
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 15mm 10mm;
                }
                html, body {
                  background: white !important;
                  color: black !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                body * {
                  visibility: hidden !important;
                }
                /* Exclude everything except our targeted cards stage */
                .printable-card-stage, .printable-card-stage * {
                  visibility: visible !important;
                }
                .printable-card-stage {
                  position: absolute !important;
                  left: 50% !important;
                  top: 20mm !important;
                  transform: translateX(-50%) !important;
                  width: 85.6mm !important;
                  display: flex !important;
                  flex-direction: column !important;
                  gap: 15mm !important;
                  align-items: center !important;
                  justify-content: center !important;
                  background: transparent !important;
                  box-shadow: none !important;
                  margin: 0 !important;
                  padding: 0 !important;
                }
                /* Container of front / back card */
                .gema-card-container {
                  width: 85.6mm !important;
                  max-width: 85.6mm !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  display: block !important;
                  page-break-inside: avoid !important;
                }
                /* Card body itself to match exact CR80 physical measurements */
                .gema-card-body {
                  width: 85.6mm !important;
                  height: 53.98mm !important;
                  min-width: 85.6mm !important;
                  min-height: 53.98mm !important;
                  max-width: 85.6mm !important;
                  max-height: 53.98mm !important;
                  margin: 0 !important;
                  border: 2px solid #f59e0b !important; /* Force amber border on print */
                  border-radius: 4.5mm !important; /* CR80 Standard corner radius is 3.18mm */
                  box-shadow: none !important;
                  box-sizing: border-box !important;
                  page-break-inside: avoid !important;
                  background: linear-gradient(135deg, #020617, #0f172a, #1e1b4b) !important; /* Ensure background colours render on print */
                  color: white !important;
                  position: relative !important;
                  display: flex !important;
                  flex-direction: column !important;
                  justify-content: space-between !important;
                  padding: 3mm !important;
                }
                .gema-card-body-back {
                  border: 2px solid #475569 !important; /* Slate-600 border for back */
                  background: #020617 !important;
                }
                /* Hide headers / descriptions labels inside the stage when printing */
                .printable-card-stage .no-print, 
                .printable-card-stage .no-print * {
                  display: none !important;
                  visibility: hidden !important;
                }
                .no-print {
                  display: none !important;
                  visibility: hidden !important;
                }
              }
            `}} />

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-4xl w-full shadow-2xl relative space-y-6 text-white font-sans print-modal-container">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 no-print">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-500/10 rounded-xl">
                    <IdCard className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Générateur de Carte Scolaire Professionnelle</h3>
                    <p className="text-[10px] text-slate-400">Certifié conforme par le Ministère de l'EPST Maniema</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCardStudent(null)}
                  className="p-1.5 hover:bg-slate-800 rounded-xl transition text-slate-400 hover:text-slate-200 cursor-pointer text-xs font-mono"
                >
                  Fermer [ESC]
                </button>
              </div>

              {/* Main Badges Stage */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 justify-items-center py-4 printable-card-stage">
                
                {/* RECTO (FRONT CARD) */}
                <div className="space-y-2 w-full max-w-[370px] gema-card-container">
                  <div className="flex justify-between items-center px-1 no-print">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400">🪪 RECTO (Face)</span>
                    <span className="text-[10px] text-slate-500 font-medium">Format CR80 Standard</span>
                  </div>

                  {/* Physical Card Body */}
                  <div className="w-full aspect-[1.58] bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border-[3px] border-amber-500 rounded-2xl relative overflow-hidden shadow-xl p-3 flex flex-col justify-between text-white gema-card-body">
                    {/* Background Overlay watermark */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent pointer-events-none" />
                    
                    {/* Republic of Congo / Maniema province Card Header */}
                    <div className="flex items-center gap-2 border-b border-slate-800 pb-1.5 relative z-10">
                      <div className="w-8 h-8 rounded-lg bg-indigo-900/60 flex items-center justify-center border border-amber-500/50 shrink-0 text-sm font-bold text-amber-400 shadow-inner">
                        RDC
                      </div>
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="text-[8px] font-black tracking-widest text-amber-400 uppercase font-mono">République Démocratique du Congo</div>
                        <div className="text-[7px] font-bold text-slate-300 uppercase tracking-wider">PROVINCE DU MANIEMA • EPST</div>
                        <div className="text-[8px] font-extrabold text-white tracking-wide uppercase">CARTE SCOLAIRE NATIONALE</div>
                      </div>
                    </div>

                    {/* Student Identity and Photo Area */}
                    <div className="flex gap-3 my-2 items-stretch relative z-10 flex-1">
                      {/* Left: Photo and Matricule underneath */}
                      <div className="flex flex-col items-center justify-between shrink-0 w-24 bg-slate-950/80 p-1 border border-slate-800 rounded-xl">
                        <div className="w-full aspect-square rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center relative border border-slate-800">
                          {student.photoUrl ? (
                            <img 
                              src={student.photoUrl} 
                              alt="Profil" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-indigo-400/80">
                              <span className="text-[28px] font-bold tracking-tighter">
                                {student.lastName[0]}{student.firstName[0]}
                              </span>
                            </div>
                          )}
                        </div>
                        {/* Matricule EXACTLY under the photo */}
                        <div className="text-center mt-1 w-full">
                          <div className="text-[6.5px] text-slate-400 uppercase tracking-widest font-mono">MATRICULE</div>
                          <div className="text-[8px] font-black text-amber-400 font-mono tracking-tight leading-none truncate">{student.matricule}</div>
                        </div>
                      </div>

                      {/* Right: Info Columns */}
                      <div className="flex-1 flex flex-col justify-between pl-1">
                        <div>
                          {/* Role Designation Badge */}
                          <div className="inline-block bg-amber-500 text-slate-950 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest mb-1.5">
                            ÉLÈVE
                          </div>

                          <div className="space-y-1">
                            <div>
                              <div className="text-[6.5px] text-slate-400 font-mono uppercase tracking-wider">NOM COMPLET</div>
                              <div className="text-[10px] font-black text-slate-100 tracking-tight leading-tight uppercase">
                                {student.lastName} {student.postName || ''} {student.firstName}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-1 pt-0.5">
                              <div>
                                <div className="text-[6.5px] text-slate-400 font-mono uppercase tracking-wider">CLASSE</div>
                                <div className="text-[9px] font-bold text-slate-200 tracking-tight truncate">
                                  {student.classLevel}
                                </div>
                              </div>
                              <div>
                                <div className="text-[6.5px] text-slate-400 font-mono uppercase tracking-wider">OPTION</div>
                                <div className="text-[9px] font-bold text-amber-400 tracking-tight truncate">
                                  {student.option || 'Générale'}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Middle Right: Academic year & verification token */}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 mt-1">
                          <div>
                            <div className="text-[6px] text-slate-400 font-mono uppercase">ANNÉE SCOLAIRE</div>
                            <div className="text-[8px] font-black text-indigo-300 font-mono leading-none">{schoolYearStr}</div>
                          </div>
                          <div className="bg-emerald-500/10 border border-emerald-500/20 px-1 py-0.5 rounded text-[6.5px] font-mono text-emerald-400 flex items-center gap-0.5 font-bold">
                            <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                            GEMA SECURE
                          </div>
                        </div>

                        {/* Sceau et Signature de l'École */}
                        <div className="flex justify-between items-end mt-1 border-t border-slate-800/40 pt-1">
                          <div className="flex items-center gap-1">
                            {/* Sceau circulaire */}
                            <div className="relative w-7 h-7 rounded-full border-2 border-double border-rose-500/70 flex items-center justify-center -rotate-12 select-none shadow-[0_0_2px_rgba(244,63,94,0.3)]">
                              <span className="text-[4px] font-black text-rose-500/90 text-center uppercase tracking-tighter leading-none block font-mono">
                                {schoolAbbr}<br />SCEAU
                              </span>
                            </div>
                            <div className="leading-none">
                              <span className="text-[4.5px] text-slate-500 block uppercase font-mono">Sceau</span>
                              <span className="text-[5.5px] font-bold text-slate-300 truncate max-w-[50px] block font-mono">{schoolAbbr}</span>
                            </div>
                          </div>
                          <div className="text-right leading-none">
                            <span className="text-[4.5px] text-slate-500 block uppercase font-mono">Signature</span>
                            <span className="text-[7px] font-bold text-indigo-300 font-serif italic block -rotate-3 mt-0.5">Le Préfet</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Card Footer: School name at bottom */}
                    <div className="mt-1 bg-amber-500 text-slate-950 px-2 py-1 rounded-lg text-center relative z-10">
                      <div className="text-[7px] font-black tracking-wider uppercase truncate">
                        🏫 {schoolName}
                      </div>
                    </div>

                  </div>
                </div>

                {/* VERSO (BACK CARD) */}
                <div className="space-y-2 w-full max-w-[370px] gema-card-container">
                  <div className="flex justify-between items-center px-1 no-print">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400">🛡️ VERSO (Dos)</span>
                    <span className="text-[10px] text-slate-500 font-medium">Informations & Sécurités</span>
                  </div>

                  {/* Physical Card Body Back */}
                  <div className="w-full aspect-[1.58] bg-slate-950 border-[3px] border-slate-800 rounded-2xl relative overflow-hidden shadow-xl p-3 flex flex-col justify-between text-white gema-card-body gema-card-body-back">
                    {/* Watermark map background style */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950/20 via-transparent to-transparent pointer-events-none" />

                    <div className="text-center pb-1 border-b border-slate-800">
                      <div className="text-[7.5px] font-bold text-slate-300 tracking-wider uppercase font-mono">MINISTÈRE DE L'EPST MANIEMA</div>
                      <div className="text-[6.5px] text-slate-400 uppercase tracking-widest font-mono">Secrétariat Général du Registre Éducatif GEMA</div>
                    </div>

                    {/* Main content back: QR code + Terms */}
                    <div className="flex gap-4 items-center my-2 flex-1">
                      {/* QR Code */}
                      <div className="shrink-0 w-24 h-24 bg-white p-1 rounded-xl flex items-center justify-center shadow-inner relative group">
                        <img 
                          src={qrCodeUrl} 
                          alt="Code QR de validation" 
                          className="w-full h-full object-contain"
                        />
                      </div>

                      {/* Security text and signatures */}
                      <div className="flex-1 flex flex-col justify-between h-full py-0.5">
                        <div className="space-y-1">
                          <div className="text-[5px] text-slate-400 leading-tight">
                            Cette carte d'identité scolaire est officielle et obligatoire pour l'accès aux examens provinciaux et au contrôle académique de la province du Maniema.
                          </div>
                          
                          {/* Laissez Passer text box */}
                          <div className="bg-amber-500/10 border border-amber-500/20 rounded p-1 text-center">
                            <div className="text-[7.5px] font-black text-amber-400 uppercase tracking-widest font-mono">LAISSEZ PASSER</div>
                            <div className="text-[5.5px] text-slate-200 font-medium leading-tight mt-0.5">
                              Les Autorités tant Administratives que militaires, prière de porte l'assistance au porteur/se de la présente
                            </div>
                          </div>
                        </div>

                        {/* Signatures Row */}
                        <div className="flex justify-between items-end border-t border-slate-800 pt-1 mt-1">
                          <div>
                            <div className="text-[5px] text-slate-500 uppercase font-mono">Visa Inspection</div>
                            <div className="text-[7px] font-bold text-indigo-300 font-serif italic">GEMA Maniema</div>
                          </div>
                          <div className="text-right">
                            <div className="text-[5px] text-slate-500 uppercase font-mono">Le Préfet</div>
                            <div className="text-[7.5px] font-bold text-amber-500 font-serif italic">Approuvé ✓</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer barcode/id simulation */}
                    <div className="border-t border-slate-800 pt-1 flex justify-between items-center text-[6px] font-mono text-slate-500">
                      <span>RÉGISTRE NATIONAL ID: {student.id.toUpperCase()}</span>
                      <span>CODE SECURE: {student.matricule.slice(-4)}-GEMA</span>
                    </div>

                  </div>
                </div>

              </div>

              {/* Print and Download Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/20"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer la Carte Scolaire</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alert("💡 CONSEIL D'IMPRESSION :\n\nPour de meilleurs résultats :\n1. Activez 'Graphiques d'arrière-plan' (Background graphics) dans les paramètres de votre navigateur.\n2. Désactivez les en-têtes et pieds de page.\n3. Choisissez une taille de papier personnalisée ou une mise en page portrait/paysage appropriée.");
                    window.print();
                  }}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-100 rounded-xl transition font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <span>Aide d'impression</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCardStudent(null)}
                  className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 rounded-xl transition font-medium text-xs cursor-pointer"
                >
                  Fermer
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {showQrScanner && (() => {
        return (
          <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative space-y-6 text-white font-sans">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-500/10 rounded-xl">
                    <QrCode className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Scanner QR Code GEMA</h3>
                    <p className="text-[10px] text-slate-400">Vérification instantanée des cartes scolaires d'élèves</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrScanner(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-xl transition text-slate-400 hover:text-slate-200 cursor-pointer text-xs font-mono"
                >
                  Fermer
                </button>
              </div>

              {/* Main Area */}
              {!scannedStudentData ? (
                // CAMERA/SCANNING STATE
                <div className="space-y-4">
                  <div className="flex flex-col items-center justify-center">
                    {/* Viewport container */}
                    <div className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden bg-slate-950 border-2 border-indigo-500/30 shadow-inner flex flex-col items-center justify-center">
                      
                      {/* Scanning overlay frame/glowing lines */}
                      <div className="absolute inset-4 border border-indigo-500/20 rounded-xl pointer-events-none z-10">
                        {/* Laser scan line animation */}
                        <div className="absolute left-0 right-0 h-0.5 bg-indigo-400 shadow-[0_0_10px_#818cf8] animate-[bounce_3s_infinite]" />
                        
                        {/* Corner markers */}
                        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-indigo-400" />
                        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-indigo-400" />
                        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-indigo-400" />
                        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-indigo-400" />
                      </div>

                      {/* Actual Html5Qrcode element */}
                      <div id="gema-qr-reader" className="w-full h-full object-cover [&_video]:object-cover" />
                    </div>

                    <div className="mt-3 text-center max-w-[400px]">
                      {scannerError ? (
                        <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl text-[11px] text-red-300">
                          {scannerError}
                        </div>
                      ) : (
                        <p className="text-xs text-indigo-300 font-medium animate-pulse flex items-center justify-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 animate-bounce" />
                          {scannerInfo || "Initialisation de la caméra..."}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* HIGH FIDELITY SIMULATION AREA (CRITICAL FAILSAFE FOR IFRAME SANDBOX) */}
                  <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
                    <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2">
                      <span className="text-indigo-400 text-xs font-black uppercase tracking-wider">⚡ Simulateur de Scan GEMA</span>
                      <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">IDÉAL POUR L'APERÇU</span>
                    </div>
                    <p className="text-[10.5px] text-slate-400 leading-normal">
                      Les navigateurs bloquent parfois l'accès caméra dans les bacs à sable d'iframe. Utilisez ce simulateur pour tester instantanément le décodeur de cartes scolaires avec les élèves existants de la base de données.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        className="flex-1 bg-slate-900 border border-slate-800 text-xs rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                        value={scannerSimulateId}
                        onChange={(e) => setScannerSimulateId(e.target.value)}
                      >
                        {students.map(std => {
                          const sch = schools.find(s => s.id === std.schoolId);
                          return (
                            <option key={std.id} value={std.id}>
                              {std.lastName} {std.firstName} ({std.classLevel} • {sch ? sch.abbreviation : 'GEMA'})
                            </option>
                          );
                        })}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSimulateScan(scannerSimulateId)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Simuler le Scan</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                // VERIFIED / DECODED SUCCESS STATE
                <div className="space-y-6">
                  {/* Validation Banner */}
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center space-y-1">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 mb-1">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-black text-emerald-400 tracking-wider uppercase font-mono">CARTE SCOLAIRE CERTIFIÉE & VALIDÉE</h4>
                    <p className="text-[10px] text-slate-400">Cette identité correspond aux registres officiels validés de la Direction Provinciale du Maniema.</p>
                  </div>

                  {/* Student Card Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/80 p-4 border border-slate-800 rounded-2xl items-center">
                    
                    {/* Left Panel: Photo */}
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="w-24 aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
                        {scannedStudentData.photoUrl ? (
                          <img 
                            src={scannedStudentData.photoUrl} 
                            alt="Profil" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-3xl font-extrabold text-indigo-400">
                            {scannedStudentData.lastName[0]}{scannedStudentData.firstName[0]}
                          </span>
                        )}
                      </div>
                      <div className="text-center">
                        <div className="text-[7px] text-slate-500 uppercase font-mono">MATRICULE UNIQUE</div>
                        <div className="text-xs font-black text-amber-400 font-mono tracking-tight">{scannedStudentData.matricule}</div>
                      </div>
                    </div>

                    {/* Right Panel: Identity fields */}
                    <div className="sm:col-span-2 space-y-3 pl-2 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0">
                      <div className="grid grid-cols-1 gap-2 text-xs">
                        <div>
                          <div className="text-[8px] text-slate-500 font-mono uppercase">Élève Titulaire</div>
                          <div className="text-sm font-extrabold text-white tracking-wide uppercase">
                            {scannedStudentData.lastName} {scannedStudentData.postName || ''} {scannedStudentData.firstName}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-[8px] text-slate-500 font-mono uppercase">Classe d'études</div>
                            <div className="font-bold text-slate-200">{scannedStudentData.classLevel}</div>
                          </div>
                          <div>
                            <div className="text-[8px] text-slate-500 font-mono uppercase">Option d'étude</div>
                            <div className="font-bold text-amber-400">{scannedStudentData.option || 'Générale'}</div>
                          </div>
                        </div>

                        <div>
                          <div className="text-[8px] text-slate-500 font-mono uppercase">Établissement Scolaire</div>
                          <div className="font-bold text-slate-200 truncate">
                            {schools.find(s => s.id === scannedStudentData.schoolId)?.name || 'Établissement du Maniema'}
                          </div>
                          <div className="text-[8px] text-slate-500 font-mono mt-0.5">ID: {scannedStudentData.schoolId}</div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-2">
                          <div>
                            <div className="text-[8px] text-slate-500 font-mono uppercase">Année Scolaire</div>
                            <div className="font-bold text-indigo-300 font-mono">{scannedStudentData.schoolYear || '2025-2026'}</div>
                          </div>
                          <div>
                            <div className="text-[8px] text-slate-500 font-mono uppercase">Statut Caisse</div>
                            <span className="inline-block bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[8px] font-bold font-mono">
                              ACTIF ✓
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Actions inside verified state */}
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        // Close this scan modal and open the print modal for this student!
                        setShowQrScanner(false);
                        setSelectedCardStudent(scannedStudentData);
                      }}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/20"
                    >
                      <IdCard className="w-4 h-4" />
                      <span>Ouvrir & Imprimer la Carte</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setScannedStudentData(null);
                        setScannerError(null);
                        setScannerInfo("Veuillez patienter pendant le redémarrage...");
                      }}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl transition font-bold text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Scanner une autre carte</span>
                    </button>
                  </div>
                </div>
              )}

              {/* General footer controls */}
              <div className="flex items-center justify-between border-t border-slate-800 pt-4">
                <div className="text-[9px] text-slate-500 font-mono">
                  GEMA MOBILE SCAN SYSTEM v1.2
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrScanner(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 rounded-xl transition font-medium text-xs cursor-pointer"
                >
                  Fermer
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {showBatchCardModal && (() => {
        return (
          <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
            {/* Print Styles for the 10 Cards Sheet */}
            <style dangerouslySetInnerHTML={{ __html: `
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 10mm 10mm;
                }
                html, body {
                  background: white !important;
                  color: black !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                body * {
                  visibility: hidden !important;
                }
                #batch-cards-print-sheet, #batch-cards-print-sheet * {
                  visibility: visible !important;
                }
                #batch-cards-print-sheet {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 190mm !important;
                  margin: 0 !important;
                  padding: 0 !important;
                }
                .page-break {
                  page-break-after: always !important;
                  break-after: page !important;
                  display: block !important;
                  height: 0 !important;
                  margin: 0 !important;
                  padding: 0 !important;
                }
                .batch-print-grid {
                  display: grid !important;
                  grid-template-cols: repeat(2, 85.6mm) !important;
                  grid-template-rows: repeat(5, 53.98mm) !important;
                  gap: 4mm 6mm !important;
                  justify-content: center !important;
                  align-content: center !important;
                  width: 190mm !important;
                  height: 277mm !important;
                  page-break-inside: avoid !important;
                }
                .gema-card-body {
                  width: 85.6mm !important;
                  height: 53.98mm !important;
                  min-width: 85.6mm !important;
                  min-height: 53.98mm !important;
                  max-width: 85.6mm !important;
                  max-height: 53.98mm !important;
                  margin: 0 !important;
                  border: 2.5px solid #f59e0b !important;
                  border-radius: 4mm !important;
                  box-sizing: border-box !important;
                  background: linear-gradient(135deg, #020617, #0f172a, #1e1b4b) !important;
                  color: white !important;
                  display: flex !important;
                  flex-direction: column !important;
                  justify-content: space-between !important;
                  padding: 3mm !important;
                  page-break-inside: avoid !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                  position: relative !important;
                }
                .gema-card-body-back {
                  border: 2.5px solid #475569 !important;
                  background: #020617 !important;
                }
              }
            `}} />

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-5xl w-full shadow-2xl relative space-y-6 text-white font-sans max-h-[95vh] flex flex-col">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <Printer className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-100 uppercase tracking-wide">Planche d'Impression GEMA ({selectedBatchStudents.length} cartes)</h3>
                    <p className="text-[10px] text-slate-400">10 cartes sur une page portrait. Page 1 : Recto • Page 2 : Verso (Miroir de duplexage)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBatchCardModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-xl transition text-slate-400 hover:text-slate-200 cursor-pointer text-xs font-mono"
                >
                  Fermer [ESC]
                </button>
              </div>

              {/* Scrollable Preview Screen (Interactive) */}
              <div className="flex-1 overflow-y-auto space-y-8 p-4 bg-slate-950 rounded-2xl border border-slate-800">
                
                {/* PAGE 1 RECTO PREVIEW */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-amber-400 tracking-wider uppercase flex items-center gap-1.5">
                    <span>🪪 PAGE 1 : RECTO (10 emplacements - Disposition Portrait)</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto p-4 bg-slate-900/60 rounded-xl border border-slate-800 justify-items-center">
                    {Array.from({ length: 10 }).map((_, slotIdx) => {
                      const hasStudent = slotIdx < selectedBatchStudents.length;
                      const studentId = hasStudent ? selectedBatchStudents[slotIdx] : null;
                      const student = studentId ? students.find(x => x.id === studentId) : null;

                      if (!student) {
                        return (
                          <div key={`recto-empty-${slotIdx}`} className="w-full aspect-[1.58] max-w-[340px] border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-slate-700 text-xs font-mono uppercase">
                            Emplacement {slotIdx + 1} Libre
                          </div>
                        );
                      }

                      const school = schools.find(sch => sch.id === student.schoolId);
                      const schoolName = school ? school.name : "ÉTABLISSEMENT DU MANIEMA";
                      const schoolAbbr = school ? school.abbreviation : "GEMA";
                      const schoolYearStr = student.schoolYear || "2025-2026";

                      return (
                        <div key={`recto-${student.id}`} className="w-full aspect-[1.58] max-w-[340px] bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border-2 border-amber-500 rounded-2xl relative overflow-hidden p-3 flex flex-col justify-between text-white">
                          <div className="flex items-center gap-1.5 border-b border-slate-850 pb-1 shrink-0">
                            <span className="text-[6.5px] font-black tracking-widest text-amber-400 font-mono">RDC • EPST MANIEMA</span>
                            <span className="text-[6.5px] text-slate-400 uppercase font-mono font-black ml-auto">CARTE SCOLAIRE</span>
                          </div>

                          <div className="flex gap-2 my-1 items-stretch flex-1">
                            <div className="flex flex-col items-center justify-between shrink-0 w-20 bg-slate-950/80 p-1 border border-slate-800 rounded-lg">
                              <div className="w-full aspect-square rounded-md overflow-hidden bg-slate-900 flex items-center justify-center relative border border-slate-800">
                                {student.photoUrl ? (
                                  <img src={student.photoUrl} alt="Profil" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <span className="text-xs font-bold text-indigo-400">{student.lastName[0]}{student.firstName[0]}</span>
                                )}
                              </div>
                              <span className="text-[7px] font-black text-amber-400 font-mono tracking-tighter truncate w-full text-center leading-none mt-1">{student.matricule}</span>
                            </div>

                            <div className="flex-1 flex flex-col justify-between pl-1">
                              <div>
                                <span className="inline-block bg-amber-500 text-slate-950 px-1 py-0.2 rounded text-[5px] font-black uppercase mb-1">ÉLÈVE</span>
                                <div className="text-[8px] font-black text-slate-100 leading-tight uppercase truncate">{student.lastName} {student.firstName}</div>
                                <div className="text-[6.5px] text-slate-400 leading-tight mt-0.5 font-mono">Classe: <span className="text-slate-200 font-bold">{student.classLevel}</span></div>
                                <div className="text-[6.5px] text-slate-400 leading-tight font-mono">Option: <span className="text-amber-400 font-bold">{student.option || 'Générale'}</span></div>
                              </div>
                              <div className="border-t border-slate-800/60 pt-0.5 flex justify-between items-center text-[5.5px]">
                                <span className="text-indigo-300 font-mono">{schoolYearStr}</span>
                                <span className="text-emerald-400 font-mono font-bold">GEMA SECURE</span>
                              </div>
                            </div>
                          </div>

                          <div className="bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded text-[6px] font-black uppercase tracking-wider truncate text-center shrink-0">
                            🏫 {schoolName}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* PAGE 2 VERSO PREVIEW */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-indigo-400 tracking-wider uppercase flex items-center gap-1.5">
                    <span>🛡️ PAGE 2 : VERSO (Disposition Miroir pour impression recto-verso)</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto p-4 bg-slate-900/60 rounded-xl border border-slate-800 justify-items-center">
                    {Array.from({ length: 10 }).map((_, slotIdx) => {
                      // Mirroring formula for horizontal flip duplex
                      const mirroredIdx = slotIdx % 2 === 0 ? slotIdx + 1 : slotIdx - 1;
                      const hasStudent = mirroredIdx < selectedBatchStudents.length;
                      const studentId = hasStudent ? selectedBatchStudents[mirroredIdx] : null;
                      const student = studentId ? students.find(x => x.id === studentId) : null;

                      if (!student) {
                        return (
                          <div key={`verso-empty-${slotIdx}`} className="w-full aspect-[1.58] max-w-[340px] border border-dashed border-slate-800/40 rounded-2xl flex items-center justify-center text-slate-800 text-xs font-mono uppercase">
                            Emplacement {slotIdx + 1} Libre
                          </div>
                        );
                      }

                      const school = schools.find(sch => sch.id === student.schoolId);
                      const schoolAbbr = school ? school.abbreviation : "GEMA";
                      const schoolYearStr = student.schoolYear || "2025-2026";
                      
                      const qrContent = `REGISTRE EDUCATIF DU MANIEMA (GEMA)
--------------------------------------
ID ELEVE: ${student.id}
MATRICULE: ${student.matricule}
NOM: ${student.lastName}
POST-NOM: ${student.postName || ''}
PRENOM: ${student.firstName}
GENRE: ${student.sex === 'M' ? 'Masculin' : 'Feminin'}
CLASSE: ${student.classLevel}
OPTION: ${student.option || 'Generale'}
ECOLE: ${school ? school.name : "GEMA"}
ID ECOLE: ${student.schoolId}
ANNEE SCOLAIRE: ${schoolYearStr}
STATUT: CERTIFIE & VALIDE PAR LA PREFECTURE`;
                      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrContent)}`;

                      return (
                        <div key={`verso-${student.id}`} className="w-full aspect-[1.58] max-w-[340px] bg-slate-950 border-2 border-slate-800 rounded-2xl relative overflow-hidden p-3 flex flex-col justify-between text-white">
                          <div className="text-center pb-1 border-b border-slate-850 shrink-0">
                            <span className="text-[6.5px] font-bold text-slate-300 font-mono block">MINISTÈRE DE L'EPST MANIEMA</span>
                          </div>

                          <div className="flex gap-2 items-center my-1.5 flex-1">
                            <div className="shrink-0 w-16 h-16 bg-white p-0.5 rounded-lg flex items-center justify-center">
                              <img src={qrCodeUrl} alt="QR" className="w-full h-full object-contain" />
                            </div>

                            <div className="flex-1 flex flex-col justify-between h-full py-0.5">
                              <div className="text-[4.5px] text-slate-400 leading-normal">
                                Cette carte d'identité scolaire est officielle et obligatoire pour l'accès aux examens provinciaux et au contrôle académique de la province du Maniema.
                              </div>
                              <div className="bg-amber-500/5 border border-amber-500/10 rounded p-0.5 text-center mt-0.5">
                                <span className="text-[5.5px] font-black text-amber-400 block font-mono">LAISSEZ PASSER</span>
                              </div>
                            </div>
                          </div>

                          <div className="border-t border-slate-850 pt-1 flex justify-between items-center text-[5.5px] font-mono text-slate-500 shrink-0">
                            <span>REG: {student.id.slice(0,8).toUpperCase()}</span>
                            <span>CODE: {student.matricule.slice(-4)}-GEMA</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    alert("💡 CONSEILS D'IMPRESSION POUR PLANCHE DE 10 CARTES :\n\n1. Format du papier : A4, orientation PORTRAIT.\n2. Marges : 'Aucune' ou 'Par défaut' (assurez-vous d'activer l'option 'Graphiques d'arrière-plan' pour voir les couleurs sombres).\n3. Pour l'impression Recto-Verso (Duplex) : Sélectionnez 'Retourner sur le bord long' pour que les Rectos et Versos coïncident parfaitement !");
                    window.print();
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition font-black text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/20 animate-bounce"
                >
                  <Printer className="w-4 h-4" />
                  <span>Lancer l'Impression de la Planche</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alert("💡 CONSEILS POUR EXPORTER EN PDF :\n\n1. Dans la boîte de dialogue d'impression, changez la destination pour 'Enregistrer au format PDF'.\n2. Cochez l'option 'Graphiques d'arrière-plan' pour inclure les couleurs et styles des cartes GEMA.\n3. Cliquez sur Enregistrer.");
                    window.print();
                  }}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition font-black text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-rose-500/20"
                >
                  <FileText className="w-4 h-4" />
                  <span>Exporter en PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBatchStudents([]);
                    setShowBatchCardModal(false);
                  }}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl transition font-medium text-xs cursor-pointer"
                >
                  Vider la sélection & Fermer
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* PRINT-ONLY MASTER SHEET IN PORTRAIT */}
      <div id="batch-cards-print-sheet" className="hidden print:block">
        
        {/* PAGE 1 : RECTOS */}
        <div className="batch-print-grid">
          {Array.from({ length: 10 }).map((_, slotIdx) => {
            const hasStudent = slotIdx < selectedBatchStudents.length;
            const studentId = hasStudent ? selectedBatchStudents[slotIdx] : null;
            const student = studentId ? students.find(x => x.id === studentId) : null;

            if (!student) {
              return <div key={`print-recto-empty-${slotIdx}`} style={{ width: '85.6mm', height: '53.98mm', visibility: 'hidden' }} />;
            }

            const school = schools.find(sch => sch.id === student.schoolId);
            const schoolName = school ? school.name : "ÉTABLISSEMENT DU MANIEMA";
            const schoolAbbr = school ? school.abbreviation : "GEMA";
            const schoolYearStr = student.schoolYear || "2025-2026";

            return (
              <div key={`print-recto-${student.id}`} className="gema-card-body">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-1" style={{ borderBottom: '1px solid #1e293b' }}>
                  <div className="w-6 h-6 rounded bg-indigo-900/60 flex items-center justify-center border border-amber-500/50 text-[6px] font-bold text-amber-400">
                    RDC
                  </div>
                  <div className="min-w-0 flex-1 leading-none">
                    <div className="text-[5px] font-black tracking-wider text-amber-400 uppercase font-mono">République Démocratique du Congo</div>
                    <div className="text-[5px] font-black text-white uppercase font-mono">CARTE SCOLAIRE NATIONALE</div>
                  </div>
                </div>

                <div className="flex gap-2 my-1 items-stretch flex-1">
                  <div className="flex flex-col items-center justify-between shrink-0 w-16 bg-slate-950 p-1 border border-slate-800 rounded-lg">
                    <div className="w-full aspect-square rounded overflow-hidden bg-slate-900 flex items-center justify-center relative border border-slate-800">
                      {student.photoUrl ? (
                        <img src={student.photoUrl} alt="P" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="text-[9px] font-bold text-indigo-400">{student.lastName[0]}</span>
                      )}
                    </div>
                    <div className="text-[6px] font-black text-amber-400 font-mono tracking-tighter text-center truncate leading-none w-full mt-0.5">{student.matricule}</div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between pl-1">
                    <div>
                      <div className="inline-block bg-amber-500 text-slate-950 px-1 py-0.2 rounded text-[4.5px] font-black uppercase mb-0.5">ÉLÈVE</div>
                      <div className="text-[8px] font-black text-slate-100 tracking-tight leading-none uppercase truncate">{student.lastName} {student.firstName}</div>
                      <div className="text-[6px] text-slate-400 font-mono mt-0.5">CLASSE: <span className="text-slate-200 font-bold">{student.classLevel}</span></div>
                      <div className="text-[6px] text-slate-400 font-mono">OPTION: <span className="text-amber-400 font-bold">{student.option || 'Générale'}</span></div>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800/60 pt-0.5 mt-0.5 text-[5px] font-mono leading-none">
                      <span className="text-indigo-300">{schoolYearStr}</span>
                      <span className="text-emerald-400 font-bold">GEMA SECURE</span>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-500 text-slate-950 px-1 py-0.5 rounded text-[5px] font-black uppercase truncate text-center">
                  🏫 {schoolName}
                </div>
              </div>
            );
          })}
        </div>

        {/* PAGE BREAK TO SEPARATE PAGES ON PRINT */}
        <div className="page-break" />

        {/* PAGE 2 : VERSOS */}
        <div className="batch-print-grid">
          {Array.from({ length: 10 }).map((_, slotIdx) => {
            // Mirroring formula for horizontal flip duplex
            const mirroredIdx = slotIdx % 2 === 0 ? slotIdx + 1 : slotIdx - 1;
            const hasStudent = mirroredIdx < selectedBatchStudents.length;
            const studentId = hasStudent ? selectedBatchStudents[mirroredIdx] : null;
            const student = studentId ? students.find(x => x.id === studentId) : null;

            if (!student) {
              return <div key={`print-verso-empty-${slotIdx}`} style={{ width: '85.6mm', height: '53.98mm', visibility: 'hidden' }} />;
            }

            const school = schools.find(sch => sch.id === student.schoolId);
            const schoolAbbr = school ? school.abbreviation : "GEMA";
            const schoolYearStr = student.schoolYear || "2025-2026";
            
            const qrContent = `REGISTRE EDUCATIF DU MANIEMA (GEMA)
--------------------------------------
ID ELEVE: ${student.id}
MATRICULE: ${student.matricule}
NOM: ${student.lastName}
POST-NOM: ${student.postName || ''}
PRENOM: ${student.firstName}
GENRE: ${student.sex === 'M' ? 'Masculin' : 'Feminin'}
CLASSE: ${student.classLevel}
OPTION: ${student.option || 'Generale'}
ECOLE: ${school ? school.name : "GEMA"}
ID ECOLE: ${student.schoolId}
ANNEE SCOLAIRE: ${schoolYearStr}
STATUT: CERTIFIE & VALIDE PAR LA PREFECTURE`;
            const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrContent)}`;

            return (
              <div key={`print-verso-${student.id}`} className="gema-card-body gema-card-body-back">
                <div className="text-center pb-0.5 border-b border-slate-800" style={{ borderBottom: '1px solid #1e293b' }}>
                  <div className="text-[6px] font-bold text-slate-300 tracking-wider uppercase font-mono">MINISTÈRE DE L'EPST MANIEMA</div>
                </div>

                <div className="flex gap-2 items-center my-1 flex-1">
                  <div className="shrink-0 w-14 h-14 bg-white p-0.5 rounded flex items-center justify-center">
                    <img src={qrCodeUrl} alt="QR" className="w-full h-full object-contain" />
                  </div>

                  <div className="flex-1 flex flex-col justify-between h-full py-0.5 text-[4px] leading-tight text-slate-400">
                    <div>
                      Cette carte d'identité scolaire est officielle et obligatoire pour l'accès aux examens provinciaux et au contrôle académique de la province du Maniema.
                    </div>
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded p-0.5 text-center mt-0.5">
                      <span className="text-[5px] font-black text-amber-400 block font-mono">LAISSEZ PASSER</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-0.5 flex justify-between items-center text-[4.5px] font-mono text-slate-500">
                  <span>REGISTRE NATIONAL ID: {student.id.toUpperCase().slice(0, 8)}</span>
                  <span>CODE SECURE: {student.matricule.slice(-4)}-GEMA</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
