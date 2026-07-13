import React, { useState, useEffect, useRef } from 'react';
import { Message, UserRole, School, Personnel, Teacher, Inspector } from '../types';
import { 
  Mic, Send, Volume2, User, Play, Square, MessageSquare, ShieldAlert, 
  Paperclip, FileText, Download, Share2, Trash2, Eye, HelpCircle, 
  AlertCircle, Sparkles, CheckCircle, Search, Settings, Filter, 
  Users, ChevronRight, Lock, FileImage, X, Copy, Check,
  Folder, FolderOpen, Plus, FolderPlus, FileSpreadsheet, Pause, FileDown
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface PageMessagesProps {
  schoolId: string;
  senderId: string;
  senderName: string;
  senderRoleLabel: string;
  messages: Message[];
  onSendMessage: (
    content: string, 
    voiceUrl?: string, 
    voiceDuration?: number,
    recipientId?: string,
    recipientName?: string,
    recipientRole?: string,
    attachments?: { name: string; url: string; size: string; type: string }[]
  ) => void;
  onDeleteMessage: (msgId: string) => void;
  schools: School[];
  personnel: Personnel[];
  teachers: Teacher[];
  inspectors: Inspector[];
  activeRole: UserRole;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
}

const MOCK_ATTACHMENT_TEMPLATES = [
  { name: 'Rapport_Assiduite_Mensuel_Maniema.pdf', size: '1.4 Mo', type: 'application/pdf' },
  { name: 'Fiche_Saisie_Note_Math.xlsx', size: '540 Ko', type: 'application/vnd.ms-excel' },
  { name: 'Bordereau_Versement_Frais_Scolaires.png', size: '2.1 Mo', type: 'image/png' },
  { name: 'Calendrier_Epreuves_25_26.pdf', size: '890 Ko', type: 'application/pdf' },
  { name: 'Directives_Pedagogiques_Inspection.pdf', size: '1.2 Mo', type: 'application/pdf' },
];

export default function PageMessages({
  schoolId,
  senderId,
  senderName,
  senderRoleLabel,
  messages,
  onSendMessage,
  onDeleteMessage,
  schools,
  personnel,
  teachers,
  inspectors,
  activeRole,
  requestConfirm
}: PageMessagesProps) {
  const [typedText, setTypedText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const recordingTimer = useRef<NodeJS.Timeout | null>(null);
  
  // Voice draft for reviewing before sending/deleting/forwarding
  const [recordedVoiceDraft, setRecordedVoiceDraft] = useState<{ url: string; duration: number } | null>(null);

  // States for Discussion/Mailbox Selection
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [showAttachmentPicker, setShowAttachmentPicker] = useState(false);
  const [selectedAttachments, setSelectedAttachments] = useState<{ name: string; url: string; size: string; type: string }[]>([]);
  const [customFileName, setCustomFileName] = useState('');
  
  // Share/Forwarding States
  const [sharingAttachment, setSharingAttachment] = useState<any>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  
  // Super Admin Monitoring Mode
  const [superAdminGlobalMonitor, setSuperAdminGlobalMonitor] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSchoolId, setFilterSchoolId] = useState('all');

  // General search queries
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  const [showMsgSearch, setShowMsgSearch] = useState(false);

  // Copy URL state helper
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // Sound play simulation state
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);

  // --- CUSTOM ADDDED FOR VOCAL & FOLDER MANAGEMENT ---
  const [customFolders, setCustomFolders] = useState<string[]>(() => {
    const stored = localStorage.getItem('GEMA_CUSTOM_FOLDERS');
    return stored ? JSON.parse(stored) : ['Rapports Provinciaux', 'Directives Urgentes', 'Dossier Financier'];
  });
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [messageFolders, setMessageFolders] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem('GEMA_MESSAGE_FOLDERS');
    return stored ? JSON.parse(stored) : {};
  });
  const [newFolderInputOpen, setNewFolderInputOpen] = useState(false);
  const [newFolderInputValue, setNewFolderInputValue] = useState('');
  
  // Real Audio Player engine
  const [audioPlayback, setAudioPlayback] = useState<{
    msgId: string;
    elapsed: number;
    total: number;
    isPlaying: boolean;
  } | null>(null);
  
  const activeAudioInstance = useRef<{ stop: () => void } | null>(null);
  const realFileInputRef = useRef<HTMLInputElement>(null);

  // Save folders to localStorage when updated
  useEffect(() => {
    localStorage.setItem('GEMA_CUSTOM_FOLDERS', JSON.stringify(customFolders));
  }, [customFolders]);

  useEffect(() => {
    localStorage.setItem('GEMA_MESSAGE_FOLDERS', JSON.stringify(messageFolders));
  }, [messageFolders]);

  // Clean up audio playback on unmount
  useEffect(() => {
    return () => {
      if (activeAudioInstance.current) {
        activeAudioInstance.current.stop();
      }
    };
  }, []);

  // Web Audio Synth to actually output voice-like tones for voice messages!
  const playSynthesizedVocal = (duration: number, msgId: string) => {
    // If already playing this, stop it
    if (activeAudioInstance.current && audioPlayback?.msgId === msgId) {
      activeAudioInstance.current.stop();
      activeAudioInstance.current = null;
      setAudioPlayback(null);
      return;
    }
    
    // Stop any existing playing sound
    if (activeAudioInstance.current) {
      activeAudioInstance.current.stop();
    }

    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) {
        // Fallback if audio context not supported
        let elapsed = 0;
        setAudioPlayback({ msgId, elapsed: 0, total: duration, isPlaying: true });
        const timer = setInterval(() => {
          elapsed += 1;
          if (elapsed <= duration) {
            setAudioPlayback(prev => prev ? { ...prev, elapsed } : null);
          } else {
            clearInterval(timer);
            setAudioPlayback(null);
          }
        }, 1000);
        activeAudioInstance.current = { stop: () => clearInterval(timer) };
        return;
      }

      const ctx = new AudioContext();
      const now = ctx.currentTime;
      const notes = [190, 240, 210, 270, 310, 220, 180, 250, 220, 240];
      const activeOscillators: OscillatorNode[] = [];

      // Build synthesized speech-like melody over the duration
      for (let i = 0; i < duration; i++) {
        // Simulate speech fragments at intervals
        const wordTime = now + i;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        // Combine sine/triangle for vocal qualities
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        const baseFreq = notes[i % notes.length] + Math.sin(i) * 10;
        osc.frequency.setValueAtTime(baseFreq, wordTime);
        
        // Modulate frequency to simulate vocal pitch shifts
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, wordTime + 0.3);
        osc.frequency.linearRampToValueAtTime(baseFreq * 0.85, wordTime + 0.7);

        // Vocal envelope (word separation)
        gain.gain.setValueAtTime(0, wordTime);
        gain.gain.linearRampToValueAtTime(0.12, wordTime + 0.15);
        gain.gain.setValueAtTime(0.12, wordTime + 0.65);
        gain.gain.linearRampToValueAtTime(0, wordTime + 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(wordTime);
        osc.stop(wordTime + 0.96);
        activeOscillators.push(osc);
      }

      setAudioPlayback({ msgId, elapsed: 0, total: duration, isPlaying: true });

      let elapsedCount = 0;
      const progressTimer = setInterval(() => {
        elapsedCount += 1;
        if (elapsedCount <= duration) {
          setAudioPlayback(prev => prev ? { ...prev, elapsed: elapsedCount } : null);
        } else {
          clearInterval(progressTimer);
          setAudioPlayback(null);
          ctx.close();
        }
      }, 1000);

      activeAudioInstance.current = {
        stop: () => {
          clearInterval(progressTimer);
          try {
            activeOscillators.forEach(o => o.stop());
          } catch (err) {}
          ctx.close();
        }
      };

    } catch (err) {
      console.error("Audio Context playback failed:", err);
    }
  };

  // Real local file import handler
  const handleRealFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const filesArray = Array.from(e.target.files);
    const newAttachments = filesArray.map((file: File) => {
      // Calculate human size
      const sizeInKb = file.size / 1024;
      const sizeStr = sizeInKb > 1024 
        ? `${(sizeInKb / 1024).toFixed(1)} Mo` 
        : `${Math.round(sizeInKb)} Ko`;

      return {
        name: file.name,
        url: '#uploaded-file',
        size: sizeStr,
        type: file.type || 'application/octet-stream'
      };
    });

    setSelectedAttachments(prev => [...prev, ...newAttachments]);
    // Clear input so same file can be uploaded again if needed
    e.target.value = '';
  };

  // Export messages to JSON
  const handleExportJSON = (folderName: string) => {
    const folderMessages = activeMessages;
    const dataStr = JSON.stringify({
      archiveTitle: `GEMA Maniema - Archive Dossier : ${folderName === 'all' ? 'Tous les Messages' : folderName}`,
      exportedAt: new Date().toLocaleDateString('fr-FR') + ' ' + new Date().toLocaleTimeString('fr-FR'),
      folderName: folderName === 'all' ? 'Tous' : folderName,
      senderName: senderName,
      senderRole: senderRoleLabel,
      messages: folderMessages.map(m => ({
        id: m.id,
        sender: m.senderName,
        role: m.senderRole,
        content: m.content,
        timestamp: m.timestamp,
        voiceDuration: m.voiceDuration,
        attachments: m.attachments
      }))
    }, null, 2);

    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Archive_Messages_${folderName.replace(/\s+/g, '_')}_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Export messages to PDF
  const handleExportPDF = (folderName: string) => {
    const folderMessages = activeMessages;
    if (folderMessages.length === 0) {
      alert("Aucun message à exporter dans ce dossier.");
      return;
    }

    try {
      const doc = new jsPDF();
      
      // Header Decoration
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text("PROVINCE SCOLAIRE DU MANIEMA", 15, 18);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text("Garantie d'Intégrité des Archives Administratives et Scolaires (GEMA)", 15, 25);
      doc.text(`Généré par : ${senderName} (${senderRoleLabel})`, 15, 32);

      // Folder Title
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      const folderTitle = folderName === 'all' ? "Toutes les Communications" : `Dossier : ${folderName}`;
      doc.text(`ARCHIVE DES MESSAGES - ${folderTitle.toUpperCase()}`, 15, 52);
      
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 56, 195, 56);
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Date de l'export : ${new Date().toLocaleString('fr-FR')}`, 15, 62);
      doc.text(`Nombre de messages archivés : ${folderMessages.length}`, 15, 66);

      let yPos = 75;

      folderMessages.forEach((m, idx) => {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }

        // Message Box background
        doc.setFillColor(248, 250, 252);
        doc.rect(15, yPos, 180, 28, 'F');
        doc.setDrawColor(203, 213, 225);
        doc.rect(15, yPos, 180, 28, 'S');

        // Sender Info
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text(`${m.senderName} (${m.senderRole})`, 18, yPos + 6);

        // Date Info
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(m.timestamp, 150, yPos + 6);

        // Content / Vocal text
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(9);
        let contentText = m.content;
        if (m.voiceUrl) {
          contentText = `[Note Vocale Provinciale - ${m.voiceDuration || 5} secondes] - ` + contentText;
        }
        
        // Truncate/wrap content to fit line
        const splitText = doc.splitTextToSize(contentText, 172);
        doc.text(splitText, 18, yPos + 13);

        // Attachments listed
        if (m.attachments && m.attachments.length > 0) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7.5);
          doc.setTextColor(37, 99, 235);
          const attNames = m.attachments.map(a => `${a.name} (${a.size})`).join(', ');
          doc.text(`Pièces Jointes Chiffrées : ${attNames}`, 18, yPos + 24);
        }

        yPos += 34;
      });

      // Page numbers / Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${i} sur ${pageCount}`, 175, 288);
        doc.text("Secrétariat Provincial GEMA Maniema - Document Certifié Conforme", 15, 288);
      }

      doc.save(`Archive_GEMA_${folderName.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
      alert("✓ L'archive administrative PDF a été compilée et enregistrée localement avec succès !");
    } catch (err) {
      console.error("PDF generation error:", err);
      alert("Erreur lors de la génération du PDF. Les messages ont été téléchargés en JSON comme alternative.");
      handleExportJSON(folderName);
    }
  };
  // ----------------------------------------------------

  // Find active user's school
  const currentSchool = schools.find(s => s.id === schoolId);
  const schoolName = currentSchool ? currentSchool.name : 'Direction Provinciale Maniema';

  // Build list of contacts based on role matrix
  const contacts: any[] = [];

  if (activeRole === 'ELEVE_PARENT') {
    // Parents can reach:
    // 1. Comptabilité de l'école (role FINANCIER)
    const financiers = personnel.filter(p => p.schoolId === schoolId && p.role === 'FINANCIER');
    financiers.forEach(p => {
      contacts.push({
        id: `fin-${p.id}`,
        name: p.fullName,
        roleLabel: 'Comptabilité Financière',
        roleType: 'FINANCIER',
        targetUserId: p.id,
        targetUserRole: 'Comptable Financier'
      });
    });
    if (financiers.length === 0) {
      contacts.push({
        id: 'fin-generic',
        name: 'Service Comptabilité',
        roleLabel: 'Finances & Frais',
        roleType: 'FINANCIER',
        targetUserRole: 'Comptable Financier'
      });
    }

    // 2. Directeur / Préfet (role DIRECTEUR)
    const directors = personnel.filter(p => p.schoolId === schoolId && p.role === 'DIRECTEUR');
    directors.forEach(p => {
      contacts.push({
        id: `dir-${p.id}`,
        name: p.fullName,
        roleLabel: 'Directeur / Préfet',
        roleType: 'DIRECTEUR',
        targetUserId: p.id,
        targetUserRole: 'Directeur / Préfet'
      });
    });
    if (directors.length === 0) {
      contacts.push({
        id: 'dir-generic',
        name: 'Direction Générale',
        roleLabel: 'Préfet des Études',
        roleType: 'DIRECTEUR',
        targetUserRole: 'Directeur / Préfet'
      });
    }

    // 3. Directeur de Discipline (role DISCIPLINAIRE)
    const disciplinarians = personnel.filter(p => p.schoolId === schoolId && p.role === 'DISCIPLINAIRE');
    disciplinarians.forEach(p => {
      contacts.push({
        id: `disc-${p.id}`,
        name: p.fullName,
        roleLabel: 'Direction de Discipline',
        roleType: 'DISCIPLINAIRE',
        targetUserId: p.id,
        targetUserRole: 'Régent Discipline'
      });
    });
    if (disciplinarians.length === 0) {
      contacts.push({
        id: 'disc-generic',
        name: 'Régent de Discipline',
        roleLabel: 'Discipline de l\'Établissement',
        roleType: 'DISCIPLINAIRE',
        targetUserRole: 'Régent Discipline'
      });
    }

    // 4. Enseignants (role ENSEIGNANT or Teachers)
    const schoolTeachers = teachers.filter(t => t.schoolId === schoolId);
    schoolTeachers.forEach(t => {
      contacts.push({
        id: `tch-${t.id}`,
        name: t.fullName,
        roleLabel: `Enseignant (${(t.taughtCourses && t.taughtCourses[0]) || 'Général'})`,
        roleType: 'ENSEIGNANT',
        targetUserId: t.id,
        targetUserRole: 'Enseignant de cours'
      });
    });
    // Fallback personnel teachers
    const ensPersonnel = personnel.filter(p => p.schoolId === schoolId && p.role === 'ENSEIGNANT');
    ensPersonnel.forEach(p => {
      if (!contacts.some(c => c.targetUserId === p.id)) {
        contacts.push({
          id: `tch-${p.id}`,
          name: p.fullName,
          roleLabel: `Enseignant (${p.domain || 'Cours'})`,
          roleType: 'ENSEIGNANT',
          targetUserId: p.id,
          targetUserRole: 'Enseignant de cours'
        });
      }
    });
  } else if (activeRole === 'ENSEIGNANT') {
    // Teachers can communicate with all personnel of their establishment
    const schoolPersonnel = personnel.filter(p => p.schoolId === schoolId && p.id !== senderId);
    schoolPersonnel.forEach(p => {
      let rDisplay = 'Personnel Administratif';
      if (p.role === 'DIRECTEUR') rDisplay = 'Directeur / Préfet';
      if (p.role === 'DIRECTEUR_ETUDES') rDisplay = 'Directeur des Études';
      if (p.role === 'FINANCIER') rDisplay = 'Comptable Financier';
      if (p.role === 'SECRETAIRE') rDisplay = 'Secrétaire Scolaire';
      if (p.role === 'DISCIPLINAIRE') rDisplay = 'Régent Discipline';
      if (p.role === 'PROMOTEUR') rDisplay = 'Promoteur Fondateur';

      contacts.push({
        id: `pers-${p.id}`,
        name: p.fullName,
        roleLabel: rDisplay,
        roleType: p.role,
        targetUserId: p.id,
        targetUserRole: rDisplay
      });
    });

    // Plus other teachers of their school
    const otherTeachers = teachers.filter(t => t.schoolId === schoolId && t.id !== senderId);
    otherTeachers.forEach(t => {
      contacts.push({
        id: `tch-${t.id}`,
        name: t.fullName,
        roleLabel: `Enseignant de cours (${(t.taughtCourses && t.taughtCourses[0]) || 'Général'})`,
        roleType: 'ENSEIGNANT',
        targetUserId: t.id,
        targetUserRole: 'Enseignant de cours'
      });
    });
  } else if (activeRole === 'DIRECTEUR') {
    // Director/Préfet can communicate with all personnel of their school
    const schoolPersonnel = personnel.filter(p => p.schoolId === schoolId && p.id !== senderId);
    schoolPersonnel.forEach(p => {
      let rDisplay = 'Personnel Administratif';
      if (p.role === 'DIRECTEUR_ETUDES') rDisplay = 'Directeur des Études';
      if (p.role === 'FINANCIER') rDisplay = 'Comptable Financier';
      if (p.role === 'SECRETAIRE') rDisplay = 'Secrétaire Scolaire';
      if (p.role === 'DISCIPLINAIRE') rDisplay = 'Régent Discipline';
      if (p.role === 'ENSEIGNANT') rDisplay = 'Enseignant de cours';

      contacts.push({
        id: `pers-${p.id}`,
        name: p.fullName,
        roleLabel: rDisplay,
        roleType: p.role,
        targetUserId: p.id,
        targetUserRole: rDisplay
      });
    });

    // And with Inspectors
    inspectors.forEach(ins => {
      contacts.push({
        id: `insp-${ins.id}`,
        name: ins.fullName,
        roleLabel: `Inspecteur (${ins.jurisdiction})`,
        roleType: 'ADMIN_PRINCIPAL',
        targetUserId: ins.id,
        targetUserRole: 'Inspecteur Provincial'
      });
    });
  } else if (activeRole === 'ADMIN_PRINCIPAL' || activeRole === 'CONTROLEUR') {
    // Inspectors can communicate with all Directors/Préfets
    const allDirectors = personnel.filter(p => p.role === 'DIRECTEUR');
    allDirectors.forEach(p => {
      const dirSchool = schools.find(s => s.id === p.schoolId);
      const sName = dirSchool ? dirSchool.name : 'Établissement';
      contacts.push({
        id: `dir-${p.id}`,
        name: p.fullName,
        roleLabel: `Préfet - ${sName}`,
        roleType: 'DIRECTEUR',
        targetUserId: p.id,
        targetUserRole: 'Directeur / Préfet'
      });
    });
  } else if (activeRole === 'SUPER_ADMIN') {
    // Super Admin can monitor everything, and can send/chat with any coordinator
    personnel.forEach(p => {
      const pSch = schools.find(s => s.id === p.schoolId);
      const sName = pSch ? pSch.name : 'Général';
      contacts.push({
        id: `pers-${p.id}`,
        name: p.fullName,
        roleLabel: `${p.role} (${sName})`,
        roleType: p.role,
        targetUserId: p.id,
        targetUserRole: p.role
      });
    });
    inspectors.forEach(ins => {
      contacts.push({
        id: `insp-${ins.id}`,
        name: ins.fullName,
        roleLabel: `Inspecteur (${ins.jurisdiction})`,
        roleType: 'ADMIN_PRINCIPAL',
        targetUserId: ins.id,
        targetUserRole: 'Inspecteur Provincial'
      });
    });
  }

  const filteredContacts = contacts.filter(c => {
    if (!contactSearchQuery.trim()) return true;
    const query = contactSearchQuery.toLowerCase();
    return c.name.toLowerCase().includes(query) || 
           c.roleLabel.toLowerCase().includes(query) ||
           (c.schoolName && c.schoolName.toLowerCase().includes(query));
  });

  // Set first contact on load if none selected
  useEffect(() => {
    if (contacts.length > 0 && !selectedContact) {
      setSelectedContact(contacts[0]);
    }
  }, [contacts, selectedContact]);

  // Voice recording duration timer
  useEffect(() => {
    if (isRecording) {
      recordingTimer.current = setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current);
      }
      setRecordDuration(0);
    }
    return () => {
      if (recordingTimer.current) clearInterval(recordingTimer.current);
    };
  }, [isRecording]);

  // Messages filtered by the active Conversation Thread
  const activeMessages = messages.filter(msg => {
    // Super Admin global monitoring bypass
    if (activeRole === 'SUPER_ADMIN' && superAdminGlobalMonitor) {
      // Apply filters
      const matchesSearch = msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            msg.senderName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSchool = filterSchoolId === 'all' || msg.schoolId === filterSchoolId;
      return matchesSearch && matchesSchool;
    }

    if (!selectedContact) return false;

    // Filter by message search query if set
    if (messageSearchQuery.trim()) {
      const q = messageSearchQuery.toLowerCase();
      const contentMatches = msg.content.toLowerCase().includes(q);
      const attachmentMatches = msg.attachments?.some(att => att.name.toLowerCase().includes(q)) || false;
      if (!contentMatches && !attachmentMatches) return false;
    }

    const isMeSender = msg.senderId === senderId;
    const isContactSender = msg.senderId === selectedContact.targetUserId;
    
    const isToMe = msg.recipientId === senderId || (msg.recipientRole && senderRoleLabel.toLowerCase().includes(msg.recipientRole.toLowerCase()));
    
    // Check direct user matches
    if (selectedContact.targetUserId) {
      const directMatch = (isMeSender && msg.recipientId === selectedContact.targetUserId) ||
                          (isContactSender && msg.recipientId === senderId);
      if (directMatch) return true;
    }

    // Check role-based fallbacks for student/parents initiating chats
    if (msg.recipientRole === selectedContact.targetUserRole && isMeSender && msg.schoolId === schoolId) {
      return true;
    }
    if (msg.senderRole === selectedContact.targetUserRole && isToMe && msg.schoolId === schoolId) {
      return true;
    }

    return false;
  });

  // Apply custom folder or category filtering to the active messages thread
  const displayedMessages = activeMessages.filter(msg => {
    if (selectedFolder === 'all') return true;
    if (selectedFolder === 'vocals') return msg.voiceUrl !== undefined;
    if (selectedFolder === 'attachments') return msg.attachments && msg.attachments.length > 0;
    return messageFolders[msg.id] === selectedFolder;
  });

  // Auto-scroll chat to bottom on changes
  const chatBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayedMessages, selectedAttachments]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim() && selectedAttachments.length === 0) return;
    
    onSendMessage(
      typedText.trim(),
      undefined,
      undefined,
      selectedContact?.targetUserId || undefined,
      selectedContact?.name || undefined,
      selectedContact?.targetUserRole || undefined,
      selectedAttachments.length > 0 ? selectedAttachments : undefined
    );

    setTypedText('');
    setSelectedAttachments([]);
    setErrorMessage('');
  };

  const handleToggleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
    } else {
      setIsRecording(false);
      const randomDuration = recordDuration > 0 ? recordDuration : Math.floor(Math.random() * 8) + 3;
      setRecordedVoiceDraft({
        url: 'simulated_vocal_playback',
        duration: randomDuration
      });
    }
  };

  const handlePlayVoice = (msgId: string) => {
    setPlayingMsgId(msgId);
    setTimeout(() => {
      setPlayingMsgId(null);
    }, 4000); // 4 seconds simulated playback
  };

  const handleSelectTemplateFile = (file: any) => {
    const freshAtt = {
      name: file.name,
      url: '#simulated-file-download',
      size: file.size,
      type: file.type
    };
    setSelectedAttachments(prev => [...prev, freshAtt]);
    setShowAttachmentPicker(false);
  };

  const handleCreateCustomFile = () => {
    if (!customFileName.trim()) return;
    const extension = customFileName.includes('.') ? '' : '.pdf';
    const finalName = customFileName.trim() + extension;
    const freshAtt = {
      name: finalName,
      url: '#simulated-custom-file',
      size: '1.8 Mo',
      type: 'application/pdf'
    };
    setSelectedAttachments(prev => [...prev, freshAtt]);
    setCustomFileName('');
    setShowAttachmentPicker(false);
  };

  const [errorMessage, setErrorMessage] = useState('');

  // Share action: Copy simulated link or forward message
  const handleCopyLink = (msgId: string, attName: string) => {
    setCopiedMsgId(msgId);
    navigator.clipboard.writeText(`https://gema-maniema.edu/files/download/${encodeURIComponent(attName)}`);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const triggerShareModal = (att: any) => {
    setSharingAttachment(att);
    setShowShareModal(true);
  };

  const executeShareForward = (contact: any) => {
    if (!sharingAttachment) return;
    
    if (sharingAttachment.type === 'voice') {
      onSendMessage(
        `🎤 Note vocale transférée (${sharingAttachment.duration || 5}s)`,
        sharingAttachment.url,
        sharingAttachment.duration || 5,
        contact.targetUserId || undefined,
        contact.name || undefined,
        contact.targetUserRole || undefined,
        undefined
      );
      alert(`✓ Le message vocal a été transféré avec succès à : ${contact.name} (${contact.roleLabel})`);
    } else {
      onSendMessage(
        `↪️ Document partagé : ${sharingAttachment.name}`,
        undefined,
        undefined,
        contact.targetUserId || undefined,
        contact.name || undefined,
        contact.targetUserRole || undefined,
        [sharingAttachment]
      );
      alert(`✓ Le document a été partagé avec succès à : ${contact.name} (${contact.roleLabel})`);
    }
    setShowShareModal(false);
    setSharingAttachment(null);
  };

  const triggerSimulatedDownload = (fileName: string) => {
    alert(`📥 Téléchargement démarré : ${fileName}\nLe document chiffré a été enregistré sur votre appareil avec succès.`);
  };

  return (
    <div className="bg-white border border-gray-150 rounded-3xl shadow-sm flex flex-col md:flex-row h-[600px] overflow-hidden" id="messagerie-complete-province">
      
      {/* LEFT SIDEBAR: Discussion Contacts */}
      <div className="w-full md:w-80 border-r border-gray-150 flex flex-col bg-gray-50 shrink-0">
        <div className="p-4 border-b bg-white space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-gray-950 uppercase tracking-widest font-mono flex items-center gap-1">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Canaux & Contacts</span>
            </h3>
            <span className="text-[9px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full uppercase">
              {activeRole}
            </span>
          </div>

          <p className="text-[10px] text-gray-500 leading-tight">
            Votre rôle vous autorise à contacter les services ci-dessous pour l'école <strong>{schoolName}</strong>.
          </p>

          {/* Contact Search Field */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un contact..."
              value={contactSearchQuery}
              onChange={(e) => setContactSearchQuery(e.target.value)}
              className="w-full bg-gray-55 hover:bg-gray-100 focus:bg-white text-[11px] pl-8 pr-7 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-150 text-gray-900"
            />
            {contactSearchQuery && (
              <button
                type="button"
                onClick={() => setContactSearchQuery('')}
                className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Super Admin Monitoring Mode Switcher */}
          {activeRole === 'SUPER_ADMIN' && (
            <div className="bg-red-50 p-2.5 rounded-xl border border-red-100 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={superAdminGlobalMonitor}
                  onChange={(e) => {
                    setSuperAdminGlobalMonitor(e.target.checked);
                    setSelectedContact(e.target.checked ? null : contacts[0]);
                  }}
                  className="rounded text-red-600 focus:ring-red-500 w-3.5 h-3.5"
                />
                <span className="text-[10px] font-black text-red-900 uppercase">🌐 Surveillance Générale (SA)</span>
              </label>

              {superAdminGlobalMonitor && (
                <div className="space-y-1.5 pt-1 animate-in fade-in duration-150">
                  <input
                    type="text"
                    placeholder="Rechercher mot-clé..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-red-200 text-[10px] p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
                  />
                  <select
                    className="w-full bg-white border border-red-200 text-[10px] p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-red-500 font-bold font-mono"
                    value={filterSchoolId}
                    onChange={(e) => setFilterSchoolId(e.target.value)}
                  >
                    <option value="all">Toutes les écoles</option>
                    {schools.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Contacts Scroller List */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 p-1 bg-gray-50/50">
          {superAdminGlobalMonitor ? (
            <div className="p-4 text-center text-red-800 text-xs font-semibold">
              <ShieldAlert className="w-8 h-8 text-red-600 mx-auto mb-2 animate-bounce" />
              <span>Surveillance active</span>
              <p className="text-[9px] text-red-600 font-mono font-normal mt-1">Vous visualisez l'historique complet des messages de la province.</p>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="p-4 text-center text-gray-400 text-xs font-medium space-y-1">
              <span>Aucun contact trouvé.</span>
              {contactSearchQuery && (
                <button
                  onClick={() => setContactSearchQuery('')}
                  className="block text-[10px] text-blue-600 hover:underline mx-auto font-mono"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          ) : (
            filteredContacts.map(c => {
              const isSelected = selectedContact?.id === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedContact(c)}
                  className={`w-full text-left p-3 rounded-xl transition duration-150 flex items-center justify-between gap-2 mt-1 first:mt-0 cursor-pointer ${
                    isSelected ? 'bg-blue-600 text-white shadow-xs' : 'hover:bg-gray-200/60 text-gray-800 bg-white border border-gray-100/50'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span className="text-[11px] font-black block truncate">{c.name}</span>
                    <span className={`text-[9px] font-mono block ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>
                      {c.roleLabel}
                    </span>
                    {c.schoolName && (
                      <span className={`text-[8px] block ${isSelected ? 'text-blue-200' : 'text-gray-400'}`}>
                        🏢 {c.schoolName}
                      </span>
                    )}
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 shrink-0 opacity-60 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white">
        
        {/* Chat Area Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 font-black text-xs text-amber-400">
              {superAdminGlobalMonitor ? 'SA' : (selectedContact?.name?.charAt(0) || 'M')}
            </div>
            <div>
              <h4 className="text-xs font-extrabold font-mono tracking-wider text-amber-350 uppercase">
                {superAdminGlobalMonitor ? '📝 MONITEUR DE SÉCURITÉ DES COMMUNICATIONS' : selectedContact?.name}
              </h4>
              <p className="text-[10px] text-slate-400">
                {superAdminGlobalMonitor ? 'Supervision globale administrative Maniema' : `${selectedContact?.roleLabel} • Canal chiffré`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowMsgSearch(prev => !prev);
                if (showMsgSearch) setMessageSearchQuery('');
              }}
              className={`p-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                showMsgSearch || messageSearchQuery ? 'bg-blue-650 text-white' : 'hover:bg-slate-800 text-slate-450 hover:text-white'
              }`}
              title="Rechercher des messages ou fichiers dans cette discussion"
            >
              <Search className="w-4 h-4 text-amber-350" />
              <span className="text-[10px] font-mono hidden sm:inline uppercase font-bold text-slate-350">Chercher</span>
            </button>

            <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] text-slate-400 font-mono uppercase font-bold">Chiffrement AES-256</span>
            </div>
          </div>
        </div>

        {/* Dossiers et Outils d'Exportation Bar */}
        {(selectedContact || (activeRole === 'SUPER_ADMIN' && superAdminGlobalMonitor)) && (
          <div className="bg-slate-100 border-b border-slate-250 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
            {/* Folder selection scroll area */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-500 shrink-0 mr-1">📁 Dossier :</span>
              
              <button
                type="button"
                onClick={() => setSelectedFolder('all')}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition shrink-0 border cursor-pointer ${
                  selectedFolder === 'all' 
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs' 
                    : 'bg-white hover:bg-slate-200 text-slate-700 border-gray-300'
                }`}
              >
                Tout
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedFolder('vocals')}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition shrink-0 border cursor-pointer flex items-center gap-1 ${
                  selectedFolder === 'vocals' 
                    ? 'bg-purple-700 text-white border-purple-700 shadow-xs' 
                    : 'bg-white hover:bg-purple-50 text-purple-700 border-purple-200'
                }`}
              >
                <Mic className="w-3 h-3" />
                <span>Notes Vocales</span>
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedFolder('attachments')}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition shrink-0 border cursor-pointer flex items-center gap-1 ${
                  selectedFolder === 'attachments' 
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs' 
                    : 'bg-white hover:bg-blue-50 text-blue-700 border-blue-200'
                }`}
              >
                <Paperclip className="w-3 h-3" />
                <span>Pièces Jointes</span>
              </button>

              {/* Custom Folders */}
              {customFolders.map(folder => (
                <div key={folder} className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedFolder(folder)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-l-lg border transition cursor-pointer ${
                      selectedFolder === folder 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-gray-300'
                    }`}
                  >
                    {folder}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Voulez-vous supprimer le dossier "${folder}" ? Les messages ne seront pas supprimés, mais retirés de ce dossier.`)) {
                        setCustomFolders(prev => prev.filter(f => f !== folder));
                        if (selectedFolder === folder) setSelectedFolder('all');
                      }
                    }}
                    className="px-1.5 py-1 text-[10px] font-bold rounded-r-lg border-y border-r border-gray-300 bg-white hover:bg-rose-50 text-gray-400 hover:text-rose-600 shrink-0 transition"
                    title="Supprimer ce dossier"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}

              {/* Add folder button */}
              {newFolderInputOpen ? (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newFolderInputValue.trim()) {
                      const name = newFolderInputValue.trim();
                      if (customFolders.includes(name)) {
                        alert("Ce dossier existe déjà.");
                        return;
                      }
                      setCustomFolders(prev => [...prev, name]);
                      setSelectedFolder(name);
                      setNewFolderInputValue('');
                      setNewFolderInputOpen(false);
                    }
                  }}
                  className="flex items-center shrink-0"
                >
                  <input
                    type="text"
                    placeholder="Nouveau dossier..."
                    value={newFolderInputValue}
                    onChange={(e) => setNewFolderInputValue(e.target.value)}
                    className="border border-gray-300 text-[10px] px-2 py-1 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-gray-900 w-28"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="bg-emerald-600 text-white px-2 py-1 text-[10px] font-bold rounded-r-lg hover:bg-emerald-700 transition"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewFolderInputOpen(false)}
                    className="text-gray-400 hover:text-gray-600 p-1 shrink-0 ml-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setNewFolderInputOpen(true)}
                  className="px-2 py-1 bg-dashed bg-white border border-dashed border-gray-300 hover:border-blue-500 text-gray-500 hover:text-blue-600 text-[10px] font-bold rounded-lg flex items-center gap-1 shrink-0 transition cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Nouveau Dossier</span>
                </button>
              )}
            </div>

            {/* Export buttons block */}
            <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-500 hidden sm:inline">Archives :</span>
              
              <button
                type="button"
                onClick={() => handleExportJSON(selectedFolder)}
                className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-[10px] font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                title="Exporter les messages de ce dossier en JSON"
              >
                <FileText className="w-3.5 h-3.5 text-blue-500" />
                <span>JSON</span>
              </button>

              <button
                type="button"
                onClick={() => handleExportPDF(selectedFolder)}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                title="Exporter les messages de ce dossier en PDF d'archive provincial"
              >
                <FileDown className="w-3.5 h-3.5 text-red-400" />
                <span className="text-amber-300">PDF Officiel</span>
              </button>
            </div>
          </div>
        )}

        {/* Message / Attachment Search Input Ribbon */}
        {(showMsgSearch || messageSearchQuery) && (
          <div className="bg-slate-850 p-3 px-4 flex items-center justify-between gap-3 border-b border-slate-800 text-white animate-in slide-in-from-top duration-150 shrink-0">
            <div className="flex items-center gap-2.5 flex-1 max-w-lg">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Rechercher des mots-clés, bulletins, rapports..."
                value={messageSearchQuery}
                onChange={(e) => setMessageSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-xs px-3 py-1.5 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                autoFocus
              />
              {messageSearchQuery && (
                <button
                  type="button"
                  onClick={() => setMessageSearchQuery('')}
                  className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              onClick={() => {
                setShowMsgSearch(false);
                setMessageSearchQuery('');
              }}
              className="text-[10px] uppercase font-mono font-black text-slate-450 hover:text-rose-400 transition"
            >
              Fermer
            </button>
          </div>
        )}

        {/* Chat Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
          {displayedMessages.length === 0 ? (
            <div className="h-full flex flex-col justify-center items-center text-center text-gray-400 space-y-3">
              <MessageSquare className="w-12 h-12 text-slate-300 stroke-[1.2] animate-bounce" />
              <div>
                {messageSearchQuery.trim() ? (
                  <>
                    <p className="text-xs font-bold text-slate-600">Aucun message ne correspond à la recherche</p>
                    <p className="text-[10px] text-gray-450 mt-1 max-w-xs mx-auto">
                      Essayez d'utiliser des termes différents ou réinitialisez la recherche.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMessageSearchQuery('')}
                      className="mt-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold font-mono text-[10px] px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      Effacer la recherche
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold text-slate-600">Aucun message dans ce dossier / cette catégorie</p>
                    <p className="text-[10px] text-gray-450 mt-1 max-w-xs mx-auto">
                      Posez vos questions scolaires ou joignez vos bordereaux et classez vos notes vocales et rapports importants dans ce dossier.
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            displayedMessages.map((msg) => {
              const isMe = msg.senderId === senderId;
              const isVocal = msg.voiceUrl !== undefined;
              const isWordAdmin = msg.senderRole.includes('Inspecteur') || msg.senderRole.includes('Admin') || msg.senderRole.includes('Super');

              return (
                <div 
                  key={msg.id} 
                  className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end animate-in slide-in-from-right duration-200' : 'mr-auto items-start animate-in slide-in-from-left duration-200'}`}
                >
                  {/* Sender meta */}
                  <div className="flex items-center gap-1.5 mb-1 max-w-full">
                    <span className="text-[10px] font-black text-gray-800">{msg.senderName}</span>
                    <span className={`text-[8px] font-mono font-black px-1.5 py-0.5 rounded-sm whitespace-nowrap ${
                      isWordAdmin ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {msg.senderRole}
                    </span>
                    <span className="text-[8px] text-gray-400 font-mono">{msg.timestamp.split(' ')[1] || msg.timestamp}</span>
                  </div>

                  {/* Message bubble */}
                  <div className={`p-3 rounded-2xl shadow-xs border text-xs leading-relaxed ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-tr-none border-blue-500' 
                      : 'bg-white text-gray-900 rounded-tl-none border-gray-200'
                  }`}>
                    {isVocal ? (
                      <div className="flex items-center justify-between gap-4 py-0.5">
                        <div className="flex items-center gap-3">
                          <button 
                            type="button"
                            onClick={() => playSynthesizedVocal(msg.voiceDuration || 5, msg.id)}
                            className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 transition cursor-pointer ${
                              isMe ? 'bg-blue-700 hover:bg-blue-800 text-white' : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                            }`}
                          >
                            {audioPlayback?.msgId === msg.id && audioPlayback.isPlaying ? (
                              <Pause className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            )}
                          </button>
                          
                          <div className="min-w-[140px] space-y-1">
                            {/* Vocal wave simulation with reactive state */}
                            <div className="flex items-center gap-[2.5px] h-3.5">
                              {[1.5, 3.5, 2, 5, 1, 4, 2.5, 4.5, 2, 3.5, 1.5, 4, 3].map((val, idx) => {
                                const isCurrentlyPlaying = audioPlayback?.msgId === msg.id && audioPlayback.isPlaying;
                                return (
                                  <span 
                                    key={idx} 
                                    className={`w-[2px] rounded-full transition-all ${
                                      isCurrentlyPlaying ? 'animate-pulse' : ''
                                    } ${isMe ? 'bg-blue-250' : 'bg-blue-600'}`}
                                    style={{ height: isCurrentlyPlaying ? `${val * 2.8}px` : '4px' }} 
                                  />
                                );
                              })}
                            </div>
                            <p className={`text-[8.5px] font-mono leading-none ${isMe ? 'text-blue-100' : 'text-gray-500'}`}>
                              {audioPlayback?.msgId === msg.id && audioPlayback.isPlaying 
                                ? `Lecture : ${audioPlayback.elapsed}s / ${audioPlayback.total}s` 
                                : `🎤 Directive vocale • ${msg.voiceDuration || 5}s`}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => triggerShareModal({
                            type: 'voice',
                            url: msg.voiceUrl,
                            duration: msg.voiceDuration || 5,
                            name: `Note vocale (${msg.voiceDuration || 5}s)`
                          })}
                          className={`p-1.5 rounded-lg transition shrink-0 cursor-pointer ${
                            isMe ? 'hover:bg-blue-700/65 text-blue-200 hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-700'
                          }`}
                          title="Transférer ce message vocal"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}

                    {/* Render message attachments if present */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-dashed border-current/25 space-y-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider font-mono block opacity-80">
                          Pièces jointes administratives :
                        </span>
                        
                        {msg.attachments.map((att, idx) => {
                          const isImg = att.type.startsWith('image/');
                          return (
                            <div 
                              key={idx} 
                              className={`p-2 rounded-xl flex items-center justify-between gap-3 text-xs border ${
                                isMe ? 'bg-blue-700/60 border-blue-500/50 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {isImg ? (
                                  <FileImage className="w-5 h-5 text-amber-500 shrink-0" />
                                ) : (
                                  <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <span className="font-bold block truncate text-[11px]" title={att.name}>
                                    {att.name}
                                  </span>
                                  <span className="text-[9px] font-mono opacity-80 block">{att.size}</span>
                                </div>
                              </div>

                              {/* Attachment Actions: Download, Share, Copy Link */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => triggerSimulatedDownload(att.name)}
                                  className="p-1.5 rounded-lg hover:bg-black/10 transition cursor-pointer"
                                  title="Télécharger le fichier"
                                >
                                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleCopyLink(msg.id, att.name)}
                                  className="p-1.5 rounded-lg hover:bg-black/10 transition cursor-pointer"
                                  title="Copier le lien d'accès"
                                >
                                  {copiedMsgId === msg.id ? (
                                    <Check className="w-3.5 h-3.5 text-green-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5 text-blue-300" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => triggerShareModal(att)}
                                  className="p-1.5 rounded-lg hover:bg-black/10 transition cursor-pointer"
                                  title="Partager/Transférer à un autre contact"
                                >
                                  <Share2 className="w-3.5 h-3.5 text-amber-400" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Message Category Classifying & Moderation Panel */}
                  <div className="flex items-center gap-1.5 mt-1 select-none">
                    {/* Folder Classification Dropdown */}
                    <div className="relative group">
                      <button 
                        type="button"
                        className="text-[9px] text-slate-500 hover:text-blue-600 font-mono font-bold flex items-center gap-1 cursor-pointer bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition border border-gray-200"
                      >
                        <Folder className="w-2.5 h-2.5 text-slate-500" />
                        <span>{messageFolders[msg.id] ? messageFolders[msg.id] : 'Classer'}</span>
                      </button>
                      <div className="absolute left-0 bottom-full mb-1 hidden group-hover:block bg-white border border-slate-200 rounded-lg shadow-lg p-1.5 min-w-[150px] z-35">
                        <span className="text-[8px] font-bold text-slate-400 block px-1.5 py-1 uppercase tracking-wider">Classer le message :</span>
                        <div className="max-h-28 overflow-y-auto space-y-0.5">
                          {customFolders.map(folder => (
                            <button
                              key={folder}
                              type="button"
                              onClick={() => {
                                setMessageFolders(prev => ({ ...prev, [msg.id]: folder }));
                              }}
                              className={`w-full text-left text-[9px] font-bold px-2 py-1 rounded hover:bg-blue-50 hover:text-blue-700 flex items-center justify-between ${messageFolders[msg.id] === folder ? 'text-blue-600 bg-blue-50' : 'text-slate-700'}`}
                            >
                              <span>{folder}</span>
                              {messageFolders[msg.id] === folder && <Check className="w-2.5 h-2.5 text-blue-600" />}
                            </button>
                          ))}
                        </div>
                        {messageFolders[msg.id] && (
                          <button
                            type="button"
                            onClick={() => {
                              setMessageFolders(prev => {
                                const copy = { ...prev };
                                delete copy[msg.id];
                                return copy;
                              });
                            }}
                            className="w-full text-left text-[8.5px] font-black px-2 py-1 rounded hover:bg-rose-50 text-rose-650 border-t border-slate-100 mt-1"
                          >
                            Désarchiver de ce dossier
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Message Moderation: Senders or Super Admin can delete */}
                    {(isMe || activeRole === 'SUPER_ADMIN') && (
                      <button
                        onClick={() => {
                          const performDelete = () => {
                            onDeleteMessage(msg.id);
                          };
                          const truncatedContent = msg.content.length > 25 ? msg.content.substring(0, 25) + '...' : msg.content;
                          if (requestConfirm) {
                            requestConfirm(
                              "Suppression de Message",
                              "Voulez-vous supprimer définitivement ce message des archives provinciales ? Il sera envoyé à la Corbeille.",
                              truncatedContent || "Message vocal ou pièce jointe",
                              "MESSAGE",
                              performDelete
                            );
                          } else if (confirm('Voulez-vous supprimer définitivement ce message des archives de l\'établissement ?')) {
                            performDelete();
                          }
                        }}
                        className="text-[9px] text-rose-500 hover:text-rose-700 hover:bg-rose-50 font-mono font-bold flex items-center gap-0.5 px-2 py-0.5 rounded border border-transparent hover:border-rose-200 transition cursor-pointer"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                        <span>Supprimer</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Attachment Queue in active drafting message */}
        {selectedAttachments.length > 0 && (
          <div className="bg-blue-50/80 p-2.5 border-t border-blue-100 flex flex-wrap gap-2 animate-in slide-in-from-bottom duration-150">
            {selectedAttachments.map((att, idx) => (
              <div key={idx} className="bg-white border border-blue-250 rounded-lg px-2.5 py-1.5 text-[11px] flex items-center gap-2 shadow-xs">
                <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="font-bold truncate max-w-[150px]">{att.name}</span>
                <span className="text-[9px] text-gray-450 font-mono">({att.size})</span>
                
                {/* Send individual attachment directly */}
                <button
                  type="button"
                  onClick={() => {
                    onSendMessage(
                      `📎 Document joint : ${att.name}`,
                      undefined,
                      undefined,
                      selectedContact?.targetUserId || undefined,
                      selectedContact?.name || undefined,
                      selectedContact?.targetUserRole || undefined,
                      [att]
                    );
                    setSelectedAttachments(prev => prev.filter((_, i) => i !== idx));
                    alert(`✓ Le document "${att.name}" a été envoyé directement !`);
                  }}
                  className="p-0.5 text-emerald-600 hover:bg-emerald-50 rounded"
                  title="Envoyer ce fichier directement"
                >
                  <Send className="w-3 h-3" />
                </button>

                {/* Forward attachment from draft */}
                <button
                  type="button"
                  onClick={() => {
                    triggerShareModal(att);
                  }}
                  className="p-0.5 text-indigo-500 hover:bg-indigo-50 rounded"
                  title="Transférer ce fichier"
                >
                  <Share2 className="w-3 h-3" />
                </button>

                {/* Delete attachment from draft */}
                <button
                  type="button"
                  onClick={() => setSelectedAttachments(prev => prev.filter((_, i) => i !== idx))}
                  className="p-0.5 text-rose-500 hover:bg-rose-50 rounded"
                  title="Supprimer la pièce jointe"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Draft Voicemail Panel (Recorded, not yet sent) */}
        {recordedVoiceDraft && (
          <div className="bg-amber-50 p-3 border-t border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-bottom duration-150">
            <div className="flex items-center gap-2 text-xs">
              <Mic className="w-5 h-5 text-amber-600 animate-pulse shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-amber-950 block">🎙️ Message vocal enregistré prêt</span>
                <span className="text-[10px] text-amber-800 font-mono">Durée : {recordedVoiceDraft.duration}s • Format chiffré GEMA (.ogg)</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              {/* Play / Review draft voice */}
              <button
                type="button"
                onClick={() => {
                  alert("🔊 Écoute de l'enregistrement en cours de validation...");
                }}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border text-slate-700 text-[11px] font-bold rounded-lg flex items-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current text-slate-500" />
                <span>Écouter</span>
              </button>

              {/* Send voice draft */}
              <button
                type="button"
                onClick={() => {
                  onSendMessage(
                    `🎤 Message Vocal (${recordedVoiceDraft.duration}s)`,
                    recordedVoiceDraft.url,
                    recordedVoiceDraft.duration,
                    selectedContact?.targetUserId || undefined,
                    selectedContact?.name || undefined,
                    selectedContact?.targetUserRole || undefined,
                    selectedAttachments.length > 0 ? selectedAttachments : undefined
                  );
                  setRecordedVoiceDraft(null);
                  setSelectedAttachments([]);
                }}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition cursor-pointer"
              >
                <Send className="w-3 h-3 text-white" />
                <span>Envoyer</span>
              </button>

              {/* Transfer voice draft */}
              <button
                type="button"
                onClick={() => {
                  triggerShareModal({
                    type: 'voice',
                    url: recordedVoiceDraft.url,
                    duration: recordedVoiceDraft.duration,
                    name: `Note vocale (${recordedVoiceDraft.duration}s)`
                  });
                  setRecordedVoiceDraft(null);
                }}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition cursor-pointer"
                title="Transférer à un autre destinataire scolaire"
              >
                <Share2 className="w-3 h-3 text-white" />
                <span>Transférer</span>
              </button>

              {/* Delete / Discard draft */}
              <button
                type="button"
                onClick={() => {
                  setRecordedVoiceDraft(null);
                }}
                className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                title="Supprimer la note vocale"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Recording Indicator Ribbon */}
        {isRecording && (
          <div className="bg-rose-50 text-rose-900 text-[10px] px-4 py-2 border-t border-rose-100 flex justify-between items-center font-mono">
            <div className="flex items-center gap-1.5 font-bold animate-pulse text-rose-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping"></span>
              <span>🎤 ENREGISTREUR GEMA ACTIF (Parlez maintenant)...</span>
            </div>
            <span className="font-bold bg-rose-200 text-rose-800 px-2 py-0.5 rounded font-mono text-xs">
              {recordDuration}s / 2min Max
            </span>
          </div>
        )}

        {/* Dynamic Attachment Selector Panel */}
        {showAttachmentPicker && (
          <div className="p-3 bg-slate-100 border-t space-y-2 animate-in slide-in-from-bottom duration-200">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-slate-700 font-mono">
                📎 Sélectionner un document d'établissement à joindre :
              </span>
              <button
                type="button"
                onClick={() => setShowAttachmentPicker(false)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Fermer
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MOCK_ATTACHMENT_TEMPLATES.map((tmpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectTemplateFile(tmpl)}
                  className="p-2 bg-white rounded-xl border border-gray-250 text-left text-xs font-semibold hover:bg-blue-50 hover:border-blue-300 transition duration-150 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="block truncate">{tmpl.name}</span>
                    <span className="text-[9px] text-gray-450 font-mono block">{tmpl.size}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom file uploading simulation & REAL upload */}
            <div className="pt-2.5 border-t border-dashed border-gray-350 space-y-2">
              <input
                type="file"
                ref={realFileInputRef}
                onChange={handleRealFileImport}
                className="hidden"
                multiple
              />
              
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => realFileInputRef.current?.click()}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Paperclip className="w-3.5 h-3.5 text-white" />
                  <span>Importer un vrai fichier local</span>
                </button>
                
                <div className="flex-1 flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Ou simuler le nom d'un fichier..."
                    value={customFileName}
                    onChange={(e) => setCustomFileName(e.target.value)}
                    className="flex-1 bg-white border border-gray-250 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCustomFile}
                    className="bg-slate-700 hover:bg-slate-850 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
                  >
                    Simuler
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Input Bar Footer */}
        <div className="border-t p-3 bg-gray-50 shrink-0">
          {superAdminGlobalMonitor ? (
            <div className="text-center text-red-700 text-[10px] font-bold p-1 font-mono uppercase bg-red-50 border border-red-100 rounded-lg">
              🛡️ Vous êtes en mode lecture seule surveillance. Désactivez le commutateur pour répondre.
            </div>
          ) : (
            <form onSubmit={handleSendText} className="flex gap-2 items-center">
              {/* Attachment clip */}
              <button
                type="button"
                onClick={() => setShowAttachmentPicker(prev => !prev)}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  showAttachmentPicker ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-white hover:bg-gray-100 text-gray-500 border-gray-250'
                }`}
                title="Joindre un fichier de relevé ou d'assiduité"
              >
                <Paperclip className="w-5 h-5 text-blue-600" />
              </button>

              {/* Dictaphone Mic button */}
              <button
                type="button"
                onClick={handleToggleRecord}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isRecording 
                    ? 'bg-red-600 text-white border-red-600 animate-pulse' 
                    : 'bg-white hover:bg-gray-100 text-purple-650 border-gray-250'
                }`}
                title={isRecording ? 'Arrêter et envoyer la directive vocale' : 'Enregistrer une directive vocale'}
              >
                {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5 text-purple-600" />}
              </button>

              {/* Text Area */}
              <input
                type="text"
                className="flex-1 bg-white border border-gray-250 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
                placeholder={isRecording ? 'Le dictaphone provincial est actif... parlez maintenant.' : 'Rédiger une directive scolaire officielle...'}
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                disabled={isRecording}
              />

              {/* Send */}
              <button
                type="submit"
                disabled={(!typedText.trim() && selectedAttachments.length === 0) || isRecording}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-xl transition cursor-pointer shrink-0"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* SHARE / FORWARD MODAL DIALOG */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl border animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase font-mono flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-blue-600 animate-pulse" />
                <span>Transférer le Document</span>
              </h4>
              <button 
                onClick={() => { setShowShareModal(false); setSharingAttachment(null); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-gray-50 p-2.5 rounded-lg border flex items-center gap-2 text-xs">
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="min-w-0">
                <strong className="block truncate text-slate-800 font-mono text-[11px]">{sharingAttachment?.name}</strong>
                <span className="text-[10px] text-gray-450">{sharingAttachment?.size}</span>
              </div>
            </div>

            <span className="text-[9px] uppercase font-bold text-gray-450 font-mono block">
              Sélectionnez le destinataire ci-dessous :
            </span>

            <div className="max-h-48 overflow-y-auto space-y-1 divide-y divide-gray-100 pr-1">
              {contacts.map(c => (
                <button
                  key={c.id}
                  onClick={() => executeShareForward(c)}
                  className="w-full text-left p-2 rounded-lg hover:bg-blue-50 text-xs flex justify-between items-center transition cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold block truncate text-slate-850">{c.name}</span>
                    <span className="text-[10px] text-gray-500 font-mono block">{c.roleLabel}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
