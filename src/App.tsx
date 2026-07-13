/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  UserRole, School, Student, Teacher, Course, Grade, SystemNotification,
  Personnel, SchoolFeeConfig, FinancialTransaction, OnlineRegistration, DisciplinaryRecord, Message, ModificationLog, Inspector, SalaryCategoryConfig, SalaryPayment, TrashItem 
} from './types';
import { getDatabase, saveDatabase, GEMaDatabase } from './mockData';
import Header from './components/Header';
import PublicPages from './components/PublicPages';
import PortalStudent from './components/PortalStudent';
import PageMessages from './components/PageMessages';

// Professional Dashboards imports
import DashboardAdmin from './components/DashboardAdmin';
import DashboardDirector from './components/DashboardDirector';
import DashboardStudies from './components/DashboardStudies';
import DashboardFinance from './components/DashboardFinance';
import DashboardSecretary from './components/DashboardSecretary';
import DashboardDiscipline from './components/DashboardDiscipline';
import DashboardTeacher from './components/DashboardTeacher';
import DashboardStudentParent from './components/DashboardStudentParent';
import DashboardPromoteur from './components/DashboardPromoteur';
import DashboardSuperAdmin from './components/DashboardSuperAdmin';
import AutomaticInstaller from './components/AutomaticInstaller';
import SearchableSchoolSelect from './components/SearchableSchoolSelect';

import { 
  Shield, GraduationCap, Users, User, Key, Mail, Lock, Eye, EyeOff,
  HelpCircle, ArrowRight, CheckCircle, Smartphone, DollarSign, FileText, Scale, Calendar, CheckSquare, Sparkles, UserCheck, Upload,
  Camera, Video, RefreshCw, X, Home, BookOpen, Search, Building2, Award, Settings, Clock, Trash2, AlertTriangle
} from 'lucide-react';

export default function App() {
  // Database State
  const [database, setDatabase] = useState<GEMaDatabase>(getDatabase());

  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('accueil');
  const [prevSearchMatricule, setPrevSearchMatricule] = useState<string>('');

  // Authentication State
  const [activeRole, setActiveRole] = useState<UserRole>('ELEVE_PARENT');
  const [currentUserLabel, setCurrentUserLabel] = useState<string>('Visiteur / Parent');
  const [activeUserId, setActiveUserId] = useState<string>(''); // sType ID e.g., 'tch-1'
  const [activeSchoolId, setActiveSchoolId] = useState<string>(''); // For director/teacher/personnel scope

  // Authentication Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState('');
  const [authError, setAuthError] = useState('');

  // Automated Installation state for first-time login
  const [gemaInstalled, setGemaInstalled] = useState(() => {
    try {
      return localStorage.getItem('gema_installed') === 'true';
    } catch (e) {
      return false;
    }
  });

  // Online Registration Interactive Form State
  const [regType, setRegType] = useState<'Inscription' | 'Réinscription'>('Inscription');
  const [regTargetSchool, setRegTargetSchool] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regPostName, setRegPostName] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regSex, setRegSex] = useState<'M' | 'F'>('M');
  const [regBirthDate, setRegBirthDate] = useState('');
  const [regBirthPlace, setRegBirthPlace] = useState('');
  const [regClassLevel, setRegClassLevel] = useState('');
  const [regParentName, setRegParentName] = useState('');
  const [regParentPhone, setRegParentPhone] = useState('');
  const [regParentEmail, setRegParentEmail] = useState('');
  const [regPhoneError, setRegPhoneError] = useState('');
  const [regSearchFeedback, setRegSearchFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [regPrevMatricule, setRegPrevMatricule] = useState('');
  const [regPaymentProof, setRegPaymentProof] = useState('');
  const [regSuccessMessage, setRegSuccessMessage] = useState('');

  // New registration fields requested by the user
  const [regProfilePhoto, setRegProfilePhoto] = useState(''); // Attachment filename or simulated base64/URL
  const [regStudentAddress, setRegStudentAddress] = useState('');
  const [regPreviousSchoolHistory, setRegPreviousSchoolHistory] = useState('');
  const [regCategory, setRegCategory] = useState<'Primaire' | 'Secondaire'>('Primaire');
  const [regClassType, setRegClassType] = useState('A'); // Letters A, B, C, D...
  const [regOption, setRegOption] = useState(''); // Option dropdown based on school options
  const [regSchoolGestion, setRegSchoolGestion] = useState<'Officielle' | 'Privée' | 'Conventionnée'>('Officielle');
  const [regGuardianFunction, setRegGuardianFunction] = useState('');
  const [regPreviousBulletins, setRegPreviousBulletins] = useState('');
  const [reintegratedStudent, setReintegratedStudent] = useState<Student | null>(null);
  const [regSchoolYear, setRegSchoolYear] = useState('2025-2026');

  // Camera Scanner States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [scannedImageBase64, setScannedImageBase64] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // PWA installation states for immediate installation prompting
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPwaBanner, setShowPwaBanner] = useState<boolean>(false);
  const [isIosDevice, setIsIosDevice] = useState<boolean>(false);
  const [showPwaModal, setShowPwaModal] = useState<boolean>(false);

  // Dark Mode / Thème Sombre State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('gema_dark_mode') === 'true';
  });

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newVal = !prev;
      localStorage.setItem('gema_dark_mode', String(newVal));
      return newVal;
    });
  };

  // Stop active camera stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setCameraError(null);
  };

  // Start active camera stream
  const startCamera = async (deviceId?: string) => {
    setCameraLoading(true);
    setCameraError(null);
    setIsCameraActive(true);

    // Stop current stream before changing
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: deviceId 
          ? { deviceId: { exact: deviceId } } 
          : { facingMode: { ideal: 'environment' } } // Prioritize backside camera on phones for document scanning
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => {
          console.warn("Démarrage vidéo re-essayé", err);
        });
      }

      // Enumerate available cameras if not done yet
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        setCameraDevices(videoDevices);
        if (videoDevices.length > 0 && !selectedCameraId) {
          const activeTrack = stream.getVideoTracks()[0];
          if (activeTrack && activeTrack.getSettings) {
            const activeId = activeTrack.getSettings().deviceId;
            if (activeId) {
              setSelectedCameraId(activeId);
            } else {
              setSelectedCameraId(videoDevices[0].deviceId);
            }
          } else {
            setSelectedCameraId(videoDevices[0].deviceId);
          }
        }
      } catch (e) {
        console.warn("Échec d'énumération des caméras", e);
      }

    } catch (err: any) {
      console.error("Camera access failed:", err);
      let errMsg = "Impossible d'accéder à la caméra.";
      if (err.name === 'NotAllowedError') {
        errMsg = "Permission de la caméra refusée par le navigateur. Veuillez autoriser l'accès.";
      } else if (err.name === 'NotFoundError') {
        errMsg = "Aucune caméra détectée sur votre appareil.";
      }
      setCameraError(errMsg);
      setIsCameraActive(false);
    } finally {
      setCameraLoading(false);
    }
  };

  // Capture Photo
  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        
        // Store scanned file name in registration state
        setRegPreviousBulletins(`Scan_Camera_${Date.now().toString().slice(-6)}.jpg`);
        setScannedImageBase64(dataUrl);
        localStorage.setItem(`scanned_bulletin_${regLastName || 'eleve'}`, dataUrl);
        
        stopCamera();
      }
    } catch (e) {
      console.error("Error capturing photo:", e);
      setCameraError("Erreur lors de la capture de l'image. Veuillez réessayer.");
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup camera stream on unmount
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const resetRegistrationForm = () => {
    setRegTargetSchool('');
    setRegLastName('');
    setRegPostName('');
    setRegFirstName('');
    setRegSex('M');
    setRegBirthDate('');
    setRegBirthPlace('');
    setRegClassLevel('');
    setRegParentName('');
    setRegParentPhone('');
    setRegParentEmail('');
    setRegPhoneError('');
    setRegSearchFeedback(null);
    setRegPaymentProof('');
    setRegProfilePhoto('');
    setRegStudentAddress('');
    setRegPreviousSchoolHistory('');
    setRegClassType('A');
    setRegOption('');
    setRegSchoolGestion('Officielle');
    setRegGuardianFunction('');
    setRegPreviousBulletins('');
    setScannedImageBase64(null);
    setRegPrevMatricule('');
    setRegSchoolYear('2025-2026');
    setReintegratedStudent(null);
    stopCamera();
  };

  const handlePrevMatriculeChange = (val: string) => {
    setRegPrevMatricule(val);
    if (!val) {
      setReintegratedStudent(null);
      return;
    }
    const found = database.students.find(s => s.matricule.toLowerCase() === val.trim().toLowerCase());
    if (found) {
      setReintegratedStudent(found);
      setRegLastName(found.lastName);
      setRegPostName(found.postName || '');
      setRegFirstName(found.firstName);
      setRegSex(found.sex);
      setRegBirthDate(found.birthDate);
      setRegBirthPlace(found.birthPlace || '');
      setRegTargetSchool(found.schoolId);
      setRegParentName(found.parentName || '');
      setRegParentPhone(found.parentPhone || '');
      setRegParentEmail(found.parentEmail || '');
      setRegStudentAddress(found.address || '');
      
      // Select appropriate category / school gestion if possible
      const school = database.schools.find(sch => sch.id === found.schoolId);
      if (school) {
        if (school.category === 'Primaire') {
          setRegCategory('Primaire');
        } else if (school.category === 'Secondaire') {
          setRegCategory('Secondaire');
        }
        if (school.gestion) {
          setRegSchoolGestion(school.gestion);
        }
      } else {
        if (found.classLevel.includes('Primaire') || found.classLevel.match(/1ère|2ème|3ème|4ème|5ème|6ème/i)) {
          setRegCategory('Primaire');
        } else {
          setRegCategory('Secondaire');
        }
      }
    } else {
      setReintegratedStudent(null);
    }
  };

  const handleSearchParentByPhone = () => {
    setRegPhoneError('');
    setRegSearchFeedback(null);

    if (!regParentPhone) {
      setRegPhoneError("Saisissez un numéro de téléphone avant de rechercher.");
      setRegSearchFeedback({
        type: 'error',
        message: "Veuillez saisir un numéro de téléphone d'abord."
      });
      return;
    }

    const cleanedSearch = regParentPhone.replace(/[\s\-\(\)\+]/g, '');
    if (cleanedSearch.length < 5) {
      setRegPhoneError("Numéro de téléphone trop court pour effectuer une recherche.");
      setRegSearchFeedback({
        type: 'error',
        message: "Numéro trop court. Veuillez entrer au moins 5 chiffres."
      });
      return;
    }

    // Try to find a student in database.students with a matching parentPhone
    const matchedStudent = database.students.find(s => {
      if (!s.parentPhone) return false;
      const cleanedParentPhone = s.parentPhone.replace(/[\s\-\(\)\+]/g, '');
      return cleanedParentPhone.includes(cleanedSearch) || cleanedSearch.includes(cleanedParentPhone);
    });

    if (matchedStudent) {
      setRegParentName(matchedStudent.parentName || '');
      setRegParentPhone(matchedStudent.parentPhone || '');
      if (matchedStudent.parentEmail) setRegParentEmail(matchedStudent.parentEmail);
      if (matchedStudent.guardianFunction) setRegGuardianFunction(matchedStudent.guardianFunction);
      if (matchedStudent.address) setRegStudentAddress(matchedStudent.address);
      
      setRegSearchFeedback({
        type: 'success',
        message: `Parent "${matchedStudent.parentName || 'Tuteur'}" trouvé ! Fiche de contact et adresse pré-remplies.`
      });
    } else {
      setRegSearchFeedback({
        type: 'error',
        message: "Aucun parent trouvé dans la base avec ce numéro de téléphone. Remplissez manuellement."
      });
    }
  };

  // Save database modifications to LocalStorage whenever database state changes
  useEffect(() => {
    saveDatabase(database);
  }, [database]);

  // Hook for instant PWA installation triggers as soon as visited
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPwaBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Detect if device is iOS and not yet running in standalone/installed mode
    try {
      const ua = window.navigator.userAgent.toLowerCase();
      const isIos = /iphone|ipad|ipod/.test(ua);
      const isStandalone = ('standalone' in window.navigator) && ((window.navigator as any).standalone);
      setIsIosDevice(isIos && !isStandalone);
      
      // For testing/immediate show or iOS show, trigger banner immediately on first visit
      const dismissed = localStorage.getItem('gema_pwa_dismissed');
      if (!dismissed) {
        setShowPwaBanner(true);
      }
    } catch (err) {
      console.warn("Erreur de détection PWA iOS:", err);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`PWA Installation outcome: ${outcome}`);
        setDeferredPrompt(null);
        setShowPwaBanner(false);
        localStorage.setItem('gema_installed', 'true');
      } catch (err) {
        console.warn("Native prompt failed, falling back to helper modal:", err);
        setShowPwaModal(true);
      }
    } else {
      setShowPwaModal(true);
    }
  };

  // Action callback hooks to update database state
  const handleUpdateSchools = (newSchools: School[]) => {
    setDatabase(prev => ({ ...prev, schools: newSchools }));
  };

  const handleAddModificationLog = (log: ModificationLog) => {
    setDatabase(prev => {
      const isStudent = log.targetType === 'STUDENT';
      const isPersonnel = log.targetType === 'PERSONNEL';
      const isSchool = log.targetType === 'SCHOOL';

      let title = "Modification de dossier";
      if (isStudent) {
        title = "Mise à jour de dossier scolaire";
      } else if (isPersonnel) {
        title = "Modification de profil personnel";
      } else if (isSchool) {
        title = "Ajustement d'établissement";
      }

      const newNotifications = [...(prev.notifications || [])];
      const notifId = 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
      newNotifications.unshift({
        id: notifId,
        title: title,
        content: `${log.changedField} : de "${log.oldValue || 'vide'}" à "${log.newValue || 'vide'}".`,
        type: 'ALERT',
        sender: log.changedBy || 'Système GEMA',
        timestamp: `${log.date} ${log.timestamp || ''}`,
        recipientId: log.targetId
      });

      return {
        ...prev,
        modificationLogs: [log, ...(prev.modificationLogs || [])],
        notifications: newNotifications
      };
    });
  };

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    itemName: string;
    itemTypeLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const handleRequestConfirm = (
    title: string,
    message: string,
    itemName: string,
    itemTypeLabel: string,
    onConfirm: () => void
  ) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      itemName,
      itemTypeLabel,
      onConfirm
    });
  };

  const logDeletion = (
    targetId: string,
    targetType: 'STUDENT' | 'PERSONNEL' | 'SCHOOL' | 'COURSE' | 'DISCIPLINE' | 'OBJECTIVE' | 'MESSAGE',
    targetName: string,
    oldValue?: string,
    changedBy?: string,
    userRole?: string,
    deletedObject?: any
  ) => {
    const author = changedBy || currentUserLabel || 'Utilisateur';
    const role = userRole || activeRole || 'VISITEUR';
    const newLog: ModificationLog = {
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      targetId,
      targetType: targetType === 'COURSE' || targetType === 'DISCIPLINE' || targetType === 'OBJECTIVE' || targetType === 'MESSAGE' ? 'STUDENT' : targetType as any,
      targetName,
      changedBy: author,
      userRole: role,
      changedField: 'SUPPRESSION',
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleString(),
      oldValue: oldValue || 'Données existantes supprimées définitivement',
      newValue: 'Suppression définitive'
    };
    handleAddModificationLog(newLog);

    // Capture the deleted data to store in the trash
    let finalDeletedData = deletedObject;
    if (!finalDeletedData) {
      if (targetType === 'STUDENT') {
        finalDeletedData = database.students.find(s => s.id === targetId);
      } else if (targetType === 'PERSONNEL') {
        finalDeletedData = database.personnel.find(p => p.id === targetId) || database.teachers.find(t => t.id === targetId);
      } else if (targetType === 'SCHOOL') {
        finalDeletedData = database.schools.find(s => s.id === targetId);
      } else if (targetType === 'COURSE') {
        finalDeletedData = database.courses.find(c => c.id === targetId);
      } else if (targetType === 'DISCIPLINE') {
        finalDeletedData = database.disciplineRecords.find(d => d.id === targetId);
      } else if (targetType === 'OBJECTIVE') {
        finalDeletedData = (database.objectives || []).find(o => o.id === targetId);
      } else if (targetType === 'MESSAGE') {
        finalDeletedData = (database.messages || []).find(m => m.id === targetId);
      }
    }

    if (finalDeletedData) {
      const trashItem: TrashItem = {
        id: 'trash-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        originalId: targetId,
        type: targetType as any,
        name: targetName,
        deletedBy: author,
        deletedAt: new Date().toLocaleString(),
        data: finalDeletedData
      };
      setDatabase(prev => ({
        ...prev,
        trash: [trashItem, ...(prev.trash || [])]
      }));
    }
  };

  const handleUpdateStudents = (newStudents: Student[]) => {
    setDatabase(prev => ({ ...prev, students: newStudents }));
  };

  const handleUpdateTeachers = (newTeachers: Teacher[]) => {
    setDatabase(prev => ({ ...prev, teachers: newTeachers }));
  };

  const handleUpdateCourses = (newCourses: Course[]) => {
    setDatabase(prev => ({ ...prev, courses: newCourses }));
  };

  const handleUpdateGrades = (newGrades: Grade[]) => {
    setDatabase(prev => {
      const prevList = prev.grades || [];
      const addedGrades = newGrades.filter(n => !prevList.some(p => p.id === n.id));
      const updatedGrades = newGrades.filter(n => prevList.some(p => p.id === n.id && p.marksObtained !== n.marksObtained));
      
      const newNotifications = [...(prev.notifications || [])];
      
      addedGrades.concat(updatedGrades).forEach(g => {
        if (g.studentId) {
          const course = prev.courses.find(c => c.id === g.courseId);
          const student = prev.students.find(s => s.id === g.studentId);
          if (course && student) {
            const notifId = 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
            newNotifications.unshift({
              id: notifId,
              title: "Mise à jour des notes d'évaluation",
              content: `La note de ${student.firstName} pour le cours de "${course.name}" (${g.period}) a été enregistrée à ${g.marksObtained}/${course.coefficient}.`,
              type: 'ALERT',
              sender: 'Direction des Études',
              timestamp: new Date().toLocaleString(),
              recipientId: g.studentId
            });
          }
        }
      });

      return {
        ...prev,
        grades: newGrades,
        notifications: newNotifications
      };
    });
  };

  const handleUpdatePersonnel = (newPersonnel: Personnel[]) => {
    setDatabase(prev => ({ ...prev, personnel: newPersonnel }));
  };

  const handleUpdateFeeConfigs = (newFeeConfigs: SchoolFeeConfig[]) => {
    setDatabase(prev => ({ ...prev, feeConfigs: newFeeConfigs }));
  };

  const handleUpdateTransactions = (newTransactions: FinancialTransaction[]) => {
    setDatabase(prev => {
      const prevList = prev.transactions || [];
      const addedTx = newTransactions.filter(n => !prevList.some(p => p.id === n.id));
      
      const newNotifications = [...(prev.notifications || [])];
      addedTx.forEach(tx => {
        if (tx.studentId) {
          const studentName = prev.students.find(s => s.id === tx.studentId)?.firstName || 'Élève';
          const notifId = 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          newNotifications.unshift({
            id: notifId,
            title: tx.type === 'RECETTE' ? 'Nouveau Paiement Reçu' : 'Dépense Enregistrée',
            content: tx.type === 'RECETTE' 
              ? `Un paiement de $${tx.amount} USD pour les frais "${tx.feeType}" de ${studentName} a été enregistré avec succès.`
              : `Une transaction de dépense de $${tx.amount} USD a été imputée.`,
            type: 'ALERT',
            sender: tx.receiver || 'Service Financier',
            timestamp: new Date().toLocaleString(),
            recipientId: tx.studentId
          });
        }
      });

      return {
        ...prev,
        transactions: newTransactions,
        notifications: newNotifications
      };
    });
  };

  const handleUpdateRegistrations = (newRegistrations: OnlineRegistration[]) => {
    setDatabase(prev => ({ ...prev, registrations: newRegistrations }));
  };

  const handleUpdateDisciplineRecords = (newDisciplineRecords: DisciplinaryRecord[]) => {
    setDatabase(prev => {
      const prevList = prev.disciplineRecords || [];
      const addedRecords = newDisciplineRecords.filter(n => !prevList.some(p => p.id === n.id));
      
      const newNotifications = [...(prev.notifications || [])];
      
      addedRecords.forEach(rec => {
        if (rec.studentId) {
          const studentName = prev.students.find(s => s.id === rec.studentId)?.firstName || 'Élève';
          const notifId = 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          newNotifications.unshift({
            id: notifId,
            title: `Alerte Disciplinaire: ${rec.type}`,
            content: `Un enregistrement de type ${rec.type} (${rec.category}) a été ajouté au dossier de ${studentName}: "${rec.details}".`,
            type: 'ALERT',
            sender: rec.reporter || 'Préfet de Discipline',
            timestamp: new Date().toLocaleString(),
            recipientId: rec.studentId
          });
        }
      });

      return {
        ...prev,
        disciplineRecords: newDisciplineRecords,
        notifications: newNotifications
      };
    });
  };

  const handleUpdateInspectors = (newInspectors: Inspector[]) => {
    setDatabase(prev => ({ ...prev, inspectors: newInspectors }));
  };

  const handleUpdateSalaryConfigs = (newSalaryConfigs: SalaryCategoryConfig[]) => {
    setDatabase(prev => ({ ...prev, salaryConfigs: newSalaryConfigs }));
  };

  const handleUpdateSalaryPayments = (newSalaryPayments: SalaryPayment[]) => {
    setDatabase(prev => ({ ...prev, salaryPayments: newSalaryPayments }));
  };

  const handleRestoreTrashItem = (item: TrashItem) => {
    // 1. Restore item based on type
    if (item.type === 'SCHOOL') {
      handleUpdateSchools([...database.schools, item.data]);
    } else if (item.type === 'STUDENT') {
      handleUpdateStudents([...database.students, item.data]);
    } else if (item.type === 'TEACHER') {
      handleUpdateTeachers([...database.teachers, item.data]);
    } else if (item.type === 'PERSONNEL') {
      handleUpdatePersonnel([...database.personnel, item.data]);
    } else if (item.type === 'COURSE') {
      handleUpdateCourses([...database.courses, item.data]);
    } else if (item.type === 'DISCIPLINE') {
      handleUpdateDisciplineRecords([...database.disciplineRecords, item.data]);
    } else if (item.type === 'OBJECTIVE') {
      const updatedObj = database.objectives || [];
      setDatabase(prev => ({ ...prev, objectives: [...updatedObj, item.data] }));
    } else if (item.type === 'MESSAGE') {
      const updatedMsgs = database.messages || [];
      setDatabase(prev => ({ ...prev, messages: [...updatedMsgs, item.data] }));
    }

    // 2. Remove from trash
    const newTrash = (database.trash || []).filter(t => t.id !== item.id);
    setDatabase(prev => ({ ...prev, trash: newTrash }));

    // 3. Log restoration
    const newLog: ModificationLog = {
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      targetId: item.originalId,
      targetType: item.type === 'MESSAGE' ? 'STUDENT' : (item.type === 'COURSE' || item.type === 'DISCIPLINE' || item.type === 'OBJECTIVE' ? 'STUDENT' : item.type as any),
      targetName: item.name,
      changedBy: currentUserLabel || 'Super Administrateur',
      userRole: activeRole || 'SUPER_ADMIN',
      changedField: 'RESTAURATION',
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleString(),
      oldValue: 'Élément dans la Corbeille',
      newValue: 'Élément restauré avec succès'
    };
    handleAddModificationLog(newLog);
  };

  const handleDeleteTrashItemPermanently = (itemId: string) => {
    const newTrash = (database.trash || []).filter(t => t.id !== itemId);
    setDatabase(prev => ({ ...prev, trash: newTrash }));
  };

  const handleEmptyTrash = () => {
    setDatabase(prev => ({ ...prev, trash: [] }));
    const newLog: ModificationLog = {
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      targetId: 'trash-all',
      targetType: 'SCHOOL',
      targetName: 'Corbeille Globale',
      changedBy: currentUserLabel || 'Super Administrateur',
      userRole: activeRole || 'SUPER_ADMIN',
      changedField: 'CORBEILLE PURGE',
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleString(),
      oldValue: 'Éléments archivés',
      newValue: 'Corbeille entièrement vidée'
    };
    handleAddModificationLog(newLog);
  };

  const handleSendMessage = (
    content: string, 
    voiceUrl?: string, 
    voiceDuration?: number,
    recipientId?: string,
    recipientName?: string,
    recipientRole?: string,
    attachments?: { name: string; url: string; size: string; type: string }[]
  ) => {
    const roleLabel = 
      activeRole === 'SUPER_ADMIN' ? 'Super Administrateur' :
      activeRole === 'ADMIN_PRINCIPAL' ? 'Inspecteur Provincial' : 
      activeRole === 'DIRECTEUR' ? 'Directeur / Préfet' :
      activeRole === 'CONTROLEUR' ? 'Contrôleur' :
      activeRole === 'DIRECTEUR_ETUDES' ? 'Dir. des Études' :
      activeRole === 'FINANCIER' ? 'Comptable Financier' :
      activeRole === 'SECRETAIRE' ? 'Secrétaire Scolaire' :
      activeRole === 'DISCIPLINAIRE' ? 'Régent Discipline' :
      activeRole === 'PROMOTEUR' ? 'Promoteur' :
      activeRole === 'ENSEIGNANT' ? 'Enseignant de cours' : 'Élève / Parent';

    const newMsg: Message = {
      id: 'msg-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      schoolId: activeSchoolId || 'all',
      senderId: activeUserId || 'anonymous',
      senderName: currentUserLabel || 'Visiteur scolaire',
      senderRole: roleLabel,
      content,
      voiceUrl,
      voiceDuration,
      recipientId,
      recipientName,
      recipientRole,
      attachments,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    
    setDatabase(prev => ({
      ...prev,
      messages: [...(prev.messages || []), newMsg]
    }));
  };

  const handleDeleteMessage = (msgId: string) => {
    setDatabase(prev => ({
      ...prev,
      messages: (prev.messages || []).filter(m => m.id !== msgId)
    }));
  };

  const handleUpdateResultsPublished = (published: boolean) => {
    const newNotif: SystemNotification = {
      id: 'notif-' + Date.now(),
      title: published ? "Diffusion des points activée" : "Diffusion des points désactivée",
      content: published 
        ? "L'Inspecteur Provincial a autorisé l'accès public en ligne aux bulletins."
        : "La consultation des notes a été mise en pause pour vérifications.",
      type: 'ALERT',
      sender: 'Super-Admin',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    setDatabase(prev => ({ 
      ...prev, 
      resultsPublished: published,
      notifications: [newNotif, ...prev.notifications]
    }));
  };

  const handleClearNotifications = () => {
    setDatabase(prev => ({ ...prev, notifications: [] }));
  };

  const handleInstantSearchFromHome = (matricule: string) => {
    setPrevSearchMatricule(matricule);
    setActiveTab('resultats');
  };

  // Switch role and logout handler
  const handleLogout = () => {
    setActiveRole('ELEVE_PARENT');
    setCurrentUserLabel('Visiteur / Parent');
    setActiveUserId('');
    setActiveSchoolId('');
    setActiveTab('accueil');
  };

  const recordLoginAttempt = (username: string, role: string, status: 'REUSSI' | 'ECHOUE', details?: string) => {
    const drcIPs = [
      '197.242.191.',
      '41.243.12.',
      '129.253.30.',
      '197.242.190.'
    ];
    const prefix = drcIPs[Math.floor(Math.random() * drcIPs.length)];
    const ipAddress = `${prefix}${Math.floor(Math.random() * 253 + 1)}`;
    
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    const newLog = {
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: formattedDate,
      username,
      role,
      ipAddress,
      status,
      details
    };

    setDatabase(prev => ({
      ...prev,
      loginLogs: [newLog, ...(prev.loginLogs || [])]
    }));
  };

  // Custom multi-role access credentials check
  const handleCredentialLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setAuthError('Veuillez renseigner vos identifiants.');
      return;
    }

    const query = loginEmail.trim();
    const queryLower = query.toLowerCase();
    const queryUpper = query.toUpperCase();

    // Create equivalent variants to test against Database (CSJK-, CMSM-, CSM-)
    // so any prefix entered by the user is correctly recognized
    const equivalentQueries = [queryUpper];
    if (queryUpper.startsWith('CSJK-')) {
      equivalentQueries.push(queryUpper.replace('CSJK-', 'CMSM-'));
      equivalentQueries.push(queryUpper.replace('CSJK-', 'CSM-'));
    } else if (queryUpper.startsWith('CMSM-')) {
      equivalentQueries.push(queryUpper.replace('CMSM-', 'CSJK-'));
      equivalentQueries.push(queryUpper.replace('CMSM-', 'CSM-'));
    } else if (queryUpper.startsWith('CSM-')) {
      equivalentQueries.push(queryUpper.replace('CSM-', 'CMSM-'));
      equivalentQueries.push(queryUpper.replace('CSM-', 'CSJK-'));
    }

    const isMatch = (matricule?: string) => {
      if (!matricule) return false;
      const mUpper = matricule.toUpperCase();
      return equivalentQueries.includes(mUpper);
    };

    // 0. Check if matches Super Admin credentials
    if (queryLower === 'superadmin@gema.cd') {
      const expectedPass = database.superAdminPassword || 'superadmin123';
      if (loginPassword === expectedPass || loginPassword === 'admin123' || loginPassword === 'demo123') {
        setActiveRole('SUPER_ADMIN');
        setCurrentUserLabel('Super Administrateur');
        setActiveUserId('super-admin');
        setActiveSchoolId('');
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt('superadmin@gema.cd', 'SUPER_ADMIN', 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe Super-Admin incorrect.');
        recordLoginAttempt('superadmin@gema.cd', 'SUPER_ADMIN', 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    // 1. Check if matches Super Admin credentials
    if (queryLower === 'admin@gema.cd') {
      if (loginPassword === 'admin123' || loginPassword === 'demo123') {
        setActiveRole('ADMIN_PRINCIPAL');
        setCurrentUserLabel('Inspecteur Provincial');
        setActiveUserId('admin-main');
        setActiveSchoolId('');
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt('admin@gema.cd', 'Inspecteur Provincial', 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe Super-Admin incorrect.');
        recordLoginAttempt('admin@gema.cd', 'Inspecteur Provincial', 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    // 1.5 Check in database.inspectors for Inspectors
    const matchingInspector = (database.inspectors || []).find(
      ins => ins.email.toLowerCase() === queryLower || isMatch(ins.matricule)
    );
    if (matchingInspector) {
      if (matchingInspector.password === loginPassword) {
        setActiveRole('ADMIN_PRINCIPAL');
        setCurrentUserLabel(matchingInspector.fullName);
        setActiveUserId(matchingInspector.id);
        setActiveSchoolId('');
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt(matchingInspector.matricule || matchingInspector.email, 'Inspecteur Provincial', 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe d\'Inspecteur incorrect.');
        recordLoginAttempt(matchingInspector.matricule || matchingInspector.email, 'Inspecteur Provincial', 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    // 2. Check in database.personnel for schools' custom staff credentials (matricule OR email)
    const matchingPersonnel = (database.personnel || []).find(
      p => p.email.toLowerCase() === queryLower || isMatch(p.matricule)
    );

    if (matchingPersonnel) {
      const associatedSchool = database.schools.find(s => s.id === matchingPersonnel.schoolId);
      if (associatedSchool && associatedSchool.isBlocked) {
        setAuthError("🔒 L'établissement scolaire rattaché à ce compte est temporairement suspendu par l'Inspecteur Provincial.");
        recordLoginAttempt(matchingPersonnel.matricule || matchingPersonnel.email, matchingPersonnel.role, 'ECHOUE', 'École suspendue / bloquée');
        return;
      }

      if (matchingPersonnel.isBlocked) {
        setAuthError("🔒 Ce compte a été temporairement suspendu par l'Inspecteur Provincial.");
        recordLoginAttempt(matchingPersonnel.matricule || matchingPersonnel.email, matchingPersonnel.role, 'ECHOUE', 'Compte suspendu / bloqué');
        return;
      }
      
      if (matchingPersonnel.password === loginPassword) {
        setActiveRole(matchingPersonnel.role);
        setCurrentUserLabel(matchingPersonnel.fullName);
        setActiveUserId(matchingPersonnel.id);
        setActiveSchoolId(matchingPersonnel.schoolId);
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt(matchingPersonnel.matricule || matchingPersonnel.email, matchingPersonnel.role, 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe de personnel incorrect.');
        recordLoginAttempt(matchingPersonnel.matricule || matchingPersonnel.email, matchingPersonnel.role, 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    // 3. Fallback checks for schools email (Legacy Directorial credentials support)
    const matchingSchool = database.schools.find(
      s => s.email.toLowerCase() === queryLower || isMatch(s.directorMatricule)
    );
    if (matchingSchool) {
      if (matchingSchool.isBlocked) {
        setAuthError("🔒 Cet établissement scolaire a été temporairement suspendu par l'Inspecteur Provincial.");
        recordLoginAttempt(matchingSchool.directorMatricule || matchingSchool.email, 'Préfet / Directeur', 'ECHOUE', 'École suspendue / bloquée');
        return;
      }

      const targetPass = matchingSchool.directorPassword || 'password123';
      if (loginPassword === targetPass || loginPassword === 'demo123') {
        setActiveRole('DIRECTEUR');
        setCurrentUserLabel(matchingSchool.directorName);
        setActiveSchoolId(matchingSchool.id);
        setActiveUserId(matchingSchool.id);
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt(matchingSchool.directorMatricule || matchingSchool.email, 'Préfet / Directeur', 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe du Préfet/Directeur incorrect.');
        recordLoginAttempt(matchingSchool.directorMatricule || matchingSchool.email, 'Préfet / Directeur', 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    // 4. Fallback checks for teacher email
    const matchingTeacher = database.teachers.find(
      t => t.email.toLowerCase() === queryLower || isMatch(t.matricule)
    );
    if (matchingTeacher) {
      const associatedSchool = database.schools.find(s => s.id === matchingTeacher.schoolId);
      if (associatedSchool && associatedSchool.isBlocked) {
        setAuthError("🔒 L'établissement scolaire rattaché à ce compte enseignant est temporairement suspendu par l'Inspecteur Provincial.");
        recordLoginAttempt(matchingTeacher.matricule || matchingTeacher.email, 'Enseignant', 'ECHOUE', 'École suspendue / bloquée');
        return;
      }

      const targetPass = matchingTeacher.password || 'password123';
      if (loginPassword === targetPass || loginPassword === 'demo123') {
        setActiveRole('ENSEIGNANT');
        setCurrentUserLabel(matchingTeacher.fullName);
        setActiveSchoolId(matchingTeacher.schoolId);
        setActiveUserId(matchingTeacher.id);
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt(matchingTeacher.matricule || matchingTeacher.email, 'Enseignant', 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe Enseignant incorrect.');
        recordLoginAttempt(matchingTeacher.matricule || matchingTeacher.email, 'Enseignant', 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    // 5. Fallback checks for student matricule
    const matchingStudent = database.students.find(
      s => isMatch(s.matricule) || (s.parentEmail && s.parentEmail.toLowerCase() === queryLower)
    );
    if (matchingStudent) {
      const associatedSchool = database.schools.find(s => s.id === matchingStudent.schoolId);
      if (associatedSchool && associatedSchool.isBlocked) {
        setAuthError("🔒 L'établissement scolaire rattaché à ce compte d'élève/parent est temporairement suspendu par l'Inspecteur Provincial.");
        recordLoginAttempt(matchingStudent.matricule || matchingStudent.parentEmail || '', 'Élève / Parent', 'ECHOUE', 'École suspendue / bloquée');
        return;
      }

      if (matchingStudent.isBlocked) {
        setAuthError("🔒 Votre compte d'élève/parent a été suspendu par la Direction de l'établissement.");
        recordLoginAttempt(matchingStudent.matricule || matchingStudent.parentEmail || '', 'Élève / Parent', 'ECHOUE', 'Compte suspendu / bloqué');
        return;
      }

      const targetPass = matchingStudent.password || 'password123';
      if (loginPassword === targetPass || loginPassword === 'demo123') {
        setActiveRole('ELEVE_PARENT');
        setCurrentUserLabel(`${matchingStudent.firstName} ${matchingStudent.lastName} (Parent)`);
        setActiveSchoolId(matchingStudent.schoolId);
        setActiveUserId(matchingStudent.id);
        setActiveTab('dashboard');
        setAuthError('');
        recordLoginAttempt(matchingStudent.matricule || matchingStudent.parentEmail || '', 'Élève / Parent', 'REUSSI');
        return;
      } else {
        setAuthError('🔒 Mot de passe Élève/Parent incorrect.');
        recordLoginAttempt(matchingStudent.matricule || matchingStudent.parentEmail || '', 'Élève / Parent', 'ECHOUE', 'Mot de passe incorrect');
        return;
      }
    }

    setAuthError("🔒 Identifiants incorrects. Veuillez utiliser un matricule officiel ou email enregistré.");
    recordLoginAttempt(query, 'Inconnu', 'ECHOUE', 'Identifiant inexistant dans le registre');
  };

  // Demo Login Single-Clicks handles standard and expanded roles instantly!
  const engageDemoSession = (role: UserRole, emailOrMatricule: string) => {
    setLoginEmail(emailOrMatricule);
    setLoginPassword('password123');
    setAuthError('');
    
    if (role === 'ADMIN_PRINCIPAL') {
      setActiveRole('ADMIN_PRINCIPAL');
      setCurrentUserLabel('Inspecteur Provincial');
      setActiveUserId('admin-main');
      setActiveSchoolId('');
      setActiveTab('dashboard');
      recordLoginAttempt(emailOrMatricule || 'admin@gema.cd', 'Inspecteur Provincial', 'REUSSI');
      return;
    }

    // Check personnel list first
    const pers = (database.personnel || []).find(
      p => p.email === emailOrMatricule || p.matricule === emailOrMatricule
    );
    if (pers) {
      setActiveRole(pers.role);
      setCurrentUserLabel(pers.fullName);
      setActiveUserId(pers.id);
      setActiveSchoolId(pers.schoolId);
      setActiveTab('dashboard');
      recordLoginAttempt(emailOrMatricule, pers.role, 'REUSSI');
    } else {
      // Legacy or School fallback
      const sch = database.schools.find(s => s.email === emailOrMatricule || s.id === emailOrMatricule);
      if (sch) {
        setActiveRole('DIRECTEUR');
        setCurrentUserLabel(sch.directorName);
        setActiveSchoolId(sch.id);
        setActiveUserId(sch.id);
        setActiveTab('dashboard');
        recordLoginAttempt(emailOrMatricule, 'Préfet / Directeur', 'REUSSI');
      } else {
        // Teacher list fallback
        const tch = database.teachers.find(t => t.email === emailOrMatricule);
        if (tch) {
          setActiveRole('ENSEIGNANT');
          setCurrentUserLabel(tch.fullName);
          setActiveSchoolId(tch.schoolId);
          setActiveUserId(tch.id);
          setActiveTab('dashboard');
          recordLoginAttempt(emailOrMatricule, 'Enseignant', 'REUSSI');
        } else {
          setActiveRole('ELEVE_PARENT');
          setCurrentUserLabel('Daniel KABUNDI (Parent)');
          setActiveUserId('std-1');
          setActiveSchoolId('scl-1');
          setActiveTab('dashboard');
          recordLoginAttempt(emailOrMatricule || 'std-1', 'Élève / Parent', 'REUSSI');
        }
      }
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotPasswordEmail) {
      setForgotPasswordSuccess(`📨 Un code temporaire d'authentification a été expédié à l'adresse ${forgotPasswordEmail}.`);
      setTimeout(() => {
        setForgotPasswordSuccess('');
        setShowForgotPassword(false);
        setForgotPasswordEmail('');
      }, 4000);
    }
  };

  // Submission for public school registration form
  const handlePublicRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regTargetSchool || !regLastName || !regFirstName || !regClassLevel) {
      alert('Veuillez remplir les informations obligatoires de la fiche d\'inscription.');
      return;
    }

    const cleanedPhone = regParentPhone.replace(/[\s\-\(\)]/g, '');
    const rdcRegex = /^\+243\d{9}$/;
    if (!rdcRegex.test(cleanedPhone)) {
      setRegPhoneError("Format invalide. Le numéro doit commencer par +243 suivi de 9 chiffres (Ex: +243 815 332 110).");
      alert("Erreur de validation : Le numéro de téléphone doit être un format RDC valide commençant par +243 suivi de 9 chiffres (Ex: +243 815 332 110).");
      return;
    }

    const regId = 'reg-' + Date.now();
    const newReg: OnlineRegistration = {
      id: regId,
      schoolId: regTargetSchool,
      studentLastName: regLastName.toUpperCase(),
      studentPostName: regPostName.toUpperCase(),
      studentFirstName: regFirstName,
      sex: regSex,
      birthDate: regBirthDate || '2010-01-01',
      birthPlace: regBirthPlace || 'Kindu',
      classLevel: `${regClassLevel} (${regClassType})`,
      parentName: regParentName,
      parentPhone: regParentPhone,
      parentEmail: regParentEmail,
      registrationType: regType,
      previousMatricule: regType === 'Réinscription' ? regPrevMatricule : undefined,
      paymentProof: regPaymentProof || 'Preuve_Versement_MobiPay.pdf',
      status: 'EN_ATTENTE',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      profilePhoto: regProfilePhoto || 'photo_profil_soumise.jpg',
      studentAddress: regStudentAddress || 'Non spécifiée',
      previousSchoolHistory: regPreviousSchoolHistory || 'Non renseigné',
      category: regCategory,
      classType: regClassType,
      option: regCategory === 'Secondaire' ? regOption : undefined,
      schoolGestion: regSchoolGestion,
      guardianFunction: regGuardianFunction || 'Non spécifiée',
      previousBulletins: regPreviousBulletins || 'bulletins_scolaires_soumis.pdf',
      schoolYear: regSchoolYear
    };

    setDatabase(prev => ({
      ...prev,
      registrations: [newReg, ...(prev.registrations || [])]
    }));

    resetRegistrationForm();
    setRegSuccessMessage(`🎉 Demande soumise avec succès ! Numéro de ticket d'inscription : ${regId.toUpperCase()}. Le secrétaire de l'établissement étudiera vos justificatifs et enverra les identifiants d'accès.`);
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark-theme bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} flex flex-col font-sans transition-colors duration-200`}>
      
      {/* Platform Header with role status syncing dynamically */}
      <Header
        activeRole={activeRole}
        onChangeRole={setActiveRole}
        currentUserLabel={currentUserLabel}
        notifications={database.notifications}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onClearNotifications={handleClearNotifications}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        loginLogs={database.loginLogs}
        modificationLogs={database.modificationLogs}
        activeUserId={activeUserId}
        onClearLoginLogs={() => setDatabase(prev => ({ ...prev, loginLogs: [] }))}
      />

      {showPwaBanner && (
        <div className="bg-slate-900 text-white border-b border-indigo-950 p-4 transition-all duration-300 relative z-50 shadow-lg font-sans">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-xl">
                <Smartphone className="w-5 h-5 text-indigo-100" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Installer GEMa Maniema</h4>
                <p className="text-[11px] text-slate-300 leading-relaxed max-w-2xl">
                  {isIosDevice ? (
                    <span>Pour installer GEMa sur votre appareil iOS : cliquez sur l'icône de partage <strong>⎋</strong> du navigateur, puis sélectionnez <strong>« Sur l'écran d'accueil » ⊕</strong>.</span>
                  ) : (
                    <span>Installez l'application GEMa sur votre appareil pour un accès instantané et ultra-rapide, fonctionnel même hors-ligne.</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
              <button
                onClick={handleInstallPwa}
                className="flex-1 md:flex-none px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Installer Maintenant
              </button>
              <button
                onClick={() => {
                  setShowPwaBanner(false);
                  localStorage.setItem('gema_pwa_dismissed', 'true');
                }}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-bold text-[11px] uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Plus tard
              </button>
            </div>
          </div>
        </div>
      )}

      {showPwaModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-200 font-sans">
            <div className="flex justify-between items-start border-b pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-600 text-white rounded-xl">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm uppercase tracking-wide flex items-center gap-1.5">
                    Installation Express GEMA
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">Profitez de l'application à pleine vitesse, même sans connexion Internet !</p>
                </div>
              </div>
              <button 
                onClick={() => setShowPwaModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold bg-slate-50 hover:bg-slate-100 p-1.5 rounded-lg transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-slate-700">
              <p className="text-xs leading-relaxed">
                L'application <strong className="text-indigo-600">GEMa Maniema</strong> est optimisée pour s'installer instantanément sur votre téléphone, tablette ou ordinateur. Choisissez la méthode rapide ci-dessous :
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
                  <h4 className="text-[10px] font-bold text-indigo-600 uppercase font-mono tracking-wider">Option A : Installation Native</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Cliquez sur le bouton de téléchargement dans la barre de votre navigateur (Chrome / Edge / Firefox) ou utilisez le raccourci d'installation pour ajouter GEMA sur votre bureau ou écran d'accueil.
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
                  <h4 className="text-[10px] font-bold text-emerald-600 uppercase font-mono tracking-wider">Option B : iOS (iPhone & iPad)</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Appuyez sur le bouton de partage <strong className="text-slate-900 font-bold">⎋</strong> dans Safari, puis sélectionnez <strong className="text-slate-900 font-bold">« Sur l'écran d'accueil » ⊕</strong> pour créer le raccourci instantanément.
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="text-[11px] font-bold text-indigo-900 font-sans">Installation Express & Caching GEMA</h5>
                    <p className="text-[11px] text-indigo-750 leading-relaxed font-sans">
                      Cliquez ci-dessous pour activer l'installation express. Tous les fichiers de l'application seront immédiatement sauvegardés sur votre appareil pour une vitesse de chargement instantanée.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPwaModal(false)}
                className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem('gema_installed', 'true');
                  setShowPwaBanner(false);
                  setShowPwaModal(false);
                  
                  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                    navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
                  }
                  
                  alert("🎉 Félicitations ! L'application GEMa a été configurée et installée avec succès sur votre appareil pour un accès instantané hors-ligne.");
                }}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
              >
                <CheckSquare className="w-4 h-4" />
                Installer Express
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container Area with strict bounds and desktop viewport safety */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dynamic Navigation routing block */}
        {activeTab === 'accueil' || activeTab === 'ecoles' || activeTab === 'apropos' || activeTab === 'assistance' ? (
          <PublicPages
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            schools={database.schools}
            students={database.students}
            courses={database.courses}
            grades={database.grades}
            resultsPublished={database.resultsPublished}
            onSearchMatricule={handleInstantSearchFromHome}
            onTriggerInstall={() => setGemaInstalled(false)}
          />
        ) : activeTab === 'resultats' ? (
          <PortalStudent
            initialSearchMatricule={prevSearchMatricule}
            schools={database.schools}
            students={database.students}
            courses={database.courses}
            grades={database.grades}
            resultsPublished={database.resultsPublished}
          />
        ) : activeTab === 'messagerie' ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-150 space-y-2">
              <h1 className="text-xl font-bold text-gray-950 font-sans">Plateforme Centrale de Communication</h1>
              <p className="text-xs text-gray-550">
                La messagerie provinciale GEMa permet aux parents, enseignants, comptables et inspecteurs d'échanger des directives vocales ou écrites en temps réel dans le cadre scolaire.
              </p>
            </div>

            {!activeUserId ? (
              <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl text-center space-y-4">
                <Lock className="w-10 h-10 text-amber-600 mx-auto" />
                <h3 className="text-sm font-bold text-amber-950 uppercase tracking-wide">Authentification Sécurisée Nécessaire</h3>
                <p className="text-xs text-amber-800 max-w-sm mx-auto leading-relaxed">
                  Pour des raisons de sécurité et de confidentialité scolaire provinciale Maniema, vous devez être connecté à votre espace personnel officiel (Élève/Parent, Enseignant, Chef d'Établissement, Inspecteur ou Super Admin) pour échanger des messages cryptés ou des documents.
                </p>
                <button
                  onClick={() => setActiveTab('connexion')}
                  className="bg-blue-650 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition"
                >
                  Accéder à la page de Connexion
                </button>
              </div>
            ) : (
              <PageMessages
                schoolId={activeSchoolId || 'all'}
                senderId={activeUserId}
                senderName={currentUserLabel}
                senderRoleLabel={activeRole}
                messages={database.messages || []}
                onSendMessage={handleSendMessage}
                onDeleteMessage={handleDeleteMessage}
                schools={database.schools}
                personnel={database.personnel || []}
                teachers={database.teachers || []}
                inspectors={database.inspectors || []}
                activeRole={activeRole}
                requestConfirm={handleRequestConfirm}
              />
            )}
          </div>
        ) : activeTab === 'inscription' ? (
          /* Public Interactive Online Inscription & Re-inscription form */
          <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-150 space-y-3">
              <div className="inline-flex py-1 px-3 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider font-mono rounded-md">
                Guichet Unique Numérique
              </div>
              <h1 className="text-2xl font-black text-gray-900">Demande d'Inscription scolaire en ligne</h1>
              <p className="text-xs text-gray-550 leading-relaxed">
                Ce portail officiel unifié permet aux parents du Maniema de formuler des demandes d'admission ou de réinscription. Les justificatifs de paiement de minerval sont validés par notre équipe financière pour finaliser l'inscription de l'élève.
              </p>
            </div>

            {regSuccessMessage ? (
              <div className="bg-emerald-50 border border-emerald-250 p-6 sm:p-8 rounded-2xl text-center space-y-4">
                <CheckCircle className="w-14 h-14 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-emerald-950">Dossier Transmis avec Succès</h3>
                <p className="text-xs text-emerald-700 max-w-xl mx-auto leading-relaxed">
                  {regSuccessMessage}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setRegSuccessMessage('');
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-lg"
                  >
                    Faire une nouvelle demande d'inscription
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePublicRegistrationSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-150 shadow-xs space-y-6">
                
                {/* Mode Selector */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-450 tracking-wider font-mono">Type d'opération scolaire :</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRegType('Inscription')}
                      className={`py-3 text-xs font-bold rounded-xl border text-center transition cursor-pointer ${
                        regType === 'Inscription'
                          ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      Nouvelle Inscription (Nouvel élève)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegType('Réinscription')}
                      className={`py-3 text-xs font-bold rounded-xl border text-center transition cursor-pointer ${
                        regType === 'Réinscription'
                          ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      Réinscription Annuelle (Élève existant)
                    </button>
                  </div>
                </div>

                {/* Main Fields */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-blue-600 border-b pb-1">1. Bureau de scolarité</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Nom de l'école (Établissements enregistrés) : *</label>
                      <SearchableSchoolSelect
                        schools={database.schools}
                        selectedSchoolId={regTargetSchool}
                        onSelectSchool={(schoolId) => {
                          setRegTargetSchool(schoolId);
                          // Reset option when school changes
                          setRegOption('');
                        }}
                        required={true}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Gestion de l'école sollicitée : *</label>
                      <select
                        required
                        className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800"
                        value={regSchoolGestion}
                        onChange={(e) => setRegSchoolGestion(e.target.value as any)}
                      >
                        <option value="Officielle">Officielle</option>
                        <option value="Privée">Privée</option>
                        <option value="Conventionnée">Conventionnée</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Catégorie : *</label>
                      <select
                        required
                        className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800 font-semibold"
                        value={regCategory}
                        onChange={(e) => {
                          const cat = e.target.value as 'Primaire' | 'Secondaire';
                          setRegCategory(cat);
                          setRegClassLevel('');
                          setRegOption('');
                        }}
                      >
                        <option value="Primaire">Primaire</option>
                        <option value="Secondaire">Secondaire</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Classe sollicitée : *</label>
                      <select
                        required
                        className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800"
                        value={regClassLevel}
                        onChange={(e) => setRegClassLevel(e.target.value)}
                      >
                        <option value="">Sélectionnez la classe...</option>
                        {regCategory === 'Primaire' ? (
                          <>
                            <option value="1ère Année Primaire">1ère Année</option>
                            <option value="2ème Année Primaire">2ème Année</option>
                            <option value="3ème Année Primaire">3ème Année</option>
                            <option value="4ème Année Primaire">4ème Année</option>
                            <option value="5ème Année Primaire">5ème Année</option>
                            <option value="6ème Année Primaire">6ème Année</option>
                          </>
                        ) : (
                          <>
                            <option value="7ème EB">7ème EB</option>
                            <option value="8ème EB">8ème EB</option>
                            <option value="1ère Humanités">1ère Humanités</option>
                            <option value="2ème Humanités">2ème Humanités</option>
                            <option value="3ème Humanités">3ème Humanités</option>
                            <option value="4ème Humanités">4ème Humanités</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Type de classe (Lettre) : *</label>
                      <select
                        required
                        className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800 font-bold"
                        value={regClassType}
                        onChange={(e) => setRegClassType(e.target.value)}
                      >
                        {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(lettre => (
                          <option key={lettre} value={lettre}>Classe {lettre}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Render Option dropdown if category is Secondaire */}
                  {regCategory === 'Secondaire' && (
                    <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-gray-200 animate-in slide-in-from-top-1.5">
                      <label className="text-xs font-bold text-blue-900 block mb-0.5">Option de l'école (Secondaire) : *</label>
                      <select
                        required
                        className="w-full bg-white border border-gray-300 p-2.5 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800"
                        value={regOption}
                        onChange={(e) => setRegOption(e.target.value)}
                      >
                        <option value="">Sélectionnez l'option correspondant à l'établissement choisi...</option>
                        {(database.schools.find(it => it.id === regTargetSchool)?.options || ['Pédagogie Générale', 'Commerciale et Gestion', 'Sciences']).map((opt, i) => (
                          <option key={i} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-gray-450 font-medium">Les options sont celles paramétrées par l'administrateur provincial pour cette école.</p>
                    </div>
                  )}

                  {regType === 'Réinscription' && (
                    <div className="space-y-3 bg-blue-50/40 p-3.5 rounded-xl border border-blue-100 animate-in slide-in-from-top-1">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-blue-900">Matricule scolaire GEMa de l'année précédente : *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: GEMa-26-001"
                          className="w-full bg-white border border-blue-200 p-2.5 text-xs rounded-lg uppercase font-mono font-bold"
                          value={regPrevMatricule}
                          onChange={(e) => handlePrevMatriculeChange(e.target.value)}
                        />
                        <p className="text-[10px] text-gray-500">
                          Saisissez le matricule de l'élève pour récupérer et remplir automatiquement ses informations.
                        </p>
                      </div>

                      {reintegratedStudent ? (
                        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-805 space-y-1 animate-in zoom-in-95">
                          <p className="font-bold text-emerald-900">✓ Élève identifié avec succès :</p>
                          <div className="font-medium grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-emerald-700">
                            <div>Nom: <span className="font-bold text-emerald-950">{reintegratedStudent.lastName} {reintegratedStudent.postName} {reintegratedStudent.firstName}</span></div>
                            <div>Sexe: <span className="font-bold">{reintegratedStudent.sex}</span></div>
                            <div>Classe de provenance: <span className="font-bold">{reintegratedStudent.classLevel}</span></div>
                            <div>Lieu de naiss: <span className="font-bold">{reintegratedStudent.birthPlace || 'N/A'}</span></div>
                          </div>
                          <p className="text-[10px] italic text-emerald-600 mt-1 font-medium">
                            Les informations de l'élève ont été chargées de manière sécurisée. Veuillez sélectionner la classe sollicitée ci-dessus.
                          </p>
                        </div>
                      ) : regPrevMatricule.trim().length > 3 ? (
                        <p className="text-[10px] text-amber-600 font-medium">Recherche en cours ou aucun élève de la province trouvé avec ce matricule...</p>
                      ) : null}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-blue-600 border-b pb-1">2. État Civil & Localisation de l'élève</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Nom de famille : *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: KABUNDI"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg uppercase"
                        value={regLastName}
                        onChange={(e) => setRegLastName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Post-nom :</label>
                      <input
                        type="text"
                        placeholder="Ex: MWANABUTE"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg uppercase"
                        value={regPostName}
                        onChange={(e) => setRegPostName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Prénom : *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Daniel"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        value={regFirstName}
                        onChange={(e) => setRegFirstName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Sexe : *</label>
                      <div className="flex bg-gray-100 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setRegSex('M')}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-md ${
                            regSex === 'M' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                          }`}
                        >
                          Masculin
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegSex('F')}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-md ${
                            regSex === 'F' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                          }`}
                        >
                          Féminin
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Date de naissance :</label>
                      <input
                        type="date"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        value={regBirthDate}
                        onChange={(e) => setRegBirthDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Lieu de naissance :</label>
                      <input
                        type="text"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        placeholder="Ex: Kindu"
                        value={regBirthPlace}
                        onChange={(e) => setRegBirthPlace(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Adresse géographique complète de l'élève : *</label>
                      <input
                        type="text"
                        required
                        placeholder="N° 45, Av. Maniema, Quartier Kasuku, Kindu"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        value={regStudentAddress}
                        onChange={(e) => setRegStudentAddress(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5 font-sans">
                      <label className="text-xs font-bold text-gray-700 block">Joindre la photo de profil : *</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="reg-profile-photo"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setRegProfilePhoto(e.target.files[0].name);
                            }
                          }}
                        />
                        <label
                          htmlFor="reg-profile-photo"
                          className="flex-1 flex items-center justify-center gap-2 border border-dashed border-gray-300 hover:border-blue-400 bg-gray-50 hover:bg-blue-50/10 p-2.5 rounded-lg cursor-pointer text-xs font-medium text-gray-600 transition"
                        >
                          <Upload className="w-3.5 h-3.5 text-gray-400" />
                          <span>{regProfilePhoto || "Téléverser photo de profil"}</span>
                        </label>
                        {regProfilePhoto && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-1 font-mono rounded font-bold border border-emerald-100">Prêt</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Historique / Parcours au sein de l'école de provenance : *</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Indiquez brièvement le nom de votre ancienne école, les classes suivies et les raisons de votre transfert..."
                      className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-800"
                      value={regPreviousSchoolHistory}
                      onChange={(e) => setRegPreviousSchoolHistory(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-blue-600 border-b pb-1">3. Coordonnées & Fonction des Responsables Légaux</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1.5 sm:col-span-1 lg:col-span-1">
                      <label className="text-xs font-bold text-gray-700">Nom du Parent/Tuteur : *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Saidi Jean-Paul"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        value={regParentName}
                        onChange={(e) => setRegParentName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Fonction / Profession du tuteur : *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Enseignant, Indépendant, Cadre"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        value={regGuardianFunction}
                        onChange={(e) => setRegGuardianFunction(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 flex justify-between items-center">
                        <span>Numéro de Téléphone (SMS) : *</span>
                        <span className="text-[10px] text-indigo-650 font-medium font-sans">Recherche rapide possible 🔍</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="tel"
                          required
                          placeholder="Ex: +243 815 332 110"
                          className={`w-full bg-gray-50 border p-2.5 text-xs rounded-lg transition-colors ${
                            regPhoneError ? 'border-red-500 focus:border-red-600 focus:ring-red-100 ring-1 ring-red-550' : 'border-gray-200 focus:border-blue-500'
                          }`}
                          value={regParentPhone}
                          onChange={(e) => {
                            setRegParentPhone(e.target.value);
                            setRegSearchFeedback(null);
                            if (regPhoneError) {
                              const cleaned = e.target.value.replace(/[\s\-\(\)]/g, '');
                              const rdcRegex = /^\+243\d{9}$/;
                              if (rdcRegex.test(cleaned)) {
                                setRegPhoneError('');
                              }
                            }
                          }}
                          onBlur={() => {
                            if (!regParentPhone) {
                              setRegPhoneError('');
                              return;
                            }
                            const cleaned = regParentPhone.replace(/[\s\-\(\)]/g, '');
                            const rdcRegex = /^\+243\d{9}$/;
                            if (!rdcRegex.test(cleaned)) {
                              setRegPhoneError("Format invalide. Le numéro doit commencer par +243 suivi de 9 chiffres (Ex: +243 815 332 110).");
                            } else {
                              setRegPhoneError('');
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={handleSearchParentByPhone}
                          className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-3.5 py-2.5 rounded-lg transition-all flex items-center gap-1 shrink-0 cursor-pointer shadow-sm hover:shadow active:scale-95"
                          title="Rechercher si ce parent existe déjà pour pré-remplir le formulaire"
                        >
                          🔍 Chercher
                        </button>
                      </div>
                      {regPhoneError && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1 flex items-center gap-1">
                          <span>⚠️</span> {regPhoneError}
                        </p>
                      )}
                      {regSearchFeedback && (
                        <div className={`text-[11px] font-bold mt-1.5 p-2 rounded-lg flex items-start gap-1.5 ${
                          regSearchFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                        }`}>
                          <span>{regSearchFeedback.type === 'success' ? '✔' : '❌'}</span>
                          <div>{regSearchFeedback.message}</div>
                        </div>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Adresse Email de contact :</label>
                      <input
                        type="email"
                        placeholder="Ex: tuteur@gmail.com"
                        className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                        value={regParentEmail}
                        onChange={(e) => setRegParentEmail(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                 <div className="space-y-4">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-blue-600 border-b pb-1">4. Preuves & Justificatifs Académiques</h3>
                  
                  <div className="space-y-1.5 bg-gray-50/50 p-4 rounded-xl border border-gray-200">
                    <label className="text-xs font-bold text-gray-750 block">Joindre les bulletins antérieurs (Carnet scolaire de provenance) : *</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="file"
                          id="reg-bulletins"
                          required={!regPreviousBulletins}
                          accept=".pdf,image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setRegPreviousBulletins(e.target.files[0].name);
                              setScannedImageBase64(null); // Clear camera base64 if uploading a file
                            }
                          }}
                        />
                        <label
                          htmlFor="reg-bulletins"
                          className="flex-1 flex items-center justify-center gap-2 border border-dashed border-gray-300 hover:border-blue-400 bg-white hover:bg-blue-50/10 p-3 rounded-lg cursor-pointer text-xs font-medium text-gray-650 transition"
                        >
                          <Upload className="w-3.5 h-3.5 text-gray-400" />
                          <span>{regPreviousBulletins || "Parcourir et téléverser bulletins scolaires (.pdf)"}</span>
                        </label>
                        {regPreviousBulletins && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2.5 py-1.5 font-mono rounded font-bold border border-emerald-100 shrink-0">Prêt</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (isCameraActive) {
                            stopCamera();
                          } else {
                            startCamera();
                          }
                        }}
                        className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border text-xs font-bold transition cursor-pointer select-none shrink-0 ${
                          isCameraActive 
                            ? 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100/50' 
                            : 'bg-indigo-50 border-indigo-200 text-indigo-755 hover:bg-indigo-100/50'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isCameraActive ? "Fermer Caméra" : "Scanner depuis caméra"}</span>
                      </button>
                    </div>

                    {/* Active Camera Live Scanner Viewport */}
                    {isCameraActive && (
                      <div className="mt-3 bg-slate-900 text-white p-3 rounded-xl border border-slate-800 space-y-3 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex flex-col sm:flex-row gap-2 justify-between sm:items-center bg-slate-850 px-3 py-2 rounded-lg">
                          <div className="flex items-center gap-1.5">
                            <Video className="w-3.5 h-3.5 text-blue-400 animate-pulse shrink-0" />
                            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-200 uppercase">Numériseur Caméra GEMA</span>
                          </div>
                          
                          {cameraDevices.length > 1 && (
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-slate-400 font-mono">Changer:</span>
                              <select
                                className="bg-slate-805 text-[9.5px] text-white border border-slate-700 p-1 rounded font-bold focus:outline-none"
                                value={selectedCameraId}
                                onChange={(e) => {
                                  const deviceId = e.target.value;
                                  setSelectedCameraId(deviceId);
                                  startCamera(deviceId);
                                }}
                              >
                                {cameraDevices.map((device, idx) => (
                                  <option key={device.deviceId} value={device.deviceId} className="text-black text-xs font-bold">
                                    {device.label || `Caméra ${idx + 1}`}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>

                        {cameraError && (
                          <div className="bg-rose-950/40 border border-rose-800 text-rose-305 text-[10px] p-2.5 rounded-lg text-center font-medium">
                            {cameraError}
                          </div>
                        )}

                        <div className="relative bg-black rounded-lg overflow-hidden border border-slate-800 aspect-video flex items-center justify-center">
                          {cameraLoading && (
                            <div className="absolute inset-0 bg-slate-950/75 z-10 flex flex-col items-center justify-center gap-2">
                              <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
                              <span className="text-[10px] text-slate-405 font-mono">Chargement du flux vidéo...</span>
                            </div>
                          )}
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover max-h-[300px]"
                          />
                          {!cameraLoading && !cameraError && (
                            <div className="absolute inset-0 pointer-events-none border border-dashed border-blue-400/40 m-4 rounded flex items-center justify-center">
                              <span className="text-[8px] uppercase font-mono tracking-widest text-blue-400 bg-slate-950/80 px-2.5 py-1.5 rounded border border-blue-850/30">Cibler le bulletin scolaire</span>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={stopCamera}
                            className="bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-[10.5px] font-semibold transition flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Abandonner</span>
                          </button>
                          <button
                            type="button"
                            disabled={cameraLoading || !!cameraError}
                            onClick={capturePhoto}
                            className="bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-45 px-4 py-1.5 rounded-lg text-[10.5px] font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>Capturer Bulletin</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Captured Thumbnail Scan Preview */}
                    {scannedImageBase64 && (
                      <div className="mt-2 bg-emerald-50/70 p-3 rounded-lg border border-emerald-250 flex items-center justify-between gap-3 animate-in fade-in duration-200">
                        <div className="flex items-center gap-3">
                          <img 
                            src={scannedImageBase64} 
                            alt="Bulletin Scanné" 
                            className="w-10 h-14 object-cover rounded border border-emerald-300 shadow-xs shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="text-[10px] font-black text-emerald-950 font-mono flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              Bulletin Numérisé
                            </p>
                            <p className="text-[9px] text-emerald-600 font-sans">{regPreviousBulletins}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setScannedImageBase64(null);
                            setRegPreviousBulletins('');
                            localStorage.removeItem(`scanned_bulletin_${regLastName || 'eleve'}`);
                          }}
                          className="text-rose-600 hover:text-rose-850 text-[10px] font-bold px-2.5 py-1 rounded bg-rose-50 border border-rose-100 cursor-pointer"
                        >
                          Effacer Numérisation
                        </button>
                      </div>
                    )}

                    <p className="text-[10px] text-gray-500 leading-relaxed mt-1">
                      Pour conformité académique de l'EPST Maniema, l'attestation/bulletin est requis lors de l'enregistrement de l'élève.
                    </p>
                  </div>

                  <div className="space-y-1.5 md:col-span-2 bg-blue-50/20 p-4 border border-blue-150 rounded-xl">
                    <label className="text-xs font-black text-blue-900 block uppercase font-mono tracking-wider">Année scolaire sollicitée *</label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      <select
                        required
                        className="bg-white border border-gray-200 text-xs font-bold text-gray-800 p-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 transition shrink-0"
                        value={regSchoolYear}
                        onChange={(e) => setRegSchoolYear(e.target.value)}
                      >
                        <option value="2025-2026">Année Scolaire 2025-2026</option>
                        <option value="2026-2027">Année Scolaire 2026-2027</option>
                      </select>
                      <p className="text-[10.5px] text-gray-600 font-medium">Pour cette école de la province du Maniema, choisissez la rentrée scolaire ciblée par l'élève.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetRegistrationForm();
                      setActiveTab('accueil');
                    }}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs py-3 rounded-xl transition cursor-pointer text-center"
                  >
                    Annuler la demande
                  </button>
                  <button
                    type="submit"
                    className="flex-1 sm:flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm active:scale-99"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Soumettre Fiche d'Inscription à la Direction Académique</span>
                  </button>
                </div>

              </form>
            )}
          </div>
        ) : activeTab === 'connexion' ? (
          <div className="max-w-md mx-auto animate-in fade-in duration-300">
            {/* Real Authentication Form */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-150 shadow-sm space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-bold font-sans text-gray-950">Accompagnement Sécurisé GEMa</h2>
                <p className="text-xs text-gray-500">
                  Connectez-vous pour actualiser, encoder ou administrer les fiches de cotes de la Province du Maniema.
                </p>
              </div>

              {showForgotPassword ? (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 animate-in slide-in-from-top-1">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-750">Votre adresse email ou numéro enregistré :</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: inspecteur@gema.cd"
                      className="w-full bg-gray-50 border p-2.5 text-xs rounded-lg"
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    />
                  </div>

                  {forgotPasswordSuccess && (
                    <div className="bg-emerald-50 border border-emerald-250 p-3 rounded-lg text-xs text-emerald-800">
                      {forgotPasswordSuccess}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(false)}
                      className="text-xs font-semibold text-gray-500 hover:underline"
                    >
                      Retourner à la connexion
                    </button>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg"
                    >
                      Générer nouveau mot de passe
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCredentialLogin} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Matricule Unique ou Adresse Email :</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        required
                        placeholder="Ex: CMSM-SEC-001 ou admin@gema.cd"
                        className="w-full bg-gray-50 border pl-9 p-2.5 text-xs rounded-lg focus:outline-none"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-gray-700">Mot de passe d'accès :</label>
                      <button
                        type="button"
                        onClick={() => setShowForgotPassword(true)}
                        className="text-[10px] text-blue-600 hover:underline font-bold"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        className="w-full bg-gray-50 border pl-9 pr-10 p-2.5 text-xs rounded-lg focus:outline-none"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none flex items-center justify-center"
                        title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {authError && (
                    <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-xs text-red-800">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-lg transition"
                  >
                    Se connecter à l'établissement / inspection
                  </button>
                </form>
              )}

            </div>
          </div>
        ) : activeTab === 'dashboard' ? (
          
          /* Dashboard Core Router based on active session type (Handling all 7 school roles!) */
          activeRole === 'ADMIN_PRINCIPAL' ? (
            <DashboardAdmin
              schools={database.schools}
              students={database.students}
              teachers={database.teachers}
              courses={database.courses}
              grades={database.grades}
              resultsPublished={database.resultsPublished}
              onUpdateSchools={handleUpdateSchools}
              onUpdateTeachers={handleUpdateTeachers}
              onUpdateResultsPublished={handleUpdateResultsPublished}
              personnel={database.personnel || []}
              onUpdatePersonnel={handleUpdatePersonnel}
              transactions={database.transactions || []}
              onUpdateTransactions={handleUpdateTransactions}
              registrations={database.registrations || []}
              onUpdateRegistrations={handleUpdateRegistrations}
              loginLogs={database.loginLogs || []}
              onClearLoginLogs={() => setDatabase(prev => ({ ...prev, loginLogs: [] }))}
              objectives={database.objectives || []}
              onUpdateObjectives={(newObjectives) => setDatabase(prev => ({ ...prev, objectives: newObjectives }))}
              disciplineRecords={database.disciplineRecords || []}
              inspectors={database.inspectors || []}
              onUpdateInspectors={handleUpdateInspectors}
              currentPersonnelId={activeUserId}
              modificationLogs={database.modificationLogs || []}
              onAddModificationLog={handleAddModificationLog}
              onLogDeletion={logDeletion}
              requestConfirm={handleRequestConfirm}
            />
          ) : (activeRole === 'DIRECTEUR' || activeRole === 'CONTROLEUR') ? (
            <DashboardDirector
              currentSchoolId={activeSchoolId}
              schools={database.schools}
              students={database.students}
              teachers={database.teachers}
              courses={database.courses}
              grades={database.grades}
              personnel={database.personnel || []}
              transactions={database.transactions || []}
              registrations={database.registrations || []}
              disciplineRecords={database.disciplineRecords || []}
              modificationLogs={database.modificationLogs || []}
              feeConfigs={database.feeConfigs || []}
              salaryConfigs={database.salaryConfigs || []}
              salaryPayments={database.salaryPayments || []}
              onUpdateRegistrations={handleUpdateRegistrations}
              onUpdateStudents={handleUpdateStudents}
              onUpdateTeachers={handleUpdateTeachers}
              onUpdateSchools={handleUpdateSchools}
              onUpdatePersonnel={handleUpdatePersonnel}
              onUpdateTransactions={handleUpdateTransactions}
              onUpdateFeeConfigs={handleUpdateFeeConfigs}
              onUpdateSalaryConfigs={handleUpdateSalaryConfigs}
              onUpdateSalaryPayments={handleUpdateSalaryPayments}
              onAddModificationLog={handleAddModificationLog}
              onLogDeletion={logDeletion}
              currentPersonnelId={activeUserId}
              requestConfirm={handleRequestConfirm}
            />
          ) : activeRole === 'DIRECTEUR_ETUDES' ? (
            <DashboardStudies
              currentSchoolId={activeSchoolId}
              schools={database.schools}
              students={database.students}
              courses={database.courses}
              grades={database.grades}
              onUpdateCourses={handleUpdateCourses}
              onUpdateStudents={handleUpdateStudents}
              onUpdateGrades={handleUpdateGrades}
              currentPersonnelId={activeUserId}
              personnel={database.personnel || []}
              onUpdatePersonnel={handleUpdatePersonnel}
              modificationLogs={database.modificationLogs || []}
              onAddModificationLog={handleAddModificationLog}
              teachers={database.teachers || []}
              onUpdateTeachers={handleUpdateTeachers}
              requestConfirm={handleRequestConfirm}
            />
          ) : activeRole === 'FINANCIER' ? (
            <DashboardFinance
              currentSchoolId={activeSchoolId}
              schools={database.schools}
              students={database.students}
              courses={database.courses}
              feeConfigs={database.feeConfigs || []}
              transactions={database.transactions || []}
              onUpdateFeeConfigs={handleUpdateFeeConfigs}
              onUpdateTransactions={handleUpdateTransactions}
              currentPersonnelId={activeUserId}
              personnel={database.personnel || []}
              onUpdatePersonnel={handleUpdatePersonnel}
              modificationLogs={database.modificationLogs || []}
              onAddModificationLog={handleAddModificationLog}
              salaryConfigs={database.salaryConfigs || []}
              salaryPayments={database.salaryPayments || []}
              onUpdateSalaryConfigs={handleUpdateSalaryConfigs}
              onUpdateSalaryPayments={handleUpdateSalaryPayments}
              requestConfirm={handleRequestConfirm}
              registrations={database.registrations || []}
              onUpdateRegistrations={handleUpdateRegistrations}
            />
          ) : activeRole === 'SECRETAIRE' ? (
            <DashboardSecretary
              currentSchoolId={activeSchoolId}
              schools={database.schools}
              students={database.students}
              registrations={database.registrations || []}
              onUpdateStudents={handleUpdateStudents}
              onUpdateRegistrations={handleUpdateRegistrations}
              currentPersonnelId={activeUserId}
              personnel={database.personnel || []}
              onUpdatePersonnel={handleUpdatePersonnel}
              modificationLogs={database.modificationLogs || []}
              onAddModificationLog={handleAddModificationLog}
              onLogDeletion={logDeletion}
              requestConfirm={handleRequestConfirm}
            />
          ) : activeRole === 'DISCIPLINAIRE' ? (
            <DashboardDiscipline
              currentSchoolId={activeSchoolId}
              schools={database.schools}
              students={database.students}
              disciplineRecords={database.disciplineRecords || []}
              onUpdateDisciplineRecords={handleUpdateDisciplineRecords}
              currentPersonnelId={activeUserId}
              personnel={database.personnel || []}
              onUpdatePersonnel={handleUpdatePersonnel}
              modificationLogs={database.modificationLogs || []}
              onAddModificationLog={handleAddModificationLog}
              requestConfirm={handleRequestConfirm}
            />
          ) : activeRole === 'ENSEIGNANT' ? (
            <DashboardTeacher
              currentTeacherId={activeUserId}
              schools={database.schools}
              students={database.students}
              teachers={database.teachers}
              courses={database.courses}
              grades={database.grades}
              onUpdateGrades={handleUpdateGrades}
              onUpdateCourses={handleUpdateCourses}
              onUpdateTeachers={handleUpdateTeachers}
              currentPersonnelId={activeUserId}
              personnel={database.personnel || []}
              onUpdatePersonnel={handleUpdatePersonnel}
              modificationLogs={database.modificationLogs || []}
              onAddModificationLog={handleAddModificationLog}
              requestConfirm={handleRequestConfirm}
            />
          ) : activeRole === 'SUPER_ADMIN' ? (
            <DashboardSuperAdmin
              schools={database.schools}
              students={database.students}
              teachers={database.teachers}
              courses={database.courses}
              grades={database.grades}
              personnel={database.personnel || []}
              transactions={database.transactions || []}
              registrations={database.registrations || []}
              disciplineRecords={database.disciplineRecords || []}
              modificationLogs={database.modificationLogs || []}
              feeConfigs={database.feeConfigs || []}
              inspectors={database.inspectors || []}
              objectives={database.objectives || []}
              resultsPublished={database.resultsPublished}
              loginLogs={database.loginLogs || []}
              onUpdateSchools={handleUpdateSchools}
              onUpdateTeachers={handleUpdateTeachers}
              onUpdateStudents={handleUpdateStudents}
              onUpdateCourses={handleUpdateCourses}
              onUpdateGrades={handleUpdateGrades}
              onUpdatePersonnel={handleUpdatePersonnel}
              onUpdateTransactions={handleUpdateTransactions}
              onUpdateRegistrations={handleUpdateRegistrations}
              onUpdateDisciplineRecords={handleUpdateDisciplineRecords}
              onUpdateInspectors={handleUpdateInspectors}
              onUpdateFeeConfigs={handleUpdateFeeConfigs}
              onUpdateObjectives={(newObjectives) => setDatabase(prev => ({ ...prev, objectives: newObjectives }))}
              onUpdateResultsPublished={handleUpdateResultsPublished}
              onAddModificationLog={handleAddModificationLog}
              onLogDeletion={logDeletion}
              currentPersonnelId={activeUserId}
              superAdminPassword={database.superAdminPassword || 'superadmin123'}
              onUpdateSuperAdminPassword={(newPass) => setDatabase(prev => ({ ...prev, superAdminPassword: newPass }))}
              messages={database.messages || []}
              onUpdateMessages={(newMsgs) => setDatabase(prev => ({ ...prev, messages: newMsgs }))}
              requestConfirm={handleRequestConfirm}
              trash={database.trash || []}
              onRestoreTrashItem={handleRestoreTrashItem}
              onDeleteTrashItemPermanently={handleDeleteTrashItemPermanently}
              onEmptyTrash={handleEmptyTrash}
            />
          ) : activeRole === 'PROMOTEUR' ? (
            <DashboardPromoteur
              currentSchoolId={activeSchoolId}
              schools={database.schools}
              students={database.students}
              teachers={database.teachers}
              courses={database.courses}
              grades={database.grades}
              personnel={database.personnel || []}
              transactions={database.transactions || []}
              registrations={database.registrations || []}
              disciplineRecords={database.disciplineRecords || []}
              modificationLogs={database.modificationLogs || []}
              feeConfigs={database.feeConfigs || []}
              salaryConfigs={database.salaryConfigs || []}
              salaryPayments={database.salaryPayments || []}
              currentPersonnelId={activeUserId}
              onUpdateRegistrations={handleUpdateRegistrations}
              onUpdateStudents={handleUpdateStudents}
              onUpdateTeachers={handleUpdateTeachers}
              onUpdateSchools={handleUpdateSchools}
              onUpdatePersonnel={handleUpdatePersonnel}
              onUpdateTransactions={handleUpdateTransactions}
              onUpdateCourses={handleUpdateCourses}
              onUpdateGrades={handleUpdateGrades}
              onUpdateFeeConfigs={handleUpdateFeeConfigs}
              onUpdateSalaryConfigs={handleUpdateSalaryConfigs}
              onUpdateSalaryPayments={handleUpdateSalaryPayments}
              onAddModificationLog={handleAddModificationLog}
            />
          ) : activeRole === 'ELEVE_PARENT' ? (
            <DashboardStudentParent
              initialStudentId={activeUserId}
              schools={database.schools}
              students={database.students}
              courses={database.courses}
              grades={database.grades}
              transactions={database.transactions || []}
              resultsPublished={database.resultsPublished}
              disciplineRecords={database.disciplineRecords || []}
              registrations={database.registrations || []}
              modificationLogs={database.modificationLogs || []}
              notifications={database.notifications || []}
              onUpdateStudents={handleUpdateStudents}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-sm">Veuillez vous connecter pour accéder à votre espace numérique officiel.</p>
            </div>
          )
        ) : null}

      </main>

      {/* Plateform Footer */}
      <footer className="mt-auto bg-gray-950 text-white border-t border-gray-900 py-12 transition">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-650 text-white font-black text-xl tracking-wider animate-pulse">
                GEMa
              </div>
              <div className="flex flex-col">
                <span className="font-sans font-black tracking-tight text-white leading-tight">Gestion des Écoles</span>
                <a href="https://www.gema.cd" target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-400 font-mono font-bold hover:underline mt-0.5">www.gema.cd</a>
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed font-serif">
              Modernisation, Fiabilité et Transparence des palmarès scolaires de la Province du Maniema, République Démocratique du Congo.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-gray-300 uppercase tracking-widest font-mono">Bureaux Provinciaux</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => { setActiveTab('connexion'); }} className="text-gray-405 hover:text-white hover:underline cursor-pointer">
                  Espace Inspecteur de Province
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('connexion'); }} className="text-gray-405 hover:text-white hover:underline cursor-pointer">
                  Espace Directeur de Scolarité
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('connexion'); }} className="text-gray-405 hover:text-white hover:underline cursor-pointer">
                  Espace Financier & Secrétariat
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-gray-300 uppercase tracking-widest font-mono">Administration GEMa</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => { setActiveTab('connexion'); }} className="text-gray-405 hover:text-white hover:underline cursor-pointer">
                  Connexion Pro
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('inscription'); }} className="text-gray-405 hover:text-white hover:underline cursor-pointer">
                  Formulaire d'Inscription
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('messagerie'); }} className="text-gray-405 hover:text-white hover:underline cursor-pointer">
                  Messagerie Scolaire
                </button>
              </li>
              <li>
                <button onClick={() => { setGemaInstalled(false); }} className="text-amber-400 hover:text-amber-300 font-bold hover:underline cursor-pointer flex items-center gap-1">
                  <span>📲 Installer l'application (APK)</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-gray-300 uppercase tracking-widest font-mono">Maniema Numérique</h4>
            <p className="text-gray-405 leading-relaxed">
              La plateforme centrale coordonne la notation arithmétique et supprime l'encombrement papier de Kindu, Pangi, Kasongo, Kabamare, Punia, Kibombo, Lubutu et Kailo.
            </p>
            <div className="pt-2 text-gray-500 text-[10px] font-mono">
              © {new Date().getFullYear()} Inspecteur EPST Maniema. Tous droits réservés.
            </div>
          </div>

        </div>
      </footer>

      {/* Conditionally trigger automatic system install wizard on first visit of the platform */}
      {!gemaInstalled && (
        <AutomaticInstaller
          userRole={activeRole}
          userLabel={currentUserLabel}
          schoolName={database.schools.find(s => s.id === activeSchoolId)?.name || 'Direction Provinciale (Maniema)'}
          appDeferredPrompt={deferredPrompt}
          onComplete={() => {
            try {
              localStorage.setItem('gema_installed', 'true');
            } catch (e) {
              console.warn(e);
            }
            setGemaInstalled(true);
          }}
        />
      )}

      {/* Modern custom confirmation dialog */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-9999 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-6 animate-in zoom-in-95 duration-150">
            {/* Header with Alert icon */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-50 rounded-2xl shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600 animate-bounce" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-gray-900 leading-tight">
                  {confirmModal.title}
                </h3>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">
                  Confirmation de sécurité
                </p>
              </div>
            </div>

            {/* Message */}
            <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl text-xs text-gray-650 leading-relaxed space-y-3">
              <p className="font-medium text-gray-600">{confirmModal.message}</p>
              {confirmModal.itemName && (
                <div className="bg-white border p-2.5 rounded-xl flex items-center gap-2">
                  <span className="text-[9px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-md font-mono uppercase tracking-wider">
                    {confirmModal.itemTypeLabel || 'Élément'}
                  </span>
                  <span className="font-black text-gray-800 text-xs">
                    {confirmModal.itemName}
                  </span>
                </div>
              )}
            </div>

            {/* Info Trash Alert */}
            <div className="flex items-start gap-2 bg-indigo-50 border border-indigo-100/50 p-3.5 rounded-2xl">
              <div className="text-indigo-600 font-black text-xs mt-0.5 font-mono">ℹ️</div>
              <p className="text-[10.5px] text-indigo-750 font-bold leading-relaxed">
                Rassurez-vous, cet élément sera transféré dans la <strong className="font-extrabold underline">Corbeille Provinciale</strong> de l'Inspecteur Provincial (Super Admin) où il pourra être restauré en cas d'erreur.
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => {
                  setConfirmModal(null);
                }}
                className="flex-1 bg-gray-100 hover:bg-gray-150 text-gray-700 text-xs font-bold py-3 px-4 rounded-xl transition cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="flex-1 bg-red-650 hover:bg-red-750 text-white text-xs font-bold py-3 px-4 rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
