export type UserRole = 
  | 'ADMIN_PRINCIPAL' 
  | 'DIRECTEUR' 
  | 'DIRECTEUR_ETUDES' 
  | 'FINANCIER' 
  | 'SECRETAIRE' 
  | 'ENSEIGNANT' 
  | 'DISCIPLINAIRE' 
  | 'ELEVE_PARENT'
  | 'PROMOTEUR'
  | 'SUPER_ADMIN'
  | 'CONTROLEUR';

export interface School {
  id: string;
  name: string;
  abbreviation: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  options: string[]; // Options / Sections organized e.g. ["Sciences", "Commerciale", "Pédagogie"]
  directorName: string;
  directorMatricule?: string; // Generated director credentials
  directorPassword?: string;  // Generated director credentials
  isBlocked: boolean; // Main admin can block/unblock a school
  createdAt: string;
  gestion?: 'Officielle' | 'Privée' | 'Conventionnée';
  category?: 'Primaire' | 'Secondaire' | 'Mixte';
  classCount?: number;
  schoolYear?: string; // e.g. "2025-2026", "2026-2027"
  commune?: string;
  classes?: string[];
}

export interface Student {
  id: string;
  matricule: string;
  lastName: string;
  postName: string;
  firstName: string;
  sex: 'M' | 'F';
  birthDate: string;
  birthPlace?: string; // Added for secretary
  classLevel: string; // e.g., "7ème Année Secondary", "3ème Humanités Sciences"
  schoolId: string;
  photoUrl?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  address?: string; // Added for secretary
  registrationStatus?: 'VALID' | 'PENDING'; 
  password?: string; // Credentials field
  schoolYear?: string; // School academic year (e.g. "2025-2026")
  previousSchoolHistory?: string;
  classType?: string;
  option?: string;
  guardianFunction?: string;
  isBlocked?: boolean;
}

export interface Teacher {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  schoolId: string;
  assignedClasses: string[]; // e.g., ["7ème Année", "3ème Humanités"]
  taughtCourses: string[];    // e.g., ["Mathématiques", "Français"]
  matricule?: string;
  password?: string;
}

export interface Course {
  id: string;
  name: string;
  coefficient: number; // Coefficient/Maximum possible points (e.g. 100, 50, 40)
  classLevel: string;  // e.g. "7ème Année", "3ème Humanités"
  schoolId: string;    // If defined per school
  teacherId?: string;
  teacherName?: string;
  periodMax?: number;   // Pondération périodique (e.g. sur 10, 20)
  examMax?: number;     // Pondération examen (e.g. sur 20, 40)
}

export interface Grade {
  id: string;
  studentId: string;
  courseId: string;
  marksObtained: number; // Raw points scored out of the course coefficient
  period: 'P1' | 'P2' | 'EXAMEN' | 'ANNUAL'; // Period of academic year
}

export interface SystemNotification {
  id: string;
  title: string;
  content: string;
  type: 'ALERT' | 'SMS' | 'EMAIL';
  sender: string;
  timestamp: string;
  recipientId?: string;
}

export interface AdminStats {
  totalSchools: number;
  totalStudents: number;
  totalTeachers: number;
  overallSuccessRate: number; // out of 100
}

// ---------------------- ADVANCED GEMA EXPANSIONS ----------------------

export interface Personnel {
  id: string;
  matricule: string;
  password: string;
  fullName: string;
  sex: 'Homme' | 'Femme';
  role: 'DIRECTEUR' | 'DIRECTEUR_ETUDES' | 'FINANCIER' | 'SECRETAIRE' | 'ENSEIGNANT' | 'DISCIPLINAIRE' | 'ELEVE_PARENT' | 'PROMOTEUR' | 'SUPER_ADMIN' | 'CONTROLEUR';
  phone: string;
  email: string;
  birthDate: string;
  birthPlace: string;
  address: string;
  studyLevel: string;
  domain: string;
  university?: string; // added field
  diplomaYear?: string; // added field
  hireDate: string;
  seniorityYears: number;
  diplomaDate: string;
  civilState: 'Célibataire' | 'Marié(e)' | 'Divorcé(e)' | 'Veuf/Veuve';
  childrenCount?: number;
  documentUrl?: string; // Dossier PDF / image link
  photoUrl?: string; // Profile photo (modifiable)
  studentInCharge?: string; // Nom de l'élève en charge
  schoolId: string;
  isBlocked: boolean;
}

export interface SchoolFeeConfig {
  id: string;
  schoolId: string;
  type: 'Don' | 'Minerval' | 'Frais Technique' | 'Bulletin' | 'Examen' | 'Solidarité' | 'Riz' | 'Kit Uniforme' | 'Cantine' | 'TENAFP' | 'TENASOSP' | 'Dissertation' | "Examen d'Etat" | string;
  amount: number; // In USD or CDF
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface FinancialTransaction {
  id: string;
  schoolId: string;
  studentId?: string; // optional for global school expenses e.g. salary
  type: 'RECETTE' | 'DEPENSE';
  feeType: 'Don' | 'Minerval' | 'Frais Technique' | 'Bulletin' | 'Examen' | 'Solidarité' | 'Riz' | 'Kit Uniforme' | 'Cantine' | 'TENAFP' | 'TENASOSP' | 'Dissertation' | "Examen d'Etat" | string;
  amount: number;
  date: string; // YYYY-MM-DD
  timestamp: string; // Full date text
  emitter?: string; // Person paying / vendor receiving
  receiver: string; // Person recording
  receiptNumber?: string;
  status: 'Payé' | 'Acompte' | 'En attente';
  tranche?: string;
  mois?: string;
  approbationFinancier?: boolean;
  isPrinted?: boolean;
  isDeleted?: boolean;
  deletedAt?: string;
  description?: string;
}

export interface OnlineRegistration {
  id: string;
  schoolId: string;
  studentLastName: string;
  studentPostName: string;
  studentFirstName: string;
  sex: 'M' | 'F';
  birthDate: string;
  birthPlace: string;
  classLevel: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  registrationType: 'Inscription' | 'Réinscription';
  previousMatricule?: string; // For re-inscription
  paymentProof?: string; // Proof (simulated file name or amount)
  status: 'EN_ATTENTE' | 'VALIDE_SECRETAIRE' | 'VALIDE' | 'REJETE';
  createdAt: string;
  profilePhoto?: string;
  studentAddress?: string;
  previousSchoolHistory?: string;
  category?: 'Primaire' | 'Secondaire';
  classType?: string;
  option?: string;
  schoolGestion?: 'Officielle' | 'Privée' | 'Conventionnée';
  guardianFunction?: string;
  previousBulletins?: string;
  schoolYear?: string; // added field e.g. "2025-2026"
}

export interface Message {
  id: string;
  schoolId: string;
  senderId: string;
  senderName: string;
  senderRole: string; // badge text e.g. "Secrétaire"
  content: string;
  voiceUrl?: string; // Audio base64 / audio simulation url if there is a recording
  voiceDuration?: number; // duration in seconds
  timestamp: string; // Date & Time string
  recipientId?: string; // Target user or role id
  recipientName?: string; // Target user name or label
  recipientRole?: string; // Target role name
  attachments?: { name: string; url: string; size: string; type: string }[];
}

export interface DisciplinaryRecord {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  className: string;
  type: 'ABSENCE' | 'RETARD' | 'SANCTION' | 'RECOMPENSE';
  category: 
    | 'Observation' | 'Avertissement' | 'Blâme' | 'Suspension' | 'Exclusion'
    | 'Félicitations' | 'Diplôme d\'honneur' | 'Encouragement' | 'Absence' | 'Retard';
  details: string; // Motif
  reporter: string; // E.g. "M. Kabange (Disciplinaire)"
  date: string; // "YYYY-MM-DD"
  timestamp: string;
}

export interface CourseExam {
  id: string;
  schoolId: string;
  courseId: string;
  className: string;
  term: 'P1' | 'P2' | 'EXAMEN';
  date: string;
  status: 'PLANIFIE' | 'PASSE';
}

export interface Inspector {
  id: string;
  fullName: string;
  matricule: string;
  password: string;
  jurisdiction: string;
  phone: string;
  email: string;
  accreditation?: string;
}

export interface LoginLog {
  id: string;
  timestamp: string;
  username: string; // can be matricule, email, or name
  role: string;
  ipAddress: string;
  status: 'REUSSI' | 'ECHOUE';
  details?: string;
}

export interface SchoolObjective {
  id: string;
  schoolId: string;
  year: string; // Year of objectives, e.g., "2025-2026"
  targetSuccessRate: number; // e.g., 75 (%)
  targetMinEnrollment: number; // Minimum students enrolled
  targetMinRevenue: number; // Financial objective in USD
  targetMaxAbsences: number; // Limit of student absences
  notes?: string;
  status: 'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT';
}

export interface ModificationLog {
  id: string;
  targetId: string;     // The id of the student or personnel profile modified
  targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL';
  targetName: string;   // Name of the modified student/personnel
  changedBy: string;    // Name of the user who did the modification (e.g. "Directeur Abbé Joseph", "Jeanne (Secrétaire)")
  userRole: string;     // Role of the user who did the modification
  changedField: string; // The fields changed (e.g., "Adresse, Téléphone, Photo")
  date: string;         // YYYY-MM-DD
  timestamp: string;    // Time detail
  oldValue?: string;
  newValue?: string;
}

export interface SalaryCategoryConfig {
  id: string;
  schoolId: string;
  category: 'Etranger' | 'Gradué' | 'Licencié' | string;
  amount: number; // Configured base salary amount
}

export interface SalaryPayment {
  id: string;
  schoolId: string;
  personnelId: string;
  personnelName: string;
  category: 'Etranger' | 'Gradué' | 'Licencié' | string;
  baseSalary: number;
  supplementaryHours: number; // or Primaire / Heures supp
  gratification: number;
  advantages: number; // Avantages sociaux légaux
  qpo: number; // Cotisation ouvrière QPO
  ipr: number; // Impôt professionnel IPR
  advance: number; // Avance sur salaire
  netToPay: number; // base + supp + grat + adv - qpo - ipr - adv
  date: string; // YYYY-MM-DD
  timestamp: string;
  employerSignature: string;
  employeeSignature: string;
  isDeleted?: boolean;
  deletedAt?: string;
  employeeSignature_?: string;
}

export interface TrashItem {
  id: string;
  originalId: string;
  type: 'SCHOOL' | 'STUDENT' | 'TEACHER' | 'PERSONNEL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE';
  name: string;
  deletedBy: string;
  deletedAt: string;
  data: any;
}

export function getSchoolClasses(school: School | undefined): string[] {
  if (!school) {
    return ['7ème EB', '8ème EB', '1ère Humanités', '2ème Humanités', '3ème Humanités', '4ème Humanités'];
  }
  if (school.category === 'Mixte') {
    return [
      '1ère Année Primaire',
      '2ème Année Primaire',
      '3ème Année Primaire',
      '4ème Année Primaire',
      '5ème Année Primaire',
      '6ème Année Primaire',
      '7ème EB',
      '8ème EB',
      '1ère Humanités',
      '2ème Humanités',
      '3ème Humanités',
      '4ème Humanités'
    ];
  }
  if (school.category === 'Primaire') {
    return [
      '1ère Année Primaire',
      '2ème Année Primaire',
      '3ème Année Primaire',
      '4ème Année Primaire',
      '5ème Année Primaire',
      '6ème Année Primaire'
    ];
  }
  return school.classes && school.classes.length > 0
    ? school.classes
    : ['7ème EB', '8ème EB', '1ère Humanités', '2ème Humanités', '3ème Humanités', '4ème Humanités'];
}






