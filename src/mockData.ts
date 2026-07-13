import { 
  School, Student, Teacher, Course, Grade, SystemNotification,
  Personnel, SchoolFeeConfig, FinancialTransaction, OnlineRegistration, 
  Message, DisciplinaryRecord, CourseExam, UserRole, Inspector, LoginLog, SchoolObjective,
  ModificationLog, SalaryCategoryConfig, SalaryPayment, TrashItem
} from './types';

// Initial Schools
export const INITIAL_SCHOOLS: School[] = [
  {
    id: 'scl-3',
    name: 'Complexe Scolaire Mapon',
    abbreviation: 'C.S.M',
    address: 'Boulevard Mapon, Quartier Académique, Kindu, Maniema',
    phone: '+243 854 321 098',
    email: 'info@csmapon.org',
    options: ['Commerciale et Gestion', 'Secrétariat', 'Sciences Infirmières'],
    directorName: 'M. Polycarpe Ramazani',
    directorMatricule: 'CMSM-DIR-001',
    directorPassword: 'password123',
    isBlocked: false,
    createdAt: '2024-09-01',
    logoUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=120'
  }
];

// Initial Staff/Personnel of Collège des Anges ('scl-1')
export const INITIAL_PERSONNEL: Personnel[] = [
  {
    id: 'pers-1',
    matricule: 'CSJK-DIR-001',
    password: 'password123',
    fullName: 'Abbé Joseph Kitenge',
    sex: 'Homme',
    role: 'DIRECTEUR',
    phone: '+243 812 345 678',
    email: 'contact@collegedesanges.org',
    birthDate: '1975-04-12',
    birthPlace: 'Kasongo',
    address: 'Paroisse St-Esprit, Kindu',
    studyLevel: 'Licence en Théologie et Gestion Scolaire',
    domain: 'Lettres & Sciences Humaines',
    hireDate: '2018-09-01',
    seniorityYears: 8,
    diplomaDate: '1999-07-15',
    civilState: 'Célibataire',
    photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  },
  {
    id: 'pers-2',
    matricule: 'CSJK-DET-001',
    password: 'password123',
    fullName: 'Prof. Mathieu Kisoni Kasiba',
    sex: 'Homme',
    role: 'DIRECTEUR_ETUDES',
    phone: '+243 821 990 123',
    email: 'mathieu.kisoni@collegedesanges.org',
    birthDate: '1980-11-22',
    birthPlace: 'Kindu',
    address: 'Q. Kasuku, Rue des Manguiers',
    studyLevel: 'Licencié en Sciences de l\'Éducation',
    domain: 'Math-Physique',
    hireDate: '2019-10-15',
    seniorityYears: 7,
    diplomaDate: '2004-10-10',
    civilState: 'Marié(e)',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  },
  {
    id: 'pers-3',
    matricule: 'CSJK-FIN-001',
    password: 'password123',
    fullName: 'Mme Clarisse Zawadi Sifa',
    sex: 'Femme',
    role: 'FINANCIER',
    phone: '+243 855 001 982',
    email: 'financier@collegedesanges.org',
    birthDate: '1987-08-05',
    birthPlace: 'Kabambare',
    address: 'Q. Basoko, Av. de l\'Hôpital',
    studyLevel: 'Graduat en Sciences Commerciales',
    domain: 'Finances',
    hireDate: '2021-02-01',
    seniorityYears: 5,
    diplomaDate: '2010-07-20',
    civilState: 'Marié(e)',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  },
  {
    id: 'pers-4',
    matricule: 'CSJK-SEC-001',
    password: 'password123',
    fullName: 'M. Gaston Katende Kabenge',
    sex: 'Homme',
    role: 'SECRETAIRE',
    phone: '+243 990 882 114',
    email: 'gaston.katende@collegedesanges.org',
    birthDate: '1990-03-30',
    birthPlace: 'Kasongo',
    address: 'Q. Mikelenge, Route Nationale 31',
    studyLevel: 'Diplômé supérieur en Secrétariat de Direction',
    domain: 'Administration informatique',
    hireDate: '2021-09-01',
    seniorityYears: 5,
    diplomaDate: '2013-11-18',
    civilState: 'Marié(e)',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  },
  {
    id: 'pers-5',
    matricule: 'CSJK-ENS-001',
    password: 'demo123',
    fullName: 'Prof. Jean-Robert Amisi Mukandama',
    sex: 'Homme',
    role: 'ENSEIGNANT',
    phone: '+243 813 334 455',
    email: 'jr.amisi@gmail.com',
    birthDate: '1982-01-14',
    birthPlace: 'Lubutu',
    address: 'Av. du Fleuve, Kindu',
    studyLevel: 'Licence en Sciences Physiques',
    domain: 'Physique et Informatique',
    hireDate: '2015-09-01',
    seniorityYears: 11,
    diplomaDate: '2007-07-30',
    civilState: 'Marié(e)',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  },
  {
    id: 'pers-6',
    matricule: 'CSJK-DIS-001',
    password: 'password123',
    fullName: 'Frère Bruno Kimwanga Lusangi',
    sex: 'Homme',
    role: 'DISCIPLINAIRE',
    phone: '+243 897 452 110',
    email: 'discipline@stjosephkindu.org',
    birthDate: '1978-06-18',
    birthPlace: 'Kabambare',
    address: 'Mission Catholique, Kindu',
    studyLevel: 'Diplôme du Séminaire et Pédagogie',
    domain: 'Éducation Civique & Morale',
    hireDate: '2020-01-15',
    seniorityYears: 6,
    diplomaDate: '2001-10-05',
    civilState: 'Célibataire',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  },
  {
    id: 'pers-7',
    matricule: 'CSJK-PRO-001',
    password: 'password123',
    fullName: 'Papa Dieudonné Kabemba',
    sex: 'Homme',
    role: 'PROMOTEUR',
    phone: '+243 812 009 888',
    email: 'promoteur@stjosephkindu.org',
    birthDate: '1968-05-14',
    birthPlace: 'Kindu',
    address: 'Q. Plateau, Av. de l\'Espace',
    studyLevel: 'Licence en Politique Civique et Sciences Financières',
    domain: 'Administration & Affaires publiques',
    hireDate: '2015-01-10',
    seniorityYears: 11,
    diplomaDate: '1992-07-20',
    civilState: 'Marié(e)',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
    schoolId: 'scl-1',
    isBlocked: false
  }
];

// Initial Teachers mapped (partially overlapping with personnel for backward compatibility)
export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'tch-1',
    fullName: 'Prof. Jean-Robert Amisi Mukandama',
    phone: '+243 813 334 455',
    email: 'jr.amisi@gmail.com',
    schoolId: 'scl-1',
    assignedClasses: ['3ème Humanités Sciences', '4ème Humanités Sciences'],
    taughtCourses: ['Mathématiques', 'Physique'],
    matricule: 'CSJK-ENS-001',
    password: 'demo123'
  },
  {
    id: 'tch-2',
    fullName: 'Mme Marie-Claire Kakasingi Sifa',
    phone: '+243 993 456 123',
    email: 'mc.sifa@yahoo.fr',
    schoolId: 'scl-2',
    assignedClasses: ['3ème Humanités Littéraire', '4ème Humanités Pédagogie'],
    taughtCourses: ['Français', 'Anglais'],
    matricule: 'LYEK-ENS-001',
    password: 'password123'
  },
  {
    id: 'tch-3',
    fullName: 'M. Albert Ndjadi Lowaka',
    phone: '+243 850 987 654',
    email: 'albert.ndjadi@csmapon.org',
    schoolId: 'scl-3',
    assignedClasses: ['3ème Humanités Commerciale', '4ème Humanités Commerciale'],
    taughtCourses: ['Comptabilité', 'Économie'],
    matricule: 'CMSM-ENS-001',
    password: 'password123'
  }
];

// Standard School Courses setup
export const INITIAL_COURSES: Course[] = [
  // School 1 (CSJK) courses
  { id: 'crs-1', name: 'Mathématiques', coefficient: 100, classLevel: '3ème Humanités Sciences', schoolId: 'scl-1' },
  { id: 'crs-2', name: 'Physique', coefficient: 80, classLevel: '3ème Humanités Sciences', schoolId: 'scl-1' },
  { id: 'crs-3', name: 'Français', coefficient: 60, classLevel: '3ème Humanités Sciences', schoolId: 'scl-1' },
  { id: 'crs-4', name: 'Chimie', coefficient: 50, classLevel: '3ème Humanités Sciences', schoolId: 'scl-1' },
  { id: 'crs-5', name: 'Anglais', coefficient: 40, classLevel: '3ème Humanités Sciences', schoolId: 'scl-1' },

  // School 2 (LYEK) courses
  { id: 'crs-6', name: 'Français', coefficient: 100, classLevel: '3ème Humanités Littéraire', schoolId: 'scl-2' },
  { id: 'crs-7', name: 'Anglais', coefficient: 80, classLevel: '3ème Humanités Littéraire', schoolId: 'scl-2' },
  { id: 'crs-8', name: 'Histoire', coefficient: 60, classLevel: '3ème Humanités Littéraire', schoolId: 'scl-2' },
  { id: 'crs-9', name: 'Géographie', coefficient: 50, classLevel: '3ème Humanités Littéraire', schoolId: 'scl-2' },
  { id: 'crs-10', name: 'Mathématiques de Base', coefficient: 40, classLevel: '3ème Humanités Littéraire', schoolId: 'scl-2' }
];

// Initial Students
export const INITIAL_STUDENTS: Student[] = [
  // School 1 Students
  {
    id: 'std-1',
    matricule: 'GEMa-26-001',
    lastName: 'KABUNDI',
    postName: 'MULAMBA',
    firstName: 'Daniel',
    sex: 'M',
    birthDate: '2008-05-14',
    birthPlace: 'Kindu',
    classLevel: '3ème Humanités Sciences',
    schoolId: 'scl-1',
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
    parentName: 'Daniel Kabundi (Père)',
    parentPhone: '+243 813 445 900',
    parentEmail: 'daniel.kabundi@gmail.com',
    address: 'Q. Kasuku, Av. du Rail 14',
    registrationStatus: 'VALID'
  },
  {
    id: 'std-2',
    matricule: 'GEMa-26-002',
    lastName: 'AMISI',
    postName: 'SAIDI',
    firstName: 'Jean-Pierre',
    sex: 'M',
    birthDate: '2009-02-23',
    birthPlace: 'Kasongo',
    classLevel: '3ème Humanités Sciences',
    schoolId: 'scl-1',
    photoUrl: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&q=80&w=120',
    parentName: 'Saidi Jean-Paul',
    parentPhone: '+243 815 332 110',
    parentEmail: 'saidi.jp@gmail.com',
    address: 'Q. Mikelenge, de la Révolution',
    registrationStatus: 'VALID'
  },
  {
    id: 'std-3',
    matricule: 'GEMa-26-003',
    lastName: 'SIFA',
    postName: 'MWANAKASU',
    firstName: 'Placide',
    sex: 'F',
    birthDate: '2008-11-09',
    birthPlace: 'Kabambare',
    classLevel: '3ème Humanités Sciences',
    schoolId: 'scl-1',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    parentName: 'Sifa Mwanakasu',
    parentPhone: '+243 898 122 003',
    parentEmail: 'placide.sifa@outlook.com',
    address: 'Q. Basoko, Av. Kokolo',
    registrationStatus: 'VALID'
  },

  // School 2 Students
  {
    id: 'std-4',
    matricule: 'GEMa-26-004',
    lastName: 'REHANI',
    postName: 'SALIMA',
    firstName: 'Dorcas',
    sex: 'F',
    birthDate: '2009-07-12',
    birthPlace: 'Kindu',
    classLevel: '3ème Humanités Littéraire',
    schoolId: 'scl-2',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
    parentName: 'Rehani Lumona',
    parentPhone: '+243 998 775 110',
    parentEmail: 'rehani.l@mail.com',
    address: 'Q. Essey, Rue de l\'Eglise',
    registrationStatus: 'VALID'
  },
  {
    id: 'std-5',
    matricule: 'GEMa-26-005',
    lastName: 'MBUYU',
    postName: 'KAPINGA',
    firstName: 'Syntiche',
    sex: 'F',
    birthDate: '2007-12-30',
    birthPlace: 'Kasongo',
    classLevel: '3ème Humanités Littéraire',
    schoolId: 'scl-2',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120',
    parentName: 'Mbuyu Mukas',
    parentPhone: '+243 821 349 981',
    parentEmail: 'mbuyu.k@gmail.com',
    address: 'Q. Kasuku, Rue de l\'Hopital',
    registrationStatus: 'VALID'
  },
  {
    id: 'std-6',
    matricule: 'GEMa-26-006',
    lastName: 'LWAMBA',
    postName: 'NYEMBO',
    firstName: 'Grâce',
    sex: 'M',
    birthDate: '2008-04-18',
    birthPlace: 'Kabambare',
    classLevel: '3ème Humanités Littéraire',
    schoolId: 'scl-2',
    photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=120',
    parentName: 'Lwamba Nyembo (Père)',
    parentPhone: '+243 854 221 003',
    parentEmail: 'gracelwamba@yahoo.com',
    address: 'Q. Lwamba, Av. de l\'Indépendance 44',
    registrationStatus: 'VALID'
  }
];

// Initial Grades
export const INITIAL_GRADES: Grade[] = [
  // Daniel Kabundi points
  { id: 'grd-1', studentId: 'std-1', courseId: 'crs-1', marksObtained: 85, period: 'ANNUAL' }, 
  { id: 'grd-2', studentId: 'std-1', courseId: 'crs-2', marksObtained: 68, period: 'ANNUAL' }, 
  { id: 'grd-3', studentId: 'std-1', courseId: 'crs-3', marksObtained: 42, period: 'ANNUAL' }, 
  { id: 'grd-4', studentId: 'std-1', courseId: 'crs-4', marksObtained: 40, period: 'ANNUAL' }, 
  { id: 'grd-5', studentId: 'std-1', courseId: 'crs-5', marksObtained: 32, period: 'ANNUAL' }, 

  // Jean-Pierre Saidi points
  { id: 'grd-6', studentId: 'std-2', courseId: 'crs-1', marksObtained: 55, period: 'ANNUAL' },
  { id: 'grd-7', studentId: 'std-2', courseId: 'crs-2', marksObtained: 42, period: 'ANNUAL' },
  { id: 'grd-8', studentId: 'std-2', courseId: 'crs-3', marksObtained: 35, period: 'ANNUAL' },
  { id: 'grd-9', studentId: 'std-2', courseId: 'crs-4', marksObtained: 22, period: 'ANNUAL' },
  { id: 'grd-10', studentId: 'std-2', courseId: 'crs-5', marksObtained: 18, period: 'ANNUAL' },

  // Placide Sifa points
  { id: 'grd-11', studentId: 'std-3', courseId: 'crs-1', marksObtained: 40, period: 'ANNUAL' },
  { id: 'grd-12', studentId: 'std-3', courseId: 'crs-2', marksObtained: 30, period: 'ANNUAL' },
  { id: 'grd-13', studentId: 'std-3', courseId: 'crs-3', marksObtained: 28, period: 'ANNUAL' },
  { id: 'grd-14', studentId: 'std-3', courseId: 'crs-4', marksObtained: 18, period: 'ANNUAL' },
  { id: 'grd-15', studentId: 'std-3', courseId: 'crs-5', marksObtained: 15, period: 'ANNUAL' },

  // Dorcas Rehani points
  { id: 'grd-16', studentId: 'std-4', courseId: 'crs-6', marksObtained: 90, period: 'ANNUAL' },
  { id: 'grd-17', studentId: 'std-4', courseId: 'crs-7', marksObtained: 72, period: 'ANNUAL' },
  { id: 'grd-18', studentId: 'std-4', courseId: 'crs-8', marksObtained: 48, period: 'ANNUAL' },
  { id: 'grd-19', studentId: 'std-4', courseId: 'crs-9', marksObtained: 42, period: 'ANNUAL' },
  { id: 'grd-20', studentId: 'std-4', courseId: 'crs-10', marksObtained: 30, period: 'ANNUAL' },

  // Syntiche Kapinga points
  { id: 'grd-21', studentId: 'std-5', courseId: 'crs-6', marksObtained: 75, period: 'ANNUAL' },
  { id: 'grd-22', studentId: 'std-5', courseId: 'crs-7', marksObtained: 60, period: 'ANNUAL' },
  { id: 'grd-23', studentId: 'std-5', courseId: 'crs-8', marksObtained: 38, period: 'ANNUAL' },
  { id: 'grd-24', studentId: 'std-5', courseId: 'crs-9', marksObtained: 32, period: 'ANNUAL' },
  { id: 'grd-25', studentId: 'std-5', courseId: 'crs-10', marksObtained: 22, period: 'ANNUAL' },

  // Grâce Nyembo points
  { id: 'grd-26', studentId: 'std-6', courseId: 'crs-6', marksObtained: 48, period: 'ANNUAL' },
  { id: 'grd-27', studentId: 'std-6', courseId: 'crs-7', marksObtained: 40, period: 'ANNUAL' },
  { id: 'grd-28', studentId: 'std-6', courseId: 'crs-8', marksObtained: 30, period: 'ANNUAL' },
  { id: 'grd-29', studentId: 'std-6', courseId: 'crs-9', marksObtained: 25, period: 'ANNUAL' },
  { id: 'grd-30', studentId: 'std-6', courseId: 'crs-10', marksObtained: 15, period: 'ANNUAL' }
];

// Initial School Fees Configuration
export const DEFAULT_FEE_CONFIGS: SchoolFeeConfig[] = [
  { id: 'fc-1', schoolId: 'scl-1', type: 'Inscription', amount: 15 },
  { id: 'fc-2', schoolId: 'scl-1', type: 'Réinscription', amount: 10 },
  { id: 'fc-3', schoolId: 'scl-1', type: 'Minerval', amount: 80 },
  { id: 'fc-4', schoolId: 'scl-1', type: 'Examen', amount: 5 },
  { id: 'fc-5', schoolId: 'scl-1', type: 'Uniforme', amount: 12 },
  { id: 'fc-6', schoolId: 'scl-1', type: 'Transport', amount: 30 },
  { id: 'fc-7', schoolId: 'scl-1', type: 'Cantine', amount: 20 },
  
  { id: 'fc-8', schoolId: 'scl-2', type: 'Inscription', amount: 12 },
  { id: 'fc-9', schoolId: 'scl-2', type: 'Réinscription', amount: 8 },
  { id: 'fc-10', schoolId: 'scl-2', type: 'Minerval', amount: 75 }
];

// Initial Financial Transactions (Recettes & Dépenses)
export const INITIAL_TRANSACTIONS: FinancialTransaction[] = [
  {
    id: 'tx-1',
    schoolId: 'scl-1',
    studentId: 'std-1',
    type: 'RECETTE',
    feeType: 'Minerval',
    amount: 80,
    date: '2026-06-12',
    timestamp: '2026-06-12 09:30',
    emitter: 'Daniel Kabundi (Père)',
    receiver: 'Mme Clarisse Zawadi (Financier)',
    receiptNumber: 'REC-2026-001',
    status: 'Payé'
  },
  {
    id: 'tx-2',
    schoolId: 'scl-1',
    studentId: 'std-2',
    type: 'RECETTE',
    feeType: 'Minerval',
    amount: 50,
    date: '2026-06-11',
    timestamp: '2026-06-11 11:15',
    emitter: 'Saidi Jean-Paul',
    receiver: 'Mme Clarisse Zawadi (Financier)',
    receiptNumber: 'REC-2026-002',
    status: 'Acompte'
  },
  {
    id: 'tx-3',
    schoolId: 'scl-1',
    studentId: 'std-3',
    type: 'RECETTE',
    feeType: 'Inscription',
    amount: 15,
    date: '2026-06-12',
    timestamp: '2026-06-12 08:45',
    emitter: 'Sifa Mwanakasu',
    receiver: 'Mme Clarisse Zawadi (Financier)',
    receiptNumber: 'REC-2026-003',
    status: 'Payé'
  },
  {
    id: 'tx-4',
    schoolId: 'scl-1',
    type: 'DEPENSE',
    feeType: 'Fonctionnement',
    amount: 120,
    date: '2026-06-12',
    timestamp: '2026-06-12 14:00',
    emitter: 'Imprimerie du Centre Kindu',
    receiver: 'Mme Clarisse Zawadi (Financier)',
    receiptNumber: 'DEP-2026-001',
    status: 'Payé'
  },
  {
    id: 'tx-5',
    schoolId: 'scl-1',
    type: 'DEPENSE',
    feeType: 'Salaire',
    amount: 350,
    date: '2026-06-05',
    timestamp: '2026-06-05 16:30',
    emitter: 'Prof. Jean-Robert Amisi',
    receiver: 'Mme Clarisse Zawadi (Financier)',
    receiptNumber: 'DEP-2026-002',
    status: 'Payé'
  },
  // School 2 Transactions
  {
    id: 'tx-6',
    schoolId: 'scl-2',
    studentId: 'std-4',
    type: 'RECETTE',
    feeType: 'Minerval',
    amount: 75,
    date: '2026-06-12',
    timestamp: '2026-06-12 10:00',
    emitter: 'Rehani Lumona',
    receiver: 'Sœur Marie-Thérèse Mujinga',
    receiptNumber: 'REC-ELILA-01',
    status: 'Payé'
  }
];

// Initial Online Registrations & Re-registrations
export const INITIAL_REGISTRATIONS: OnlineRegistration[] = [
  {
    id: 'reg-1',
    schoolId: 'scl-1',
    studentLastName: 'MUTEBA',
    studentPostName: 'KASONGO',
    studentFirstName: 'Erick',
    sex: 'M',
    birthDate: '2009-08-20',
    birthPlace: 'Kasongo',
    classLevel: '3ème Humanités Sciences',
    parentName: 'Muteba Jean-Paul',
    parentPhone: '+243 814 990 120',
    parentEmail: 'mutebajp@gmail.com',
    registrationType: 'Inscription',
    paymentProof: 'Proof_BCDC_Trans_4459.jpg',
    status: 'EN_ATTENTE',
    createdAt: '2026-06-12 08:30'
  },
  {
    id: 'reg-2',
    schoolId: 'scl-1',
    studentLastName: 'KILONGO',
    studentPostName: 'SIFA',
    studentFirstName: 'Esther',
    sex: 'F',
    birthDate: '2010-01-15',
    birthPlace: 'Kindu',
    classLevel: '3ème Humanités Sciences',
    parentName: 'Kilongo Albert',
    parentPhone: '+243 999 443 210',
    parentEmail: 'kilongo.albert@yahoo.fr',
    registrationType: 'Réinscription',
    previousMatricule: 'GEMa-25-098',
    paymentProof: 'Proof_Mpesa_889104.png',
    status: 'VALIDE',
    createdAt: '2026-06-11 15:40'
  },
  {
    id: 'reg-3',
    schoolId: 'scl-1',
    studentLastName: 'KABUNDI',
    studentPostName: 'MUTAMBA',
    studentFirstName: 'Daniel',
    sex: 'M',
    birthDate: '2008-04-12',
    birthPlace: 'Kindu',
    classLevel: '4ème Humanités Pédagogie',
    parentName: 'Daniel Kabundi',
    parentPhone: '+243 813 445 900',
    parentEmail: 'daniel.kabundi@gmail.com',
    registrationType: 'Réinscription',
    previousMatricule: 'CSJK-ELEVE-001',
    paymentProof: 'Recu_Banque_Gema_55.jpg',
    status: 'VALIDE_SECRETAIRE',
    createdAt: '2026-06-16 11:20'
  }
];

// Initial Messages
export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    schoolId: 'scl-1',
    senderId: 'admin-main',
    senderName: 'Inspecteur Provincial Maniema',
    senderRole: 'Inspecteur Provincial',
    content: 'Chers Directeurs d\'établissements, veuillez vous assurer que l\'encodage des points de la P2 soit finalisé d\'ici la fin de la semaine.',
    timestamp: '2026-06-12 10:00'
  },
  {
    id: 'msg-2',
    schoolId: 'scl-1',
    senderId: 'CSJK-DIR-001',
    senderName: 'Abbé Joseph Kitenge',
    senderRole: 'Directeur / Préfet',
    content: 'Bien reçu Monsieur l\'Inspecteur. Notre Directeur de discipline et nos enseignants sont mobilisés.',
    timestamp: '2026-06-12 10:15'
  }
];

// Initial Disciplinary Records
export const INITIAL_DISCIPLINE_RECORDS: DisciplinaryRecord[] = [
  {
    id: 'disc-1',
    schoolId: 'scl-1',
    studentId: 'std-1',
    studentName: 'Daniel KABUNDI',
    className: '3ème Humanités Sciences',
    type: 'SANCTION',
    category: 'Observation',
    details: 'Bavardage répété en cours de Physique. Rappelé à l\'ordre.',
    reporter: 'Prof. Jean-Robert Amisi',
    date: '2026-06-11',
    timestamp: '2026-06-11 11:30'
  },
  {
    id: 'disc-2',
    schoolId: 'scl-1',
    studentId: 'std-2',
    studentName: 'Jean-Pierre AMISI',
    className: '3ème Humanités Sciences',
    type: 'RECOMPENSE',
    category: 'Encouragement',
    details: 'Excellente participation au Travail Pratique de Chimie.',
    reporter: 'Prof. Jean-Robert Amisi',
    date: '2026-06-12',
    timestamp: '2026-06-12 10:15'
  },
  {
    id: 'disc-3',
    schoolId: 'scl-1',
    studentId: 'std-1',
    studentName: 'Daniel KABUNDI',
    className: '3ème Humanités Sciences',
    type: 'ABSENCE',
    category: 'Absence',
    details: 'Absence non justifiée à la séance d\'éducation physique du matin.',
    reporter: 'Frère Bruno Kimwanga (Disciplinaire)',
    date: '2026-06-11',
    timestamp: '2026-06-11 08:30'
  }
];

// Initial Notifications
export const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif-1',
    title: 'Déploiement de la plateforme Maniema',
    content: 'La plateforme GEMa est opérationnelle pour la province du Maniema. Les inspections scolaires gèrent désormais les fiches en ligne.',
    type: 'ALERT',
    sender: 'Administrateur Principal',
    timestamp: '2026-06-11 08:30'
  },
  {
    id: 'notif-2',
    title: 'Diffusion des Notes de la Province du Maniema',
    content: 'L\'Inspecteur Provincial a autorisé l\'accès public en ligne aux bulletins scolaires.',
    type: 'SMS',
    sender: 'Inspecteur Provincial',
    timestamp: '2026-06-12 10:15'
  }
];

export const INITIAL_INSPECTORS: Inspector[] = [
  {
    id: 'ins-1',
    fullName: 'Adrien Lubumba Mukala',
    matricule: 'GEMa-INS-01',
    password: 'password123',
    jurisdiction: 'Inspection Principale de Kindu',
    phone: '+243 812 908 111',
    email: 'adrien@gema.cd'
  },
  {
    id: 'ins-2',
    fullName: 'Marie-Claire Mwamba',
    matricule: 'GEMa-INS-02',
    password: 'password123',
    jurisdiction: 'Pool Secondaire Pangi',
    phone: '+243 898 777 222',
    email: 'marieclaire@gema.cd'
  }
];

export const INITIAL_LOGIN_LOGS: LoginLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-06-14 12:45:10',
    username: 'admin@gema.cd',
    role: 'Inspecteur Provincial',
    ipAddress: '197.242.191.13',
    status: 'REUSSI'
  },
  {
    id: 'log-2',
    timestamp: '2026-06-14 11:32:04',
    username: 'CSJK-DIR-001',
    role: 'Directeur / Préfet',
    ipAddress: '197.242.191.50',
    status: 'REUSSI'
  },
  {
    id: 'log-3',
    timestamp: '2026-06-14 11:30:12',
    username: 'CSJK-DIR-001',
    role: 'Directeur / Préfet',
    ipAddress: '197.242.191.50',
    status: 'ECHOUE',
    details: 'Mots de passe incorrect saisi'
  },
  {
    id: 'log-4',
    timestamp: '2026-06-14 10:15:22',
    username: 'jean.kabange@gema.cd',
    role: 'Secrétaire du Collège des Anges',
    ipAddress: '197.242.190.22',
    status: 'REUSSI'
  },
  {
    id: 'log-5',
    timestamp: '2026-06-14 09:22:45',
    username: 'CSJK-ELEVE-002',
    role: 'Parent / Élève',
    ipAddress: '41.243.12.89',
    status: 'REUSSI'
  },
  {
    id: 'log-6',
    timestamp: '2026-06-13 18:04:15',
    username: 'pirate_test@gema.cd',
    role: 'Tentative inconnue',
    ipAddress: '185.220.101.5',
    status: 'ECHOUE',
    details: 'Identifiant inexistant dans le registre'
  }
];

export const INITIAL_OBJECTIVES: SchoolObjective[] = [
  {
    id: 'obj-1',
    schoolId: 'scl-1',
    year: '2025-2026',
    targetSuccessRate: 75,
    targetMinEnrollment: 10,
    targetMinRevenue: 500,
    targetMaxAbsences: 5,
    notes: 'Priorité à la réussite en Sciences Physiques et régularité des frais.',
    status: 'EN_COURS'
  },
  {
    id: 'obj-2',
    schoolId: 'scl-2',
    year: '2025-2026',
    targetSuccessRate: 80,
    targetMinEnrollment: 15,
    targetMinRevenue: 800,
    targetMaxAbsences: 4,
    notes: 'Maintien de l\'excellence académique chez les filles du Lycée.',
    status: 'EN_COURS'
  }
];

export const INITIAL_MODIFICATION_LOGS: ModificationLog[] = [
  {
    id: 'log-1',
    targetId: 'std-2',
    targetType: 'STUDENT',
    targetName: 'Bilonda Kapinga Esther',
    changedBy: 'Abbé Joseph Kitenge',
    userRole: 'DIRECTEUR',
    changedField: 'Adresse d\'habitation',
    oldValue: 'Avenue du 30 Juillet, Kindu',
    newValue: 'Avenue de la Paix No 12, Kindu',
    date: '2026-06-15',
    timestamp: '15/06/2026 à 10:45'
  },
  {
    id: 'log-2',
    targetId: 'pers-1',
    targetType: 'PERSONNEL',
    targetName: 'Abbé Joseph Kitenge',
    changedBy: 'Abbé Joseph Kitenge',
    userRole: 'DIRECTEUR',
    changedField: 'Numéro de téléphone',
    oldValue: '+243 812 345 678',
    newValue: '+243 813 900 110',
    date: '2026-06-16',
    timestamp: '16/06/2026 à 14:20'
  },
  {
    id: 'log-3',
    targetId: 'std-3',
    targetType: 'STUDENT',
    targetName: 'Kapinga Jeanne',
    changedBy: 'Jeanne d\'Arc (Secrétaire)',
    userRole: 'SECRETAIRE',
    changedField: 'Responsables Parentaux',
    oldValue: 'Tuteur non spécifié',
    newValue: 'Marie-Thérèse Mujinga (Mère)',
    date: '2026-06-17',
    timestamp: '17/06/2026 à 09:12'
  }
];

export interface GEMaDatabase {
  schools: School[];
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  grades: Grade[];
  notifications: SystemNotification[];
  resultsPublished: boolean;
  superAdminPassword?: string;
  
  // Advanced variables
  personnel: Personnel[];
  feeConfigs: SchoolFeeConfig[];
  transactions: FinancialTransaction[];
  registrations: OnlineRegistration[];
  messages: Message[];
  disciplineRecords: DisciplinaryRecord[];
  inspectors: Inspector[];
  loginLogs: LoginLog[];
  objectives: SchoolObjective[];
  modificationLogs: ModificationLog[];
  salaryConfigs?: SalaryCategoryConfig[];
  salaryPayments?: SalaryPayment[];
  trash?: TrashItem[];
}

const STORAGE_KEY = 'gema_database_v3_teacher_all';

export function cleanCSJK<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') {
    return obj.replace(/CSJK-/g, 'CMSM-') as unknown as T;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => cleanCSJK(item)) as unknown as T;
  }
  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key of Object.keys(obj)) {
      newObj[key] = cleanCSJK((obj as any)[key]);
    }
    return newObj as T;
  }
  return obj;
}

export function getDatabase(): GEMaDatabase {
  let db: GEMaDatabase;
  const defaultSalaries = [
    { id: 'sal-1', schoolId: 'scl-3', category: 'Etranger', amount: 800 },
    { id: 'sal-2', schoolId: 'scl-3', category: 'Gradué', amount: 350 },
    { id: 'sal-3', schoolId: 'scl-3', category: 'Licencié', amount: 500 }
  ];

  if (typeof window === 'undefined') {
    db = {
      schools: INITIAL_SCHOOLS,
      students: INITIAL_STUDENTS.map(item => ({ ...item, schoolId: 'scl-3' })),
      teachers: INITIAL_TEACHERS.map(item => ({ ...item, schoolId: 'scl-3' })),
      courses: INITIAL_COURSES.map(item => ({ ...item, schoolId: 'scl-3' })),
      grades: INITIAL_GRADES,
      notifications: INITIAL_NOTIFICATIONS,
      resultsPublished: true,
      personnel: INITIAL_PERSONNEL.map(item => ({ ...item, schoolId: 'scl-3' })),
      feeConfigs: DEFAULT_FEE_CONFIGS.map(item => ({ ...item, schoolId: 'scl-3' })),
      transactions: INITIAL_TRANSACTIONS.map(item => ({ ...item, schoolId: 'scl-3' })),
      registrations: INITIAL_REGISTRATIONS.map(item => ({ ...item, schoolId: 'scl-3' })),
      messages: INITIAL_MESSAGES.map(item => ({ ...item, schoolId: 'scl-3' })),
      disciplineRecords: INITIAL_DISCIPLINE_RECORDS.map(item => ({ ...item, schoolId: 'scl-3' })),
      inspectors: INITIAL_INSPECTORS,
      loginLogs: INITIAL_LOGIN_LOGS,
      objectives: INITIAL_OBJECTIVES.map(item => ({ ...item, schoolId: 'scl-3' })),
      modificationLogs: INITIAL_MODIFICATION_LOGS,
      salaryConfigs: defaultSalaries,
      salaryPayments: [],
      superAdminPassword: 'superadmin123'
    };
  } else {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      db = {
        schools: INITIAL_SCHOOLS,
        students: INITIAL_STUDENTS.map(item => ({ ...item, schoolId: 'scl-3' })),
        teachers: INITIAL_TEACHERS.map(item => ({ ...item, schoolId: 'scl-3' })),
        courses: INITIAL_COURSES.map(item => ({ ...item, schoolId: 'scl-3' })),
        grades: INITIAL_GRADES,
        notifications: INITIAL_NOTIFICATIONS,
        resultsPublished: true,
        superAdminPassword: 'superadmin123',
        personnel: INITIAL_PERSONNEL.map(item => ({ ...item, schoolId: 'scl-3' })),
        feeConfigs: DEFAULT_FEE_CONFIGS.map(item => ({ ...item, schoolId: 'scl-3' })),
        transactions: INITIAL_TRANSACTIONS.map(item => ({ ...item, schoolId: 'scl-3' })),
        registrations: INITIAL_REGISTRATIONS.map(item => ({ ...item, schoolId: 'scl-3' })),
        messages: INITIAL_MESSAGES.map(item => ({ ...item, schoolId: 'scl-3' })),
        disciplineRecords: INITIAL_DISCIPLINE_RECORDS.map(item => ({ ...item, schoolId: 'scl-3' })),
        inspectors: INITIAL_INSPECTORS,
        loginLogs: INITIAL_LOGIN_LOGS,
        objectives: INITIAL_OBJECTIVES.map(item => ({ ...item, schoolId: 'scl-3' })),
        modificationLogs: INITIAL_MODIFICATION_LOGS,
        salaryConfigs: defaultSalaries,
        salaryPayments: []
      };
    } else {
      try {
        const parsed = JSON.parse(stored);
        db = {
          schools: parsed.schools || INITIAL_SCHOOLS,
          students: (parsed.students || INITIAL_STUDENTS).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          teachers: (parsed.teachers || INITIAL_TEACHERS).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          courses: (parsed.courses || INITIAL_COURSES).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          grades: parsed.grades || INITIAL_GRADES,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
          resultsPublished: parsed.resultsPublished !== undefined ? parsed.resultsPublished : true,
          superAdminPassword: parsed.superAdminPassword || 'superadmin123',
          personnel: (parsed.personnel || INITIAL_PERSONNEL).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          feeConfigs: (parsed.feeConfigs || DEFAULT_FEE_CONFIGS).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          transactions: (parsed.transactions || INITIAL_TRANSACTIONS).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          registrations: (parsed.registrations || INITIAL_REGISTRATIONS).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          messages: (parsed.messages || INITIAL_MESSAGES).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          disciplineRecords: (parsed.disciplineRecords || INITIAL_DISCIPLINE_RECORDS).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          inspectors: parsed.inspectors || INITIAL_INSPECTORS,
          loginLogs: parsed.loginLogs || INITIAL_LOGIN_LOGS,
          objectives: (parsed.objectives || INITIAL_OBJECTIVES).map((item: any) => ({ schoolId: item.schoolId || 'scl-3', ...item })),
          modificationLogs: parsed.modificationLogs || INITIAL_MODIFICATION_LOGS,
          salaryConfigs: parsed.salaryConfigs || defaultSalaries,
          salaryPayments: parsed.salaryPayments || [],
          trash: parsed.trash || []
        };
      } catch (e) {
        console.error('Error parsing advanced database, resetting to default', e);
        db = {
          schools: INITIAL_SCHOOLS,
          students: INITIAL_STUDENTS.map(item => ({ ...item, schoolId: 'scl-3' })),
          teachers: INITIAL_TEACHERS.map(item => ({ ...item, schoolId: 'scl-3' })),
          courses: INITIAL_COURSES.map(item => ({ ...item, schoolId: 'scl-3' })),
          grades: INITIAL_GRADES,
          notifications: INITIAL_NOTIFICATIONS,
          resultsPublished: true,
          personnel: INITIAL_PERSONNEL.map(item => ({ ...item, schoolId: 'scl-3' })),
          feeConfigs: DEFAULT_FEE_CONFIGS.map(item => ({ ...item, schoolId: 'scl-3' })),
          transactions: INITIAL_TRANSACTIONS.map(item => ({ ...item, schoolId: 'scl-3' })),
          registrations: INITIAL_REGISTRATIONS.map(item => ({ ...item, schoolId: 'scl-3' })),
          messages: INITIAL_MESSAGES.map(item => ({ ...item, schoolId: 'scl-3' })),
          disciplineRecords: INITIAL_DISCIPLINE_RECORDS.map(item => ({ ...item, schoolId: 'scl-3' })),
          inspectors: INITIAL_INSPECTORS,
          loginLogs: INITIAL_LOGIN_LOGS,
          objectives: INITIAL_OBJECTIVES.map(item => ({ ...item, schoolId: 'scl-3' })),
          modificationLogs: INITIAL_MODIFICATION_LOGS,
          salaryConfigs: defaultSalaries,
          salaryPayments: [],
          trash: []
        };
      }
    }
  }

  // Systematically rewrite database records so that all CSJK symbols are clean CMSM markers matching Mapon
  const cleanedDb = cleanCSJK(db);

  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedDb));
  }

  return cleanedDb;
}

export function saveDatabase(db: GEMaDatabase) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }
}

export function calculateStudentSuccess(student: Student, courses: Course[], grades: Grade[]) {
  const studentCourses = courses.filter(c => c.classLevel === student.classLevel && c.schoolId === student.schoolId);
  if (studentCourses.length === 0) return { totalPoints: 0, maxPoints: 0, percentage: 0, decision: 'Ajourné(e)' };

  let totalPoints = 0;
  let maxPoints = 0;

  studentCourses.forEach(course => {
    maxPoints += course.coefficient;
    const grade = grades.find(g => g.studentId === student.id && g.courseId === course.id);
    if (grade) {
      totalPoints += grade.marksObtained;
    }
  });

  const percentage = maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 0;
  const decision = percentage >= 50 ? 'Admis(e)' : 'Ajourné(e)';

  return {
    totalPoints,
    maxPoints,
    percentage: parseFloat(percentage.toFixed(1)),
    decision
  };
}

export function calculateStudentRank(
  studentId: string, 
  classLevel: string, 
  schoolId: string, 
  students: Student[], 
  courses: Course[], 
  grades: Grade[]
): { rank: number; totalInClass: number } {
  const classStudents = students.filter(s => s.classLevel === classLevel && s.schoolId === schoolId);
  const studentScores = classStudents.map(s => {
    const success = calculateStudentSuccess(s, courses, grades);
    return {
      studentId: s.id,
      percentage: success.percentage
    };
  });

  studentScores.sort((a, b) => b.percentage - a.percentage);
  const myIndex = studentScores.findIndex(s => s.studentId === studentId);
  return {
    rank: myIndex !== -1 ? myIndex + 1 : 0,
    totalInClass: classStudents.length
  };
}
