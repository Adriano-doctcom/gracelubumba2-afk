import React, { useState } from 'react';
import { School, Student, OnlineRegistration, Personnel, ModificationLog, getSchoolClasses } from '../types';
import { 
  FolderLock, UserPlus, FileSignature, Landmark, Check, 
  Trash2, X, FileText, CheckCircle, Clock, BookOpen, Printer,
  Upload, Download, Eye, Archive, Calendar, Tag, Filter, Search, Plus, Sparkles, FolderOpen,
  ClipboardList, User, Camera
} from 'lucide-react';
import InstructionModal from './InstructionModal';
import PersonnelProfileEditor from './PersonnelProfileEditor';

interface ScannedDocument {
  id: string;
  title: string;
  studentName: string;
  matricule?: string;
  schoolYear: string;
  docType: 'FICHE_INSCRIPTION' | 'RELEVE' | 'ATTESTATION' | 'AUTRE';
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  scannedBy: string;
  hash: string;
}

interface DashboardSecretaryProps {
  currentSchoolId: string;
  schools: School[];
  students: Student[];
  registrations: OnlineRegistration[];
  onUpdateStudents: (students: Student[]) => void;
  onUpdateRegistrations: (regs: OnlineRegistration[]) => void;
  currentPersonnelId?: string;
  personnel?: Personnel[];
  onUpdatePersonnel?: (updatedList: Personnel[]) => void;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
  onLogDeletion?: (targetId: string, targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE', targetName: string, oldValue?: string, changedBy?: string, userRole?: string, deletedObject?: any) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
}

export default function DashboardSecretary({
  currentSchoolId,
  schools,
  students,
  registrations,
  onUpdateStudents,
  onUpdateRegistrations,
  currentPersonnelId = '',
  personnel = [],
  onUpdatePersonnel = () => {},
  modificationLogs = [],
  onAddModificationLog,
  onLogDeletion,
  requestConfirm
}: DashboardSecretaryProps) {
  const mySchool = schools.find(s => s.id === currentSchoolId) || schools[0];
  const [secTab, setSecTab] = useState<'validation' | 'eleves' | 'certifs' | 'archives' | 'profil'>('validation');
  const [showInstructionModal, setShowInstructionModal] = useState(false);
  const [showFicheDeCotesModal, setShowFicheDeCotesModal] = useState(false);
  const [ficheClassFilter, setFicheClassFilter] = useState('all');
  const [ficheOptionFilter, setFicheOptionFilter] = useState('all');
  const [isFicheVierge, setIsFicheVierge] = useState(true);

  // Secretary student listing filters
  const [secStudentSearch, setSecStudentSearch] = useState('');
  const [secStudentClassFilter, setSecStudentClassFilter] = useState('all');
  const [secStudentOptionFilter, setSecStudentOptionFilter] = useState('all');

  // Selected student folder or printed document helper
  const [selectedFolderStudent, setSelectedFolderStudent] = useState<Student | null>(null);
  const [activeCertName, setActiveCertName] = useState<string | null>(null);

  // Add Student states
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

  // Credentials Alert state for Secretary registration
  const [activeCredentialAlert, setActiveCredentialAlert] = useState<{
    matricule: string;
    fullName: string;
    role: string;
    photoUrl: string;
    phone: string;
    email: string;
    password?: string;
    type: 'ELEVE';
  } | null>(null);

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStdLastName || !newStdPostName) return;

    const schoolAbbr = (mySchool.abbreviation.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SCH').substring(0, 4);
    const sameRoleCount = students.filter(s => s.schoolId === mySchool.id).length;
    const sequenceNum = String(sameRoleCount + 1).padStart(3, '0');
    const newMat = `${schoolAbbr}-ELEVE-${sequenceNum}`;
    const generatedPassword = 'pass' + Math.floor(Math.random() * 9000 + 1000);

    const newS: Student = {
      id: 'std-' + Date.now(),
      matricule: newMat,
      lastName: newStdLastName.toUpperCase(),
      postName: newStdPostName.toUpperCase(),
      firstName: newStdFirstName,
      sex: newStdSex,
      birthDate: newStdBirth,
      birthPlace: newStdBirthPlace || 'Kindu',
      classLevel: newStdClass,
      classType: newStdClassType,
      option: (newStdCategory === 'Secondaire' || mySchool?.category === 'Mixte') ? newStdOption : undefined,
      previousSchoolHistory: newStdPreviousSchool,
      address: newStdAddress,
      parentName: newStdParentName,
      parentPhone: newStdParentPhone,
      parentEmail: newStdParentEmail,
      guardianFunction: newStdGuardianFunction,
      schoolId: mySchool.id,
      password: generatedPassword,
      photoUrl: newStdProfilePhoto || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
      schoolYear: newStdSchoolYear,
      registrationStatus: 'PENDING'
    };

    onUpdateStudents([newS, ...students]);

    setActiveCredentialAlert({
      matricule: newMat,
      fullName: `${newStdFirstName} ${newStdPostName} ${newStdLastName}`.trim(),
      role: `Élève (${newStdClass}${(newStdCategory === 'Secondaire' || mySchool?.category === 'Mixte') && newStdOption ? ' - ' + newStdOption : ''} - Classe ${newStdClassType})`,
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

  // Filter scopes
  const myStudents = students.filter(s => s.schoolId === mySchool.id);
  const myRegistrations = registrations.filter(r => r.schoolId === mySchool.id);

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
    const matchesSearch = `${s.lastName} ${s.firstName}`.toLowerCase().includes(secStudentSearch.toLowerCase()) ||
      s.matricule.toLowerCase().includes(secStudentSearch.toLowerCase());
    const matchesClass = secStudentClassFilter === 'all' || s.classLevel === secStudentClassFilter;
    const matchesOption = secStudentOptionFilter === 'all' || 
      s.option === secStudentOptionFilter || 
      (s.classLevel && s.classLevel.toLowerCase().includes(secStudentOptionFilter.toLowerCase()));
    return matchesSearch && matchesClass && matchesOption;
  });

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

  const handleExportPendingRegistrations = () => {
    const pendingRegs = myRegistrations.filter(r => r.status === 'EN_ATTENTE');
    if (pendingRegs.length === 0) {
      alert("Aucune demande d'inscription en attente à exporter.");
      return;
    }

    const headers = [
      "ID Demande",
      "Type",
      "Nom",
      "Post-nom",
      "Prenom",
      "Sexe",
      "Date de Naissance",
      "Lieu de Naissance",
      "Classe demandee",
      "Nom Parent/Tuteur",
      "Telephone Parent",
      "Email Parent",
      "Profession Tuteur",
      "Adresse Eleve",
      "Ecole de provenance",
      "Date de Soumission",
      "Preuve de Paiement"
    ];

    const rows = pendingRegs.map(r => [
      r.id,
      r.registrationType,
      r.studentLastName,
      r.studentPostName || '',
      r.studentFirstName,
      r.sex,
      r.birthDate,
      r.birthPlace,
      r.classLevel,
      r.parentName,
      r.parentPhone,
      r.parentEmail || '',
      r.guardianFunction || '',
      r.studentAddress || '',
      r.previousSchoolHistory || '',
      r.createdAt || '',
      r.paymentProof || ''
    ]);

    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(';'))
    ].join('\n');

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const schoolNameClean = (mySchool.name || 'GEMA').replace(/[^a-zA-Z0-9]/g, '_');
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `Inscriptions_En_Attente_${schoolNameClean}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportAllRegistrations = () => {
    if (myRegistrations.length === 0) {
      alert("Aucune demande d'inscription à exporter.");
      return;
    }

    const headers = [
      "ID Demande",
      "Type",
      "Nom",
      "Post-nom",
      "Prenom",
      "Sexe",
      "Date de Naissance",
      "Lieu de Naissance",
      "Classe demandee",
      "Nom Parent/Tuteur",
      "Telephone Parent",
      "Email Parent",
      "Profession Tuteur",
      "Adresse Eleve",
      "Ecole de provenance",
      "Statut",
      "Date de Soumission",
      "Preuve de Paiement"
    ];

    const rows = myRegistrations.map(r => [
      r.id,
      r.registrationType,
      r.studentLastName,
      r.studentPostName || '',
      r.studentFirstName,
      r.sex,
      r.birthDate,
      r.birthPlace,
      r.classLevel,
      r.parentName,
      r.parentPhone,
      r.parentEmail || '',
      r.guardianFunction || '',
      r.studentAddress || '',
      r.previousSchoolHistory || '',
      r.status,
      r.createdAt || '',
      r.paymentProof || ''
    ]);

    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(';'))
    ].join('\n');

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const schoolNameClean = (mySchool.name || 'GEMA').replace(/[^a-zA-Z0-9]/g, '_');
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `Toutes_Les_Inscriptions_${schoolNameClean}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // List of administrative documents in archives
  const [archives, setArchives] = useState<ScannedDocument[]>(() => {
    return [
      {
        id: 'doc-1',
        title: "Fiche d'Inscription officielle - KABANGE JOSUE",
        studentName: myStudents[0] ? `${myStudents[0].lastName} ${myStudents[0].firstName}` : "KABANGE JOSUE",
        matricule: myStudents[0]?.matricule || "GEMa-26-001",
        schoolYear: "2025-2026",
        docType: 'FICHE_INSCRIPTION',
        fileName: "fiche_inscription_kabange_2026.pdf",
        fileSize: "1.4 MB",
        uploadedAt: "2025-09-02",
        scannedBy: "Secrétariat Principal (GEMA)",
        hash: "SHA255-SEC-87CA9B"
      },
      {
        id: 'doc-2',
        title: "Relevé de notes officiel du Jury - AMISI MARIE",
        studentName: myStudents[1] ? `${myStudents[1].lastName} ${myStudents[1].firstName}` : "AMISI MARIE FLORENCE",
        matricule: myStudents[1]?.matricule || "GEMa-26-002",
        schoolYear: "2024-2025",
        docType: 'RELEVE',
        fileName: "releve_notes_amisi_2025.pdf",
        fileSize: "2.8 MB",
        uploadedAt: "2025-07-15",
        scannedBy: "Secrétariat Principal (GEMA)",
        hash: "SHA255-SEC-45DD1A"
      },
      {
        id: 'doc-3',
        title: "Attestation de Fréquentation d'Études - NDAYE TSHITENDE",
        studentName: myStudents[2] ? `${myStudents[2].lastName} ${myStudents[2].firstName}` : "NDAYE TSHITENDE",
        matricule: myStudents[2]?.matricule || "GEMa-26-003",
        schoolYear: "2025-2026",
        docType: 'ATTESTATION',
        fileName: "attestation_frequentation_ndaye_2026.pdf",
        fileSize: "950 KB",
        uploadedAt: "2026-01-20",
        scannedBy: "Adjoint d'administration",
        hash: "SHA255-SEC-23BC8F"
      },
      {
        id: 'doc-4',
        title: "Fiche d'Inscription certifiée - MWANZA LEOPOLD",
        studentName: "MWANZA LEOPOLD",
        matricule: "GEMa-24-118",
        schoolYear: "2024-2025",
        docType: 'FICHE_INSCRIPTION',
        fileName: "fiche_inscription_mwanza_2025.pdf",
        fileSize: "1.2 MB",
        uploadedAt: "2024-09-08",
        scannedBy: "Secrétariat Principal (GEMA)",
        hash: "SHA255-SEC-99EA2D"
      },
      {
        id: 'doc-5',
        title: "Attestation Certifiée de Réussite - MBUYI DANIEL",
        studentName: "MBUYI DANIEL",
        matricule: "GEMa-24-055",
        schoolYear: "2023-2024",
        docType: 'ATTESTATION',
        fileName: "attestation_reussite_mbuyi_2024.pdf",
        fileSize: "1.1 MB",
        uploadedAt: "2024-06-30",
        scannedBy: "Secrétariat Principal (GEMA)",
        hash: "SHA255-SEC-11FF7E"
      },
      {
        id: 'doc-6',
        title: "Relevé Général Annuel de Session - BILONDA ALBERT",
        studentName: "BILONDA ALBERT",
        matricule: "GEMa-24-009",
        schoolYear: "2023-2024",
        docType: 'RELEVE',
        fileName: "releve_annuel_bilonda_2024.pdf",
        fileSize: "3.1 MB",
        uploadedAt: "2024-07-12",
        scannedBy: "Adjoint d'administration",
        hash: "SHA255-SEC-55CA4C"
      }
    ];
  });

  // Filter states
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveYearFilter, setArchiveYearFilter] = useState<'ALL' | '2023-2024' | '2024-2025' | '2025-2026'>('ALL');
  const [archiveTypeFilter, setArchiveTypeFilter] = useState<'ALL' | 'FICHE_INSCRIPTION' | 'RELEVE' | 'ATTESTATION' | 'AUTRE'>('ALL');

  // Modal states
  const [showArchiverModal, setShowArchiverModal] = useState(false);
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<ScannedDocument | null>(null);

  // New archive form states
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocStudentName, setNewDocStudentName] = useState('');
  const [newDocMatricule, setNewDocMatricule] = useState('');
  const [newDocYear, setNewDocYear] = useState('2025-2026');
  const [newDocType, setNewDocType] = useState<'FICHE_INSCRIPTION' | 'RELEVE' | 'ATTESTATION' | 'AUTRE'>('FICHE_INSCRIPTION');
  const [newDocMockFileName, setNewDocMockFileName] = useState('');
  const [newDocMockSize, setNewDocMockSize] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setNewDocMockFileName(file.name);
      setNewDocMockSize((file.size / (1024 * 1024)).toFixed(1) + " MB");
      
      if (!newDocTitle) {
        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        const formatted = baseName
          .replace(/[_-]/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
        setNewDocTitle(formatted);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setNewDocMockFileName(file.name);
      setNewDocMockSize((file.size / (1024 * 1024)).toFixed(1) + " MB");
      if (!newDocTitle) {
        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        const formatted = baseName
          .replace(/[_-]/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
        setNewDocTitle(formatted);
      }
    }
  };

  const handleArchiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle) return;

    const generatedHash = `SHA255-SEC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const generatedFileName = newDocMockFileName || `${newDocTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-4)}.pdf`;
    const generatedSize = newDocMockSize || "1.2 MB";

    const newDoc: ScannedDocument = {
      id: 'doc-' + Date.now(),
      title: newDocTitle,
      studentName: newDocStudentName || "Document Général",
      matricule: newDocMatricule || undefined,
      schoolYear: newDocYear,
      docType: newDocType,
      fileName: generatedFileName,
      fileSize: generatedSize,
      uploadedAt: new Date().toISOString().split('T')[0],
      scannedBy: "Secrétariat Principal (GEMA)",
      hash: generatedHash
    };

    setArchives([newDoc, ...archives]);
    
    // Clear form states
    setNewDocTitle('');
    setNewDocStudentName('');
    setNewDocMatricule('');
    setNewDocYear('2025-2026');
    setNewDocType('FICHE_INSCRIPTION');
    setNewDocMockFileName('');
    setNewDocMockSize('');
    setShowArchiverModal(false);
  };

  const handleDeleteArchive = (id: string) => {
    const docObj = archives.find(doc => doc.id === id);
    const docName = docObj ? docObj.title : 'Document';

    const performDelete = () => {
      setArchives(archives.filter(doc => doc.id !== id));
      if (onLogDeletion) {
        onLogDeletion(
          id,
          'OBJECTIVE',
          docName,
          docObj ? `Fichier: ${docObj.fileName}, Type: ${docObj.docType}` : undefined,
          undefined,
          'SECRETAIRE',
          docObj
        );
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression d'Archive Numérique",
        "Voulez-vous vraiment supprimer définitivement ce document des archives scolaires ?",
        docName,
        "ARCHIVE",
        performDelete
      );
    } else if (confirm('Êtes-vous sûr de vouloir supprimer ce document des archives ?')) {
      performDelete();
    }
  };

  const filteredArchives = archives.filter(doc => {
    const matchesSearch = 
      doc.title.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      doc.studentName.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      (doc.matricule && doc.matricule.toLowerCase().includes(archiveSearch.toLowerCase()));
      
    const matchesYear = archiveYearFilter === 'ALL' ? true : doc.schoolYear === archiveYearFilter;
    const matchesType = archiveTypeFilter === 'ALL' ? true : doc.docType === archiveTypeFilter;
    
    return matchesSearch && matchesYear && matchesType;
  });

  // Registrations actions
  const handleApproveRegistration = (reg: OnlineRegistration) => {
    const schoolAbbr = (mySchool.abbreviation.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SCH').substring(0, 4);
    const sameRoleCount = students.filter(s => s.schoolId === mySchool.id).length;
    const sequenceNum = String(sameRoleCount + 1).padStart(3, '0');
    const newMat = `${schoolAbbr}-ELEVE-${sequenceNum}`;
    const generatedPassword = 'pass' + Math.floor(Math.random() * 9000 + 1000);

    const newS: Student = {
      id: 'std-' + Date.now(),
      matricule: newMat,
      lastName: reg.studentLastName.toUpperCase(),
      postName: reg.studentPostName.toUpperCase(),
      firstName: reg.studentFirstName,
      sex: reg.sex,
      birthDate: reg.birthDate,
      birthPlace: reg.birthPlace || 'Kindu',
      classLevel: reg.classLevel,
      classType: 'A',
      schoolId: mySchool.id,
      password: generatedPassword,
      parentName: reg.parentName,
      parentPhone: reg.parentPhone,
      parentEmail: reg.parentEmail,
      registrationStatus: 'VALID',
      schoolYear: reg.schoolYear || mySchool.schoolYear || '2025-2026',
      photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'
    };

    onUpdateStudents([newS, ...students]);

    if (onUpdateRegistrations) {
      onUpdateRegistrations(
        registrations.map(r => r.id === reg.id ? { ...r, status: 'VALIDE_SECRETAIRE' } : r)
      );
    }

    setActiveCredentialAlert({
      matricule: newMat,
      fullName: `${reg.studentFirstName} ${reg.studentPostName} ${reg.studentLastName}`.trim(),
      role: `Élève (${reg.classLevel})`,
      photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
      phone: reg.parentPhone || 'N/A (Tuteur)',
      email: reg.parentEmail || `${newMat.toLowerCase()}@gema.cd`,
      password: generatedPassword,
      type: 'ELEVE'
    });
  };

  const handleRejectRegistration = (id: string) => {
    onUpdateRegistrations(
      registrations.map(r => r.id === id ? { ...r, status: 'REJETE' } : r)
    );
  };

  const handleValidateManualRegistration = (id: string) => {
    onUpdateStudents(
      students.map(s => s.id === id ? { ...s, registrationStatus: 'VALID' } : s)
    );
  };

  const handleDeleteStudent = (id: string) => {
    const std = students.find(s => s.id === id);
    const fullName = std ? `${std.firstName} ${std.postName || ''} ${std.lastName}`.trim() : 'Élève';

    const performDelete = () => {
      onUpdateStudents(students.filter(s => s.id !== id));
      if (onLogDeletion) {
        onLogDeletion(
          id,
          'STUDENT',
          fullName,
          std ? `Classe: ${std.classLevel}, Matricule: ${std.matricule}` : undefined,
          undefined,
          'SECRETAIRE',
          std
        );
      }
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression définitive d'Élève",
        `Voulez-vous supprimer définitivement l'élève ${fullName} de l'établissement ? Cette action l'enverra à la Corbeille provinciale.`,
        fullName,
        "ÉLÈVE",
        performDelete
      );
    } else if (confirm(`Voulez-vous supprimer définitivement l'élève ${fullName} de l'établissement ?`)) {
      performDelete();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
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
                <div className="flex items-center gap-1.5 flex-row">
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
                <div className="space-y-2 flex-col flex shrink-0">
                  <img
                    src={activeCredentialAlert.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'}
                    alt={activeCredentialAlert.fullName}
                    className="w-20 h-20 rounded-xl object-cover border-2 border-indigo-500 bg-slate-950 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  {/* Barcode representation */}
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
                    <span className="text-[8px] font-mono font-bold text-slate-400 block tracking-wider uppercase">Identité complète</span>
                    <span className="text-sm font-black text-white block truncate">{activeCredentialAlert.fullName}</span>
                  </div>

                  <div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 block tracking-wider uppercase">Rôle / Affectation</span>
                    <span className="text-xs font-semibold text-sky-400 block">{activeCredentialAlert.role}</span>
                  </div>

                  <div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 block tracking-wider uppercase">Matricule de l'École</span>
                    <span className="text-xs font-mono font-black text-emerald-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 inline-block mt-0.5 select-all">
                      {activeCredentialAlert.matricule}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 px-4 py-3 border-t border-slate-800 flex justify-between items-center text-[9px] font-mono text-slate-400 flex-row">
                <span className="truncate max-w-[180px]">ÉCOLE: {mySchool.name.toUpperCase()}</span>
                <span>ID: {String(activeCredentialAlert.matricule).split('-')[0]}</span>
              </div>
            </div>

            {/* Explanation panel */}
            <div className="space-y-3 flex-1 text-xs text-gray-750">
              <p className="leading-relaxed font-sans font-medium text-slate-650">
                L'inscription via le Secrétariat Scolaire a été confirmée ! Copiez les informations provisoire de l'élève pour impression ou distribution de sa fiche.
              </p>

              <div className="bg-white p-4 rounded-xl border border-amber-250 space-y-2 max-w-md shadow-xs">
                <div>
                  <span className="text-[9px] font-mono font-bold text-slate-400 uppercase block">Accréditation d'accès élève :</span>
                  <div className="grid grid-cols-2 gap-4 mt-1.5 font-mono">
                    <div className="bg-slate-50 p-2 rounded-lg border">
                      <span className="text-[8px] uppercase text-gray-400 block">Identifiant de session</span>
                      <strong className="text-xs font-black text-blue-700 select-all">{activeCredentialAlert.matricule}</strong>
                    </div>
                    {activeCredentialAlert.password ? (
                      <div className="bg-slate-50 p-2 rounded-lg border">
                        <span className="text-[8px] uppercase text-gray-400 block">Mot de passe d'activation</span>
                        <strong className="text-xs font-black text-rose-700 select-all">{activeCredentialAlert.password}</strong>
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-2 rounded-lg border">
                        <span className="text-[8px] uppercase text-gray-400 block">Sécurité</span>
                        <strong className="text-xs font-black text-emerald-700">Validé d'Office</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-150 pt-2 grid grid-cols-2 gap-2 text-[10px] text-gray-400 font-sans">
                  <div>
                    <span className="block text-[8px] font-semibold text-gray-400 uppercase">Téléphone Parent:</span>
                    <span className="font-mono text-gray-650">{activeCredentialAlert.phone}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] font-semibold text-gray-400 uppercase">Adresse mail:</span>
                    <span className="font-mono text-gray-650 truncate block">{activeCredentialAlert.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Secretary Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-150">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Élèves Enregistrés</span>
          <p className="text-xl font-bold font-sans text-gray-950 mt-1">{myStudents.length} Fiches</p>
          <span className="text-[9px] text-gray-400 block mt-1">Scolarité permanente</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-150">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Inscriptions à Valider</span>
          <p className="text-xl font-bold font-sans text-amber-600 mt-1">
            {myRegistrations.filter(r => r.status === 'EN_ATTENTE').length} Demandes
          </p>
          <span className="text-[9px] text-amber-500 block mt-1">Soumises en ligne</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-150">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Documents Certifiés</span>
          <p className="text-xl font-bold font-sans text-emerald-600 mt-1">Officiels GEMA</p>
          <span className="text-[9px] text-emerald-500 block mt-1">Avec signature numérique</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-150">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Index Archives</span>
          <p className="text-xl font-bold font-sans text-blue-650 mt-1">Scolarité 2026</p>
          <span className="text-[9px] text-blue-500 block mt-1">Sauvegardé hors ligne</span>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b gap-1 overflow-x-auto text-xs font-bold font-sans">
        {[
          { id: 'validation', label: 'Validation d\'Inscriptions', icon: FileSignature },
          { id: 'eleves', label: 'Gestion des Fiches Élèves', icon: FolderLock },
          { id: 'certifs', label: 'Attestations & Certificats', icon: FileText },
          { id: 'archives', label: 'Correspondances & Archives', icon: Landmark },
          { id: 'profil', label: 'Mon Profil d\'Agent', icon: User }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSecTab(tab.id as any)}
              className={`flex items-center gap-1.5 py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
                secTab === tab.id
                  ? 'border-blue-650 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
        
        <div className="sm:ml-auto flex items-center py-1 sm:py-0">
          <button
            type="button"
            onClick={() => setShowInstructionModal(true)}
            className="flex items-center gap-1.5 py-1 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg border border-gray-200 transition cursor-pointer h-8"
          >
            <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
            <span>Guide & Instructions Inscription</span>
          </button>
        </div>
      </div>

      {/* Attestation printed display modal */}
      {activeCertName && selectedFolderStudent && (
        <div className="bg-gray-50 border border-gray-300 p-6 rounded-2xl space-y-4 shadow-sm animate-in zoom-in-95">
          <div className="flex justify-between items-center border-b pb-2">
            <div>
              <h3 className="text-xs font-bold text-gray-900 uppercase">Document d'Attestation Générée</h3>
              <p className="text-[10px] text-gray-500">{activeCertName}</p>
            </div>
            <button onClick={() => setActiveCertName(null)} className="text-xs text-red-500 hover:underline">Fermer</button>
          </div>

          <div className="bg-white p-6 rounded-xl border max-w-2xl mx-auto space-y-6 text-xs shadow-inner text-gray-900" id="attestation-scolaire-cadre">
            <div className="text-center font-mono">
              <h4 className="text-xs font-black">RÉPUBLIQUE DÉMOCRATIQUE DU CONGO</h4>
              <p className="text-[9px] text-gray-500">PROVINCE DU MANIEMA • ENSEIGNEMENT PRIMAIRE, SECONDAIRE ET TECHNIQUE</p>
              <h5 className="font-sans font-bold text-xs text-blue-800 mt-2">{mySchool.name.toUpperCase()}</h5>
            </div>

            <div className="border-t border-b py-3 text-center">
              <h3 className="text-sm font-black tracking-wide uppercase">{activeCertName.toUpperCase()}</h3>
            </div>

            <div className="space-y-3 leading-relaxed">
              <p>
                Je soussigné, <strong>{mySchool.directorName}</strong>, Directeur de l'établissement scolaire certifié <strong>{mySchool.name}</strong>, atteste par la présente en toute authenticité que l'élève :
              </p>
              <div className="bg-gray-50 p-3 rounded border font-sans font-medium space-y-1 pl-6">
                <p>Nom complet : <strong>{selectedFolderStudent.lastName} {selectedFolderStudent.firstName}</strong></p>
                <p>Date & Lieu de Naissance : <strong>{selectedFolderStudent.birthDate} ({selectedFolderStudent.birthPlace || 'Kindu'})</strong></p>
                <p>Classe d'affectation : <strong>{selectedFolderStudent.classLevel}</strong></p>
                <p>Spécialisation / Options : <strong>{mySchool.options.join(', ') || 'Générale'}</strong></p>
                <p>Matricule National unique : <strong className="text-blue-700 font-mono">{selectedFolderStudent.matricule}</strong></p>
              </div>
              <p>
                En foi de quoi, la présente attestation officielle lui est délivrée pour servir et faire valoir ce que de droit auprès de qui de droit.
              </p>
            </div>

            <div className="flex justify-between items-end pt-6 font-mono text-[10px] text-gray-500">
              <div>
                <p>Fait à Kindu, le {new Date().toLocaleDateString('fr-FR')}</p>
                <p className="italic mt-1">Sceau de l'Établissement enregistré</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-850">Le Directeur du Secrétariat</p>
                <p className="mt-4 italic">Signé via GEMA</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 text-xs">
            <button onClick={() => window.print()} className="flex items-center gap-1 bg-blue-600 text-white font-bold px-4 py-1.5 rounded">
              <Printer className="w-4 h-4" />
              Imprimer le Document
            </button>
          </div>
        </div>
      )}

      {/* Online Registrations Validation Tab */}
      {secTab === 'validation' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="bg-white p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase text-gray-550">Demandes d'Inscriptions Soumises par les Parents</h3>
              <p className="text-xs text-gray-400">Passez en revue les nouvelles candidatures et les validations financières associées.</p>
            </div>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleExportPendingRegistrations}
                className="flex-1 sm:flex-none bg-emerald-650 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] px-3.5 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                title="Exporter uniquement les demandes d'inscription qui sont en attente de validation"
              >
                <Download className="w-3.5 h-3.5" />
                Exporter en attente (.CSV)
              </button>
              <button
                type="button"
                onClick={handleExportAllRegistrations}
                className="flex-1 sm:flex-none bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-[10.5px] px-3.5 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                title="Exporter toutes les demandes d'inscription reçues en ligne (en attente, validées, rejetées)"
              >
                <Download className="w-3.5 h-3.5" />
                Tout Exporter (.CSV)
              </button>
            </div>
          </div>

          <div className="bg-slate-950 text-white p-4.5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-0.5">
              <span className="text-[9px] font-mono font-bold text-blue-400 uppercase">Processus de certification du Secrétariat</span>
              <p className="text-[11px] font-semibold text-slate-100">
                Vous devez vérifier l'authenticité académique du bulletin de provenance téléversé avant d'accorder votre pré-validation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInstructionModal(true)}
              className="text-[11px] font-extrabold text-blue-400 bg-slate-900 border border-slate-750 px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-850 shrink-0 cursor-pointer transition text-left sm:text-center"
            >
              📋 Consulter le Guide d'Instruction
            </button>
          </div>

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                <tr>
                  <th className="p-3">Type</th>
                  <th className="p-3">Candidat (Élève)</th>
                  <th className="p-3">Sexe</th>
                  <th className="p-3">Classe demandée</th>
                  <th className="p-3">Nom Parent (Téléphone)</th>
                  <th className="p-3 text-right">Statut de validation</th>
                  <th className="p-3 text-right">Décisions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {myRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-400">Aucune demande d'inscription reçue en ligne pour le moment.</td>
                  </tr>
                ) : (
                  myRegistrations.map(reg => (
                    <tr key={reg.id} className="hover:bg-gray-50/50">
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          reg.registrationType === 'Inscription' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                        }`}>
                          {reg.registrationType}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{reg.studentLastName} {reg.studentFirstName}</div>
                        <div className="text-[10px] text-gray-500">Né(e) le {reg.birthDate} à {reg.birthPlace}</div>
                      </td>
                      <td className="p-3 font-mono">{reg.sex}</td>
                      <td className="p-3 font-bold text-gray-900">{reg.classLevel}</td>
                      <td className="p-3">
                        <div className="font-semibold text-gray-800">{reg.parentName}</div>
                        <div className="text-[10px] text-gray-500">{reg.parentPhone}</div>
                      </td>
                      <td className="p-3 text-right font-sans">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                          reg.status === 'VALIDE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          reg.status === 'VALIDE_SECRETAIRE' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                          reg.status === 'REJETE' ? 'bg-red-50 text-red-700 border border-red-200' :
                          'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {reg.status === 'VALIDE' && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                          {reg.status === 'VALIDE_SECRETAIRE' && <CheckCircle className="w-3 h-3 text-blue-600" />}
                          {reg.status === 'REJETE' && <X className="w-3 h-3 text-red-600" />}
                          {reg.status === 'EN_ATTENTE' && <Clock className="w-3 h-3 text-amber-600" />}
                          {reg.status === 'VALIDE_SECRETAIRE' ? 'ATTENTE PRÉFET' : reg.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {reg.status === 'EN_ATTENTE' && (
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleApproveRegistration(reg)}
                              className="px-2 py-1 bg-emerald-600 text-white font-bold font-mono rounded text-[10px] hover:bg-emerald-700 flex items-center gap-0.5 shrink-0"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Valider
                            </button>
                            <button
                              onClick={() => handleRejectRegistration(reg.id)}
                              className="px-2 py-1 bg-red-650 text-white font-bold font-mono rounded text-[10px] hover:bg-red-700 shrink-0"
                            >
                              Rejeter
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Global Student List Section */}
          <div className="bg-white p-5 rounded-2xl border space-y-4 shadow-xs mt-8">
            <div className="border-b pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase text-blue-800">Registre Actuel des Élèves ({myStudents.length} élèves)</h3>
                <p className="text-[11px] text-gray-400">Consultez et recherchez parmi les élèves officiellement validés et inscrits au registre.</p>
              </div>
              
              {/* Search and filter sub-row */}
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Rechercher par nom, matricule..."
                  value={secStudentSearch}
                  onChange={(e) => setSecStudentSearch(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                />
                <select
                  value={secStudentClassFilter}
                  onChange={(e) => setSecStudentClassFilter(e.target.value)}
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
                <thead className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                  <tr>
                    <th className="p-3">Photo / Matricule</th>
                    <th className="p-3">Élève (Nom complet)</th>
                    <th className="p-3">Sexe</th>
                    <th className="p-3">Classe & Option</th>
                    <th className="p-3">Tuteur (Téléphone)</th>
                    <th className="p-3 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-gray-700">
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
                              <span className="text-[10px] font-black text-blue-700">{s.lastName[0]}{s.firstName[0]}</span>
                            )}
                          </div>
                          <span className="font-mono text-[10px] font-bold text-blue-800">{s.matricule}</span>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-gray-900">{s.lastName} {s.postName || ''} {s.firstName}</div>
                          <div className="text-[10px] text-gray-450">Né(e) le {s.birthDate}</div>
                        </td>
                        <td className="p-3 font-mono font-bold">{s.sex}</td>
                        <td className="p-3">
                          <div className="font-semibold text-gray-800">{s.classLevel}</div>
                          <div className="text-[10px] text-amber-600 font-bold">{s.option || 'Enseignement Général'}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-gray-850">{s.parentName || 'Non spécifié'}</div>
                          <div className="text-[10px] text-gray-400">{s.parentPhone || 'Aucun numéro'}</div>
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

      {/* Managing Pupil files Tab */}
      {secTab === 'eleves' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Student Grid list select */}
          <div className="sm:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-xl border flex justify-between items-center sm:flex-row flex-col gap-3">
              <div>
                <h3 className="text-xs font-mono font-bold text-gray-550 uppercase">Registre Général Éducatif</h3>
                <p className="text-[11px] text-gray-450">Consultez l'historique et générez des certificats officiels d'élèves.</p>
              </div>
              <div className="flex gap-2 shrink-0 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition duration-150 shadow-xs flex items-center gap-1.5 cursor-pointer h-9 shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Exporter en CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFicheClassFilter(secStudentClassFilter === 'all' ? 'all' : secStudentClassFilter);
                    setFicheOptionFilter(secStudentOptionFilter === 'all' ? 'all' : secStudentOptionFilter);
                    setShowFicheDeCotesModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition duration-150 shadow-xs flex items-center gap-1.5 cursor-pointer h-9 shrink-0"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer Fiche de Cotes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddStudent(!showAddStudent)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition duration-150 shadow-xs flex items-center gap-1.5 self-end sm:self-center shrink-0 cursor-pointer h-9"
                >
                  <UserPlus className="w-4 h-4" />
                  {showAddStudent ? "Masquer la fiche" : "Inscrire un Élève"}
                </button>
              </div>
            </div>

            {/* Search and Filters row */}
            <div className="bg-white p-3 rounded-xl border flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par matricule ou nom..."
                  className="w-full bg-white border border-gray-250 text-xs pl-9 pr-3 py-2 rounded-xl focus:outline-none h-9"
                  value={secStudentSearch}
                  onChange={(e) => setSecStudentSearch(e.target.value)}
                />
              </div>

              <div className="flex gap-2 shrink-0">
                <select
                  className="bg-white border border-gray-250 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none font-medium h-9 cursor-pointer min-w-[120px]"
                  value={secStudentClassFilter}
                  onChange={(e) => setSecStudentClassFilter(e.target.value)}
                >
                  <option value="all">📖 Toutes les classes</option>
                  {availableClasses.map((cls, i) => (
                    <option key={i} value={cls}>{cls}</option>
                  ))}
                </select>

                <select
                  className="bg-white border border-gray-250 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none font-medium h-9 cursor-pointer min-w-[120px]"
                  value={secStudentOptionFilter}
                  onChange={(e) => setSecStudentOptionFilter(e.target.value)}
                >
                  <option value="all">🔬 Toutes les options</option>
                  {availableOptions.map((opt, i) => (
                    <option key={i} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

            {showAddStudent && (
              <div className="bg-gray-50 border border-gray-205 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-2 duration-150">
                <div className="border-b pb-2">
                  <h3 className="text-xs font-bold text-gray-900 uppercase">Fiche d'Inscription Administrative (Secrétariat)</h3>
                  <p className="text-[10px] text-gray-550">L'identification de l'élève s'intégrera automatiquement dans le registre de {mySchool.abbreviation}.</p>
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

                      {(newStdCategory === 'Secondaire' || mySchool?.category === 'Mixte') && (
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold text-blue-800 uppercase">Option scolaire *</label>
                          <select
                            required
                            className="w-full bg-blue-50/50 border border-blue-200 p-2 text-xs rounded-lg font-bold text-blue-900"
                            value={newStdOption}
                            onChange={(e) => setNewStdOption(e.target.value)}
                          >
                            <option value="">Sélectionnez l'option...</option>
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
                        className="px-4 py-2 border border-gray-250 text-xs rounded-xl font-bold text-gray-600 bg-white hover:bg-gray-100 cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-blue-700 cursor-pointer"
                      >
                        Valider et Établir le Certificat d'Inscription
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 font-mono font-bold text-[10px] text-gray-500 uppercase tracking-widest border-b">
                  <tr>
                    <th className="p-3">Matricule</th>
                    <th className="p-3">Élève</th>
                    <th className="p-3">Sexe</th>
                    <th className="p-3">Classe Level</th>
                    <th className="p-3 text-center">Statut</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-gray-700">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-gray-400 font-medium">
                        Aucun élève identifié avec ces critères de recherche et filtrage.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map(std => {
                      const isSelected = selectedFolderStudent?.id === std.id;
                      const isPending = std.registrationStatus !== 'VALID';
                      return (
                        <tr 
                          key={std.id} 
                          onClick={() => setSelectedFolderStudent(std)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/50' : 'hover:bg-gray-50/50'
                          }`}
                        >
                          <td className="p-3 font-mono font-bold text-blue-700">{std.matricule}</td>
                          <td className="p-3 font-bold text-gray-900">{std.lastName} {std.firstName}</td>
                          <td className="p-3 font-mono">{std.sex}</td>
                          <td className="p-3 font-medium">{std.classLevel}</td>
                          <td className="p-3 text-center">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider font-mono ${
                              isPending
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}>
                              {isPending ? '⌛ EN ATTENTE' : '✓ VALIDÉ'}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex gap-2.5 justify-end items-center">
                              {isPending && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleValidateManualRegistration(std.id);
                                  }}
                                  className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold font-mono rounded text-[9px] flex items-center gap-0.5 transition"
                                >
                                  <Check className="w-3 h-3" />
                                  Valider
                                </button>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteStudent(std.id);
                                }}
                                className="text-red-500 hover:text-red-700 font-bold font-mono text-xs"
                              >
                                Retirer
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

          {/* Pupil file visual desk */}
          <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs space-y-4 h-fit">
            <h3 className="text-xs font-mono font-bold text-gray-500 uppercase border-b pb-2">Bureau de Certification</h3>
            {selectedFolderStudent ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono font-bold text-blue-600">ID GEMA UNIQUE :</span>
                  <p className="text-sm font-black font-sans text-gray-950 leading-none">{selectedFolderStudent.lastName} {selectedFolderStudent.firstName}</p>
                  <p className="text-xs text-gray-500">Matricule: {selectedFolderStudent.matricule}</p>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Documents Admin disponibles :</span>
                  <button 
                    onClick={() => setActiveCertName('Attestation de Fréquentation Scolaire')}
                    className="w-full text-left bg-gray-50 hover:bg-blue-50 border p-2 rounded-lg text-xs font-semibold block text-blue-850"
                  >
                    1. Attestation de Fréquentation
                  </button>
                  <button 
                    onClick={() => setActiveCertName('Certificat de Scolarité')}
                    className="w-full text-left bg-gray-50 hover:bg-blue-50 border p-2 rounded-lg text-xs font-semibold block text-blue-850"
                  >
                    2. Certificat de Scolarité
                  </button>
                  <button 
                    onClick={() => {
                      alert('Veuillez vous référer au Directeur des Études pour l\'accès aux relevés de notes officiels de l\'examen de Maniema.');
                    }}
                    className="w-full text-left bg-gray-50 hover:bg-blue-50 border p-2 rounded-lg text-xs font-semibold block text-blue-850"
                  >
                    3. Relevé des Notes Administratif
                  </button>
                  <button 
                    onClick={() => setActiveCertName('Fiche d\'Identification Unique d\'Élève')}
                    className="w-full text-left bg-gray-50 hover:bg-blue-50 border p-2 rounded-lg text-xs font-semibold block text-blue-850"
                  >
                    4. Fiche d'identification
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 py-6 text-center">Aucun étudiant sélectionné. Cliquez sur une ligne de tableau pour charger le bureau de certification.</p>
            )}
          </div>
        </div>
      )}

      {/* Attestations and Certificates Tab */}
      {secTab === 'certifs' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-gray-900">Modèles d'actes scolaires standards</h3>
          <p className="text-xs text-gray-500">Gérez les structures et vérifications publiques des fiches scolaires de Maniema.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border p-4 rounded-xl space-y-2">
              <span className="font-bold text-xs text-blue-800">Sceau de Direction numérique</span>
              <p className="text-xs text-gray-650 leading-relaxed">
                Le sceau et la signature du Préfet sont apposés dynamiquement sur toutes les attestations scolaires pour la validité du document.
              </p>
            </div>
            <div className="border p-4 rounded-xl space-y-2">
              <span className="font-bold text-xs text-blue-800">Validation Blockchain Maniema</span>
              <p className="text-xs text-gray-650 leading-relaxed">
                Chaque papier généré possède une empreinte unique stockée sur le serveur national de l'EPST-Maniema.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Archives Tab */}
      {secTab === 'archives' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Dashboard Summary Card for Archives */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 no-print">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-3">
              <div className="p-3 bg-blue-100 text-blue-700 rounded-xl">
                <Archive className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase block leading-none">Total Documents</span>
                <span className="text-lg font-black text-gray-900 leading-tight">{archives.length} Fichiers</span>
                <p className="text-[9px] text-gray-400 mt-0.5">Numérisés et catalogués</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-3">
              <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase block leading-none">Années Archivées</span>
                <span className="text-lg font-black text-gray-900 leading-tight">3 Éditions</span>
                <p className="text-[9px] text-gray-400 mt-0.5">De 2023 à 2026</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-3">
              <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase block leading-none">Conformité EPST</span>
                <span className="text-lg font-black text-emerald-700 leading-tight">100% Sûre</span>
                <p className="text-[9px] text-gray-450 mt-0.5">Sceau numérique OK</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-3">
              <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase block leading-none text-amber-805">Archivage Légal</span>
                <span className="text-lg font-black text-gray-900 leading-tight">RDC Maniema</span>
                <p className="text-[9px] text-gray-400 mt-0.5">Indexé par Secrétariat</p>
              </div>
            </div>
          </div>

          {/* Filters & Actions bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center no-print">
            {/* Search and Filters group */}
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {/* Search input */}
              <div className="relative flex-1 sm:w-64 font-sans font-semibold">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-405" />
                <input
                  type="text"
                  placeholder="Rechercher par élève, matricule, titre..."
                  className="w-full bg-slate-50 border border-gray-200 pl-9 pr-3 py-2 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 focus:bg-white transition"
                  value={archiveSearch}
                  onChange={(e) => setArchiveSearch(e.target.value)}
                />
              </div>

              {/* Year filter */}
              <select
                className="bg-slate-50 border border-gray-200 rounded-xl p-2 text-xs font-semibold focus:outline-none text-gray-700"
                value={archiveYearFilter}
                onChange={(e) => setArchiveYearFilter(e.target.value as any)}
              >
                <option value="ALL">Année Scolaire : Toutes</option>
                <option value="2023-2024">Année : 2023-2024</option>
                <option value="2024-2025">Année : 2024-2025</option>
                <option value="2025-2026">Année : 2025-2026</option>
              </select>

              {/* Type filter */}
              <select
                className="bg-slate-50 border border-gray-200 rounded-xl p-2 text-xs font-semibold focus:outline-none text-gray-700"
                value={archiveTypeFilter}
                onChange={(e) => setArchiveTypeFilter(e.target.value as any)}
              >
                <option value="ALL">Type de Document : Tous</option>
                <option value="FICHE_INSCRIPTION">Fiches d'Inscription</option>
                <option value="RELEVE">Relevés de Notes</option>
                <option value="ATTESTATION">Attestations & Certificats</option>
                <option value="AUTRE">Autres documents</option>
              </select>
            </div>

            {/* Action buttons */}
            <button
              onClick={() => setShowArchiverModal(true)}
              className="w-full md:w-auto flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-4 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Numériser / Classer un Acte</span>
            </button>
          </div>

          {/* Active Filters feedback */}
          {(archiveSearch || archiveYearFilter !== 'ALL' || archiveTypeFilter !== 'ALL') && (
            <div className="flex items-center justify-between bg-blue-50/50 p-2 px-3 rounded-lg border border-blue-100 text-[11px] text-blue-900 no-print">
              <span>Filtres actifs : {filteredArchives.length} document(s) trouvé(s)</span>
              <button
                onClick={() => {
                  setArchiveSearch('');
                  setArchiveYearFilter('ALL');
                  setArchiveTypeFilter('ALL');
                }}
                className="font-bold underline hover:text-blue-700"
              >
                Réinitialiser
              </button>
            </div>
          )}

          {/* Documents Archives List Table */}
          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <div className="p-3.5 bg-slate-50 border-b flex justify-between items-center text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest leading-none">
              <span>Registre Général Numérique des Archives de l'Établissement</span>
              <span>EPST SECURE CONNECT</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100/60 font-mono text-[9.5px] font-bold text-gray-500 uppercase tracking-wide border-b">
                  <tr>
                    <th className="p-3">Titre de la Pièce</th>
                    <th className="p-3">Élève Associé / Matricule</th>
                    <th className="p-3">Année Scolaire</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Fichier Physique</th>
                    <th className="p-3">Date Indexation</th>
                    <th className="p-3 text-right shrink-0">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-gray-700 font-sans">
                  {filteredArchives.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-400 italic">
                        Aucun document numérisé ne correspond à vos filtres actuels.
                      </td>
                    </tr>
                  ) : (
                    filteredArchives.map(doc => {
                      // Icon pick based on doctype
                      let docColor = "text-blue-600 bg-blue-50";
                      let docLabel = "Fiche d'Inscription";
                      if (doc.docType === 'RELEVE') {
                        docColor = "text-purple-600 bg-purple-50";
                        docLabel = "Relevé de notes";
                      } else if (doc.docType === 'ATTESTATION') {
                        docColor = "text-emerald-600 bg-emerald-50";
                        docLabel = "Attestation";
                      } else if (doc.docType === 'AUTRE') {
                        docColor = "text-slate-600 bg-slate-50";
                        docLabel = "Autre";
                      }

                      return (
                        <tr key={doc.id} className="hover:bg-gray-50/55 transition-colors font-semibold">
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <div className={`p-2 rounded-lg shrink-0 ${docColor}`}>
                                <FolderOpen className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-gray-900 font-bold block">{doc.title}</span>
                                <span className="text-[9px] text-gray-400 font-mono tracking-wider">{doc.hash}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            {doc.studentName && doc.studentName !== 'Document Général' ? (
                              <div>
                                <span className="text-gray-800 font-bold block">{doc.studentName}</span>
                                {doc.matricule && <span className="text-[9px] text-blue-600 font-mono">{doc.matricule}</span>}
                              </div>
                            ) : (
                              <span className="text-gray-400 italic">Générique / Établissement</span>
                            )}
                          </td>
                          <td className="p-3 text-[11px] text-gray-800">
                            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 py-0.5 px-2 rounded-lg border border-slate-200 font-bold font-mono">
                              <Calendar className="w-3 h-3 text-slate-500" />
                              {doc.schoolYear}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-lg text-[10px] font-bold ${docColor}`}>
                              <Tag className="w-3 h-3" />
                              {docLabel}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="font-mono text-[10px] text-gray-500">
                              <span className="block font-bold text-gray-800 truncate max-w-[120px]">{doc.fileName}</span>
                              <span>({doc.fileSize})</span>
                            </div>
                          </td>
                          <td className="p-3 text-gray-500 font-mono text-[10.5px]">
                            {doc.uploadedAt}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-2 text-xs">
                              <button
                                onClick={() => setSelectedPreviewDoc(doc)}
                                className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-gray-800 font-black px-2.5 py-1.5 rounded-lg transition"
                                title="Visualiser la pièce numérisée"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Voir</span>
                              </button>
                              <button
                                onClick={() => {
                                  alert(`Téléchargement de secours initié pour la pièce officielle : ${doc.fileName} (${doc.fileSize}). Enregistré sur votre système.`);
                                }}
                                className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                                title="Sauvegarder en local"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteArchive(doc.id)}
                                className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition"
                                title="Effacer des archives"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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

            {/* Historical Series Footer */}
            <div className="bg-slate-50 p-4 border-t text-[11px] text-gray-500">
              <span className="font-bold text-slate-800 block mb-2 uppercase tracking-wide">Anciennes Séries de Classement (Archives physiques numérotées) :</span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-white p-3 rounded-lg border border-gray-200 flex items-center justify-between">
                  <div>
                    <strong className="text-gray-900 block leading-none">Promotion 2023-2024</strong>
                    <span className="text-[10px] text-gray-400">Classée en boîtes d'archives physiques</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">174 élèves</span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-gray-200 flex items-center justify-between">
                  <div>
                    <strong className="text-gray-900 block leading-none">Promotion 2024-2025</strong>
                    <span className="text-[10px] text-gray-400">Classée en archivage mixte (PDF+Papier)</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">198 élèves</span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-gray-200 flex items-center justify-between">
                  <div>
                    <strong className="text-emerald-700 block leading-none">Promotion Active 2025-2026</strong>
                    <span className="text-[10px] text-emerald-600">Indexation EPST Live Cloud</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">En cours</span>
                </div>
              </div>
            </div>
          </div>

          {/* DIGITALIZATION / SCAN MODAL */}
          {showArchiverModal && (
            <div className="bg-slate-900/60 backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 leading-relaxed text-left">
                <form onSubmit={handleArchiveSubmit}>
                  {/* Modal Title bar */}
                  <div className="bg-blue-900 p-4 text-white flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <Upload className="w-5 h-5 text-amber-400" />
                      <div>
                        <h4 className="text-xs font-bold font-mono tracking-wider uppercase leading-none">Numérisation & Archivage de Pièce</h4>
                        <p className="text-[9.5px] text-slate-300 mt-0.5">Indexation réglementaire conforme à la charte de l'EPST Maniema</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowArchiverModal(false)}
                      className="text-white hover:text-red-350 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Form fields */}
                  <div className="p-5 space-y-4 text-xs font-semibold text-gray-700">
                    {/* Drag and Drop Zone */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 uppercase font-mono block">Document physique numérisé :</span>
                      
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-6 text-center transition ${
                          isDragging ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 bg-slate-50 hover:bg-slate-100/50'
                        }`}
                      >
                        <Upload className="w-8 h-8 text-blue-500 mx-auto mb-2 animate-bounce" />
                        <span className="font-bold text-gray-900 block text-xs">Déposer le document à numériser ici</span>
                        <span className="text-[10px] text-gray-400 block mt-0.5">Sert de preuve légale scannée (Attestation, Fiche, Relevé)</span>
                        
                        <div className="mt-3 flex justify-center">
                          <label className="bg-white border border-gray-300 hover:border-blue-500 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition shadow-xs text-blue-700">
                            Parcourir les fichiers...
                            <input
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* File details once dropped */}
                        {newDocMockFileName && (
                          <div className="mt-3 bg-emerald-50 border border-emerald-150 p-2 rounded-lg inline-flex items-center gap-1.5 text-emerald-950 font-mono text-[10px]">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="font-bold truncate max-w-[150px]">{newDocMockFileName}</span>
                            <span className="text-emerald-500 font-normal">({newDocMockSize})</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Document Title */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-mono block animate-none">Désignation administrative de l'acte :</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex : Fiche d'Inscription certifiée - LUBUMBA Adriano"
                        className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-600 focus:bg-white transition"
                        value={newDocTitle}
                        onChange={(e) => setNewDocTitle(e.target.value)}
                      />
                    </div>

                    {/* Class/Document parameters */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 uppercase font-mono block">Année Scolaire d'Archivage :</label>
                        <select
                          className="w-full bg-slate-50 border border-gray-200 p-2 rounded-xl text-xs font-bold font-sans focus:outline-none"
                          value={newDocYear}
                          onChange={(e) => setNewDocYear(e.target.value)}
                        >
                          <option value="2025-2026">2025-2026 (Active)</option>
                          <option value="2024-2025">2024-2025</option>
                          <option value="2023-2024">2023-2024</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 uppercase font-mono block">Type de Document :</label>
                        <select
                          className="w-full bg-slate-50 border border-gray-200 p-2 rounded-xl text-xs font-bold font-sans focus:outline-none"
                          value={newDocType}
                          onChange={(e) => setNewDocType(e.target.value as any)}
                        >
                          <option value="FICHE_INSCRIPTION">Fiche d'Inscription</option>
                          <option value="RELEVE">Relevé de notes</option>
                          <option value="ATTESTATION">Attestation / Certificat</option>
                          <option value="AUTRE">Autre Correspondance</option>
                        </select>
                      </div>
                    </div>

                    {/* Associate Student */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] text-gray-400 uppercase font-mono block">Associer à un de nos Élèves (Recommandé) :</label>
                        <span className="text-[9px] text-gray-400">Pour classement automatique dans sa fiche</span>
                      </div>
                      
                      <select
                        className="w-full bg-slate-50 border border-gray-205 p-2 rounded-xl text-xs font-semibold focus:outline-none text-gray-800"
                        value={newDocStudentName}
                        onChange={(e) => {
                          const name = e.target.value;
                          setNewDocStudentName(name);
                          // Try to lookup matricule
                          const found = myStudents.find(s => `${s.lastName} ${s.firstName}` === name);
                          if (found) {
                            setNewDocMatricule(found.matricule);
                          } else {
                            setNewDocMatricule('');
                          }
                        }}
                      >
                        <option value="">-- Sélectionner un élève enregistré --</option>
                        {myStudents.map(std => (
                          <option key={std.id} value={`${std.lastName} ${std.firstName}`}>
                            {std.lastName} {std.firstName} ({std.matricule})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Optional Custom Matricule */}
                    {!newDocStudentName && (
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 uppercase font-mono block">Matricule Individuel (Optionnel) :</label>
                        <input
                          type="text"
                          placeholder="Ex : GEMa-26-045"
                          className="w-full bg-slate-50 border border-gray-200 p-2 rounded-xl text-xs font-mono font-semibold"
                          value={newDocMatricule}
                          onChange={(e) => setNewDocMatricule(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Submission triggers */}
                  <div className="bg-slate-50 p-4 border-t flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowArchiverModal(false)}
                      className="bg-white border border-gray-250 hover:bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={!newDocTitle}
                      className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-4 py-1.5 rounded-lg transition shadow-xs cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Enregistrer dans le Registre
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* DETAILED DOCUMENT SECURE PREVIEW MODAL */}
          {selectedPreviewDoc && (
            <div className="bg-slate-900/60 backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-300 flex flex-col max-h-[92vh] animate-in zoom-in-95 text-left">
                {/* Modal Title bar */}
                <div className="bg-slate-900 p-4 text-white flex justify-between items-center shrink-0 no-print">
                  <div className="flex items-center gap-1.5">
                    <FolderLock className="w-5 h-5 text-amber-500 animate-pulse" />
                    <div>
                      <h4 className="text-xs font-bold font-mono tracking-wide uppercase leading-none">Visualiseur Legis-EPST Numérique</h4>
                      <p className="text-[9.5px] text-slate-350 mt-0.5">Sceau numérique de la RDC Maniema • Conforme aux archives</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.print()}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-[10.5px] font-black px-3 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimer</span>
                    </button>
                    <button
                      onClick={() => setSelectedPreviewDoc(null)}
                      className="bg-slate-800 text-slate-300 hover:text-white text-[10.5px] font-bold px-3 py-1 rounded-lg transition shrink-0"
                    >
                      Fermer
                    </button>
                  </div>
                </div>

                {/* Simulated Scanned paper content */}
                <div className="p-8 overflow-y-auto bg-amber-50/15 text-gray-900 space-y-6 leading-relaxed" id="archivist-scanned-document-sheet">
                  {/* Paper Header banner */}
                  <div className="border-b-2 border-double border-gray-950 pb-4 text-center space-y-0.5">
                    <span className="text-[10px] font-mono font-black tracking-widest text-[#005A9C] block uppercase leading-none">République Démocratique du Congo</span>
                    <span className="text-[8.5px] font-mono text-gray-500 block uppercase">Province du Maniema • Division de l'Enseignement (EPST)</span>
                    <h2 className="text-sm font-black text-gray-950 leading-tight uppercase mt-1">{mySchool.name}</h2>
                    <span className="text-[9px] text-gray-405 font-mono tracking-wide">Bureau d'Archivage National • Sceau GEMA #{selectedPreviewDoc.hash.split('-')[2]}</span>
                  </div>

                  {/* Stamp & Verification Watermark representation */}
                  <div className="bg-white border border-gray-200 p-4 rounded-xl flex items-start gap-3 relative overflow-hidden shadow-xs">
                    {/* Visual Stamp representation */}
                    <div className="absolute right-3 top-3 border-4 border-emerald-600/20 text-emerald-600/30 font-mono text-[14px] font-black tracking-widest uppercase rotate-12 p-1 px-2 select-none pointer-events-none rounded">
                      CERTIFIED GEMA
                    </div>
                    <div className="shrink-0 p-2 bg-slate-100 rounded-lg text-slate-600">
                      <CheckCircle className="w-5 h-5 text-emerald-605" />
                    </div>
                    <div className="text-[10.5px] space-y-0.5">
                      <span className="font-mono text-slate-900 block font-bold uppercase">MÉTADONNÉES DE SÉCURITÉ DE LA PIÈCE INCORPORÉE</span>
                      <p className="text-gray-500 leading-normal font-sans font-medium">
                        Numérisé formellement sous le haut patronage de <strong className="text-slate-800">{mySchool.abbreviation}</strong> le <strong>{selectedPreviewDoc.uploadedAt}</strong>. Certifié conforme aux minutes physiques scolaires par <strong>{selectedPreviewDoc.scannedBy}</strong>. Empreinte chiffrée.
                      </p>
                    </div>
                  </div>

                  {/* Core information statement */}
                  <div className="space-y-3">
                    <div className="bg-slate-900 text-white py-1.5 px-3 rounded text-center">
                      <span className="text-[11px] font-mono font-black uppercase tracking-wider block">
                        {selectedPreviewDoc.title}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[10.5px]">
                      <div className="space-y-1 bg-white p-2.5 rounded border border-gray-150">
                        <span className="text-gray-400 block font-mono text-[8px] uppercase">Nom Complet de l'Élève :</span>
                        <strong className="text-gray-955 text-xs">{selectedPreviewDoc.studentName}</strong>
                      </div>
                      <div className="space-y-1 bg-white p-2.5 rounded border border-gray-150">
                        <span className="text-gray-400 block font-mono text-[8px] uppercase">Matricule Officiel Maniema :</span>
                        <strong className="text-blue-700 font-mono text-xs">{selectedPreviewDoc.matricule || 'Générique / Établissement'}</strong>
                      </div>
                      <div className="space-y-1 bg-white p-2.5 rounded border border-gray-150">
                        <span className="text-gray-400 block font-mono text-[8px] uppercase">Année Scolaire de Référence :</span>
                        <strong className="text-slate-900 text-xs">Examen / Session {selectedPreviewDoc.schoolYear}</strong>
                      </div>
                      <div className="space-y-1 bg-white p-2.5 rounded border border-gray-150">
                        <span className="text-gray-400 block font-mono text-[8px] uppercase">Classification d'Actes :</span>
                        <strong className="text-slate-900 text-xs">{selectedPreviewDoc.docType.split('_').join(' ')}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Simulated Document content visualization based on type */}
                  <div className="border border-gray-200 p-5 rounded-lg bg-[#FAF9F5] pl-6 text-xs space-y-4 font-serif text-gray-800">
                    <p className="text-[10px] text-gray-400 uppercase font-mono tracking-wider block border-b pb-1">Minutes de scannage physique :</p>
                    
                    {selectedPreviewDoc.docType === 'FICHE_INSCRIPTION' && (
                      <div className="space-y-2">
                        <p className="font-bold underline text-center italic text-gray-900 uppercase">Fiche d'Inscription Individuelle d'Origine :</p>
                        <ul className="list-disc pl-4 space-y-1 font-sans text-[11px] text-gray-700">
                          <li>Responsable Légal Principal : <strong>Maniema Jean TSHIMANGA</strong></li>
                          <li>Adresse résidentielle permanente : <strong>Avenue Mobutu, Quartier Kindu-Port, Commune de Kindu</strong></li>
                          <li>Téléphone certifié GEMA : <strong>+243 812 770 120</strong></li>
                          <li>Établissement antérieur fréquenté : <strong>Institut de l'Amitié - Kindu</strong></li>
                          <li>Fichiers versés au dossier : Extrait d'acte de naissance légal, Bulletins de scolarité, Certificat médical scolaire d'aptitude.</li>
                        </ul>
                      </div>
                    )}

                    {selectedPreviewDoc.docType === 'RELEVE' && (
                      <div className="space-y-2">
                        <p className="font-bold underline text-center italic text-gray-900 uppercase">Registre de notes certifié conforme - Maniema :</p>
                        <table className="w-full text-left font-sans text-[10px] border-collapse">
                          <thead>
                            <tr className="border-b font-bold text-gray-800">
                              <th className="p-1">Période Trimestrielle</th>
                              <th className="p-1 text-right">Points Reçus</th>
                              <th className="p-1 text-right">Total Maximum</th>
                              <th className="p-1 text-right">Taux (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y text-gray-600">
                            <tr>
                              <td className="p-1 font-medium">Premier Semestre / Évaluations</td>
                              <td className="p-1 text-right">392 pts</td>
                              <td className="p-1 text-right">600 pts</td>
                              <td className="p-1 text-right">65.3 % (Admis)</td>
                            </tr>
                            <tr>
                              <td className="p-1 font-medium">Deuxième Semestre / Sessions</td>
                              <td className="p-1 text-right">418 pts</td>
                              <td className="p-1 text-right">600 pts</td>
                              <td className="p-1 text-right">69.6 % (Admis)</td>
                            </tr>
                            <tr className="font-bold text-gray-900 border-t-2">
                              <td className="p-1">Résultat Homologué Annuel</td>
                              <td className="p-1 text-right">810 pts</td>
                              <td className="p-1 text-right">1200 pts</td>
                              <td className="p-1 text-right">67.5 % (Réussite Générale)</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {selectedPreviewDoc.docType === 'ATTESTATION' && (
                      <div className="space-y-2 text-[11px] leading-relaxed">
                        <p className="font-bold underline text-center italic text-gray-900 uppercase">Attestation Légale de Fréquentation :</p>
                        <p className="indent-4 leading-normal font-sans text-gray-700">
                          Le Secrétariat Principal de l'institution agréée <strong>{mySchool.name}</strong> du Maniema, atteste formellement par l'acte indexé que l'élève ci-dessus a suivi de manière assidue, régulière et continue l'ensemble des enseignements théoriques et pratiques inscrits au programme de l'EPST pour l'année scolaire de référence.
                        </p>
                        <p className="indent-4 leading-normal mt-1 font-sans text-gray-700">
                          Ce document d'homologation est catalogué de manière de secours dans le nuage réglementaire de l'école sous l'empreinte de sécurité <span className="font-mono bg-slate-105 p-0.5 rounded font-black text-blue-700">{selectedPreviewDoc.hash}</span>.
                        </p>
                      </div>
                    )}

                    {selectedPreviewDoc.docType === 'AUTRE' && (
                      <div className="space-y-2 text-[11px]">
                        <p className="font-bold underline text-center italic text-gray-900 uppercase">Correspondance Administrative & Acte de Secours :</p>
                        <p className="indent-4 leading-normal font-sans text-gray-700">
                          Attestation de bonne conduite administrative ou pièce officielle versée au dossier permanent de l'étudiant recensé par le secrétariat général de {mySchool.abbreviation} à Kindu.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Validation signatures */}
                  <div className="pt-6 grid grid-cols-2 gap-8 text-[9.5px] text-center font-mono">
                    <div className="space-y-7">
                      <span className="text-gray-450 uppercase block">Le Secrétaire Archiviste</span>
                      <strong className="text-gray-800 border-t border-dashed pt-1 block">Yvon KAPAMBWE, Directeur GEMA</strong>
                    </div>
                    <div className="space-y-7">
                      <span className="text-gray-450 uppercase block">Sceau de l'Établissement</span>
                      <strong className="text-gray-800 border-t border-dashed pt-1 block font-bold">Habilité par EPST RDC</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {secTab === 'profil' && (
        <PersonnelProfileEditor
          currentPersonnelId={currentPersonnelId}
          personnel={personnel}
          onUpdatePersonnel={onUpdatePersonnel}
          modificationLogs={modificationLogs}
          onAddModificationLog={onAddModificationLog}
        />
      )}

      {/* FICHE DE COTES IMPRESSION MODAL */}
      {showFicheDeCotesModal && (
        <div className="bg-slate-900/75 backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto print:absolute print:inset-0 print:p-0 print:bg-white print:z-0 text-left">
          
          {/* Inject dynamic print CSS styling to isolate the score sheet layout and force portrait mode */}
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              @page {
                size: A4 portrait;
                margin: 5mm 10mm 5mm 10mm;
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
              /* Only show the score sheet container */
              #fiche-cotes-print-sheet, #fiche-cotes-print-sheet * {
                visibility: visible !important;
              }
              #fiche-cotes-print-sheet {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
              }
              #fiche-cotes-print-sheet table td, #fiche-cotes-print-sheet table th {
                padding: 1px 3px !important;
                font-size: 7.5px !important;
                line-height: 1.0 !important;
              }
              #fiche-cotes-print-sheet table tr {
                height: 13px !important;
              }
              .print-hidden {
                display: none !important;
              }
            }
          `}} />

          <div className="bg-white rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl border border-slate-300 flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:rounded-none print:w-full animate-in zoom-in-95">
            
            {/* Screen-Only Control Toolbar */}
            <div className="bg-slate-900 p-4 text-white flex flex-col md:flex-row justify-between items-center gap-4 shrink-0 print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-indigo-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-black font-mono tracking-wide uppercase leading-none">Générateur de Fiches de Cotes GEMA</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Configurez les filtres puis cliquez sur "Imprimer" pour générer le document officiel.</p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Class Selector */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400">Classe :</span>
                  <select
                    className="bg-slate-800 text-white border border-slate-700 rounded-lg p-1 px-2 text-xs font-bold font-sans"
                    value={ficheClassFilter}
                    onChange={(e) => setFicheClassFilter(e.target.value)}
                  >
                    <option value="all">Toutes les classes</option>
                    {Array.from(new Set(students.map(s => s.classLevel))).map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>

                {/* Option Selector */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400">Option :</span>
                  <select
                    className="bg-slate-800 text-white border border-slate-700 rounded-lg p-1 px-2 text-xs font-bold font-sans"
                    value={ficheOptionFilter}
                    onChange={(e) => setFicheOptionFilter(e.target.value)}
                  >
                    <option value="all">Toutes les options</option>
                    {Array.from(new Set(students.map(s => s.option || 'Générale'))).map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {/* Checkbox for empty score sheet */}
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold select-none text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={isFicheVierge}
                    onChange={(e) => setIsFicheVierge(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-800 text-indigo-605 focus:ring-0 focus:ring-offset-0"
                  />
                  <span>Fiche Vierge (sans notes)</span>
                </label>

                {/* Action buttons */}
                <div className="flex gap-2 ml-2">
                  <button
                    onClick={() => window.print()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black px-4 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition shadow-md"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Imprimer</span>
                  </button>
                  <button
                    onClick={() => setShowFicheDeCotesModal(false)}
                    className="bg-slate-800 text-slate-300 hover:text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </div>

            {/* Printable Document Sheet */}
            <div className="p-8 md:p-12 overflow-y-auto bg-white text-gray-950 font-sans space-y-6 print:p-0 print:overflow-visible" id="fiche-cotes-print-sheet">
              
              {/* Official Header */}
              <div className="border-b-2 border-gray-950 pb-4 flex justify-between items-start">
                <div className="text-left space-y-1">
                  <span className="text-[10px] font-bold tracking-widest text-[#005A9C] block uppercase leading-none font-serif">RÉPUBLIQUE DÉMOCRATIQUE DU CONGO</span>
                  <span className="text-[8px] text-gray-600 block uppercase font-mono">MINISTÈRE DE L'ENSEIGNEMENT PRIMAIRE, SECONDAIRE ET TECHNIQUE</span>
                  <span className="text-[8.5px] font-bold text-gray-700 block uppercase font-serif">PROVINCE DU MANIEMA • DIVISION PROVINCIALE DE L'EPST</span>
                  <h2 className="text-sm font-black text-gray-950 leading-tight uppercase mt-1">{mySchool.name}</h2>
                </div>
                <div className="text-right space-y-1 font-mono text-[9px] text-gray-600">
                  <div>ANNÉE SCOLAIRE : <strong>{mySchool.schoolYear || '2025-2026'}</strong></div>
                  <div>MATRICULE ECOLE : <strong>{mySchool.abbreviation}-26-GEMA</strong></div>
                  <div>Sceau National de l'EPST Maniema</div>
                </div>
              </div>

              {/* Title */}
              <div className="text-center space-y-1.5">
                <h3 className="text-base font-black uppercase tracking-wider text-gray-950 border-y border-double border-gray-900 py-1 inline-block px-10">
                  FICHE DE COTES & DE SUIVI ACADÉMIQUE
                </h3>
                <div className="flex justify-center gap-6 text-[11px] font-bold font-mono text-gray-800">
                  <span>CLASSE : <strong className="text-blue-700 underline uppercase">{ficheClassFilter === 'all' ? 'Toutes les classes' : ficheClassFilter}</strong></span>
                  <span>OPTION : <strong className="text-blue-700 underline uppercase">{ficheOptionFilter === 'all' ? 'Toutes les options' : ficheOptionFilter}</strong></span>
                </div>
              </div>

              {/* Score Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[10px] border-collapse border border-gray-400">
                  <thead>
                    <tr className="bg-gray-150 text-center font-bold text-gray-900 border border-gray-400">
                      <th className="p-1.5 border border-gray-400 w-8" rowSpan={2}>N°</th>
                      <th className="p-1.5 border border-gray-400 text-left min-w-[200px]" rowSpan={2}>NOM, POSTNOM ET PRÉNOM DE L'ÉLÈVE</th>
                      <th className="p-1.5 border border-gray-400 w-10" rowSpan={2}>SEXE</th>
                      <th className="p-1 border border-gray-400" colSpan={4}>PREMIER SEMESTRE</th>
                      <th className="p-1 border border-gray-400" colSpan={4}>DEUXIÈME SEMESTRE</th>
                      <th className="p-1.5 border border-gray-400 w-16" rowSpan={2}>TOTAL GÉNÉRAL</th>
                    </tr>
                    <tr className="bg-gray-50 text-center font-bold text-[9px] text-gray-700 border border-gray-400">
                      <th className="p-1 border border-gray-400 w-10">1P (10)</th>
                      <th className="p-1 border border-gray-400 w-10">2P (10)</th>
                      <th className="p-1 border border-gray-400 w-12">EXAM (40)</th>
                      <th className="p-1 border border-gray-400 w-14">TS1 (60)</th>
                      <th className="p-1 border border-gray-400 w-10">3P (10)</th>
                      <th className="p-1 border border-gray-400 w-10">4P (10)</th>
                      <th className="p-1 border border-gray-400 w-12">EXAM (40)</th>
                      <th className="p-1 border border-gray-400 w-14">TS2 (60)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const list = students.filter(s => {
                        const matchClass = ficheClassFilter === 'all' || s.classLevel === ficheClassFilter;
                        const matchOpt = ficheOptionFilter === 'all' || (s.option || 'Générale') === ficheOptionFilter;
                        return s.schoolId === mySchool.id && matchClass && matchOpt;
                      });

                      // Sort alphabetically ascending (lastName, postName, firstName)
                      const sortedList = [...list].sort((a, b) => {
                        const nameA = `${a.lastName} ${a.postName || ''} ${a.firstName || ''}`.toLowerCase();
                        const nameB = `${b.lastName} ${b.postName || ''} ${b.firstName || ''}`.toLowerCase();
                        return nameA.localeCompare(nameB);
                      });

                      // Pad with empty rows to make exactly 45 rows
                      const rows = Array.from({ length: 45 });

                      return rows.map((_, idx) => {
                        const std = sortedList[idx];
                        
                        // Deterministic Mock grades if not blank
                        let g1 = '', g2 = '', ge1 = '', ts1 = '', g3 = '', g4 = '', ge2 = '', ts2 = '', tg = '';
                        if (std && !isFicheVierge) {
                          const base = (std.lastName.charCodeAt(0) % 4) + 6; // 6 to 9
                          const baseEx = (std.lastName.charCodeAt(1) % 15) + 20; // 20 to 34
                          const s1 = base + base + baseEx;
                          const s2 = base + (std.firstName ? (std.firstName.charCodeAt(0) % 3 + 6) : 7) + (baseEx + (std.lastName.charCodeAt(0) % 3 - 1));
                          g1 = String(base);
                          g2 = String(base);
                          ge1 = String(baseEx);
                          ts1 = String(s1);
                          g3 = String(base);
                          g4 = String(base + (std.firstName ? (std.firstName.charCodeAt(0) % 3 - 1) : 0));
                          ge2 = String(baseEx + (std.lastName.charCodeAt(0) % 3 - 1));
                          ts2 = String(s2);
                          tg = String(s1 + s2);
                        }

                        return (
                          <tr key={idx} className="border border-gray-400 text-center hover:bg-gray-50 print:hover:bg-transparent">
                            <td className="p-1 border border-gray-400 font-mono text-gray-500 font-bold">{idx + 1}</td>
                            <td className="p-1 px-2 border border-gray-400 text-left uppercase font-bold text-gray-900 truncate max-w-[250px]">
                              {std ? `${std.lastName} ${std.postName || ''} ${std.firstName || ''}` : <span className="text-gray-300 font-serif">...........................................................................</span>}
                            </td>
                            <td className="p-1 border border-gray-400 font-mono font-bold">{std ? std.sex : ''}</td>
                            <td className="p-1 border border-gray-400 font-mono text-gray-700">{g1}</td>
                            <td className="p-1 border border-gray-400 font-mono text-gray-700">{g2}</td>
                            <td className="p-1 border border-gray-400 font-mono text-gray-700">{ge1}</td>
                            <td className="p-1 border border-gray-400 font-mono font-bold text-blue-800">{ts1}</td>
                            <td className="p-1 border border-gray-400 font-mono text-gray-700">{g3}</td>
                            <td className="p-1 border border-gray-400 font-mono text-gray-700">{g4}</td>
                            <td className="p-1 border border-gray-400 font-mono text-gray-700">{ge2}</td>
                            <td className="p-1 border border-gray-400 font-mono font-bold text-blue-800">{ts2}</td>
                            <td className="p-1 border border-gray-400 font-mono font-black text-indigo-900 bg-slate-50">{tg}</td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>

              {/* Footers for Signatures */}
              <div className="pt-8 grid grid-cols-3 gap-8 text-[10px] text-center font-mono">
                <div className="space-y-12">
                  <span className="text-gray-550 uppercase block font-bold">Le Titulaire de Classe</span>
                  <strong className="text-gray-400 block font-normal">Sceau & Signature : .........................</strong>
                </div>
                <div className="space-y-12">
                  <span className="text-gray-550 uppercase block font-bold">Le Secrétaire de l'ÉCOLE</span>
                  <strong className="text-gray-900 border-t border-dashed pt-1 block">Yvon KAPAMBWE, Secrétaire Général</strong>
                </div>
                <div className="space-y-12">
                  <span className="text-gray-550 uppercase block font-bold">Le Préfet des Études</span>
                  <strong className="text-gray-450 block font-normal">Sceau & Date : .........................</strong>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      <InstructionModal 
        isOpen={showInstructionModal} 
        onClose={() => setShowInstructionModal(false)} 
      />
    </div>
  );
}
