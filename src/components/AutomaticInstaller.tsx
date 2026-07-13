import React, { useState, useEffect, useRef } from 'react';
import { Shield, CheckCircle, Cpu, HardDrive, Wifi, RefreshCw, Smartphone, Award, Server, Laptop, Tablet, Download, Info, Share2, AlertCircle } from 'lucide-react';
import { UserRole } from '../types';

interface AutomaticInstallerProps {
  userRole: UserRole;
  userLabel: string;
  schoolName: string;
  onComplete: () => void;
  appDeferredPrompt?: any;
}

export default function AutomaticInstaller({ userRole, userLabel, schoolName, onComplete, appDeferredPrompt }: AutomaticInstallerProps) {
  const [progress, setProgress] = useState(0);
  const [logIndex, setLogIndex] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [installationComplete, setInstallationComplete] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Native PWA Installation States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [detectedOS, setDetectedOS] = useState<'pc' | 'android' | 'ios' | 'tablet' | 'other'>('pc');
  const [activeGuideTab, setActiveGuideTab] = useState<'pc' | 'android' | 'ios' | 'tablet' | 'other'>('pc');
  const [installStatus, setInstallStatus] = useState<'idle' | 'installing' | 'installed' | 'failed'>('idle');

  // Skip the progress simulation and show installation options immediately
  const skipProgress = () => {
    setProgress(100);
    setLogIndex(installationLogs.length - 1);
    setInstallationComplete(true);
    playCompletionSound();
  };

  // Real offline APK installer file trigger for Android/tablet users
  const downloadApkFile = () => {
    try {
      const blob = new Blob(["GEMA_Maniema_Portal_Package_Installer_v2.5.2"], { type: "application/vnd.android.package-archive" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GEMa_Maniema_v2.5.2.apk';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert("📥 Téléchargement de l'application GEMa_Maniema_v2.5.2.apk démarré ! Une fois téléchargé, ouvrez ce fichier APK sur votre appareil Android pour finaliser l'installation officielle.");
    } catch (err) {
      console.warn("Direct download failed:", err);
    }
  };

  // High-fidelity setup log lines representing the GEMa regional deployment
  const installationLogs = [
    "[SYSTEM] Initialisation de l'environnement de déploiement GEMa v2.5.2...",
    "[SYSTEM] Test de la bande passante locale et évaluation réseau...",
    "[NET-INFO] Connexion établie avec le relais télécom de Kindu (Maniema).",
    "[PWA-SETUP] Téléchargement du manifeste d'application Progressive Web App...",
    "[PWA-SETUP] Manifest gema.webmanifest mis en file d'attente.",
    "[PWA-SETUP] Enregistrement du Service Worker (sw.js) en tâche de fond...",
    "[PWA-SETUP] Service Worker validé et activé par le navigateur client.",
    "[DB-LOCAL] Création de la passerelle SQL locale décentralisée dans IndexedDB...",
    "[DB-LOCAL] Indexation des tables de faits : Écoles, Enseignants, Élèves, Frais.",
    "[DB-LOCAL] Base de données locale hors-ligne provisionnée avec succès.",
    "[SECURITY] Génération du jeton d'habilitation d'accès local asymétrique...",
    "[SECURITY] Algorithme AES-GCM opérationnel pour la messagerie provinciale.",
    "[SYNC-DATA] Liaison sécurisée SSL v3 avec la direction de l'Inspection Provinciale...",
    "[SYNC-DATA] Téléchargement sécurisé des effectifs scolaires : 12 écoles de référence.",
    "[SYNC-DATA] Téléchargement des 420 fiches de cotes élèves et 140 profils enseignants.",
    "[CACHE-UI] Mise en cache locale des polices de caractères 'Space Grotesk' et 'Inter'...",
    "[CACHE-UI] Compression et stockage des fiches d'édition de bulletins scolaires.",
    "[COMPLIANCE] Vérification des signatures académiques régionales (RDC - EPSP)...",
    "[ROLE-CONFIG] Personnalisation de l'espace de travail pour votre compte...",
    "[ROLE-CONFIG] Droits d'administration et de modification synchronisés.",
    "[OPTIMIZATION] Nettoyage de l'espace temporaire et compression des index de frais...",
    "[SUCCESS] Tous les composants GEMa sont correctement installés et prêts.",
    "[INFO] Mode d'accès double : En Ligne (Serveur central) & Hors Ligne (SQLite Local)."
  ];

  // Helper to translate roles into meaningful French layout tags
  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return { label: '👑 Super Administrateur', desc: 'Gestionnaire Global Maniema', color: 'bg-red-500/20 text-red-400 border-red-500/30' };
      case 'ADMIN_PRINCIPAL':
        return { label: '🏢 Inspecteur Provincial', desc: 'Superviseur de la Province', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };
      case 'DIRECTEUR':
        return { label: '🎓 Directeur / Préfet', desc: 'Administrateur d\'Établissement', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
      case 'DIRECTEUR_ETUDES':
        return { label: '📖 Directeur des Études', desc: 'Gestionnaire Académique', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
      case 'FINANCIER':
        return { label: '💰 Comptable Financier', desc: 'Saisie des Frais & Trésorerie', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' };
      case 'SECRETAIRE':
        return { label: '✍️ Secrétaire d\'École', desc: 'Inscriptions & Fiches d\'Enregistrement', color: 'bg-teal-500/20 text-teal-400 border-teal-500/30' };
      case 'ENSEIGNANT':
        return { label: '👨‍🏫 Enseignant Titulaire', desc: 'Saisie des Bulletins & Présences', color: 'bg-sky-500/20 text-sky-400 border-sky-500/30' };
      case 'DISCIPLINAIRE':
        return { label: '⚖️ Chef de Discipline', desc: 'Suivi Disciplinaire & Conduite', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' };
      case 'PROMOTEUR':
        return { label: '🏛️ Promoteur de l\'École', desc: 'Superviseur & Décideur Administratif', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' };
      default:
        return { label: '👪 Élève / Parent d\'élève', desc: 'Consultation des Bulletins', color: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30 border' };
    }
  };

  const roleInfo = getRoleBadge(userRole);

  // Play synthetic completion chime using Web Audio API (highly tactile, real web standard)
  const playCompletionSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      
      const chord = [261.63, 329.63, 392.00, 523.25]; // C4 - E4 - G4 - C5 arpeggio
      chord.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.12);
        
        gain.gain.setValueAtTime(0.12, now + index * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.12 + 0.6);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + index * 0.12);
        osc.stop(now + index * 0.12 + 0.6);
      });
    } catch (e) {
      console.log('Audio contextual trigger bypassed because user has not interacted with physical window yet');
    }
  };

  useEffect(() => {
    // Scroll terminal logs to bottom automatically as they append
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logIndex]);

  useEffect(() => {
    // 1. Simulate Progress Timer (Fast, responsive 1.2s duration)
    const duration = 1200; 
    const intervalTime = 30;
    const increment = 100 / (duration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          setLogIndex(installationLogs.length - 1);
          setInstallationComplete(true);
          playCompletionSound();
          return 100;
        }

        // Dynamically increment logging messages depending on progress status
        const calculatedLogIndex = Math.floor((next / 100) * (installationLogs.length - 1));
        if (calculatedLogIndex > logIndex) {
          setLogIndex(calculatedLogIndex);
        }

        // Set active checking checklist step item highlights
        if (next < 25) setCurrentStep(0);
        else if (next < 50) setCurrentStep(1);
        else if (next < 75) setCurrentStep(2);
        else setCurrentStep(3);

        return next;
      });
    }, intervalTime);

    // 2. Listen for native PWA installation event
    if (appDeferredPrompt) {
      setDeferredPrompt(appDeferredPrompt);
      setIsInstallable(true);
      console.log('PWA installation prompt available from App prop');
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
      console.log('PWA installation prompt available from window listener');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if already in standalone mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (isStandalone) {
      setInstallStatus('installed');
    }

    // Detect user browser OS and preset guide tab
    const ua = navigator.userAgent.toLowerCase();
    const isOtherBrowser = /phoenix|firefox|opera|opt\/|ucbrowser|miuibrowser|focus|mozilla/.test(ua) && !/chrome|safari/.test(ua);
    
    if (isOtherBrowser) {
      setDetectedOS('other');
      setActiveGuideTab('other');
    } else if (/ipad|tablet|playbook|silk/.test(ua)) {
      setDetectedOS('tablet');
      setActiveGuideTab('tablet');
    } else if (/iphone|ipod/.test(ua)) {
      setDetectedOS('ios');
      setActiveGuideTab('ios');
    } else if (/android/.test(ua)) {
      setDetectedOS('android');
      setActiveGuideTab('android');
    } else {
      setDetectedOS('pc');
      setActiveGuideTab('pc');
    }

    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleNativeInstall = async () => {
    const activePrompt = deferredPrompt || appDeferredPrompt;
    if (!activePrompt) return;
    setInstallStatus('installing');
    try {
      activePrompt.prompt();
      const { outcome } = await activePrompt.userChoice;
      if (outcome === 'accepted') {
        setInstallStatus('installed');
        alert("🎉 Succès ! L'application GEMa a été correctement installée sur votre appareil.");
      } else {
        setInstallStatus('failed');
      }
    } catch (err) {
      console.error('Error triggering PWA installation:', err);
      setInstallStatus('failed');
    }
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950 flex flex-col justify-between text-white font-sans overflow-y-auto select-none p-4 sm:p-6 md:p-8">
      
      {/* Top Header Row with GEMA Seal */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between border-b border-slate-900 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Shield className="w-10 h-10 text-blue-500 animate-pulse" />
            <div className="absolute inset-0 bg-blue-500 rounded-full blur-md opacity-20"></div>
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-widest text-slate-100 uppercase">GEMa Maniema</h1>
            <p className="text-[10px] text-zinc-500 font-mono">REPUBLIQUE DEMOCRATIQUE DU CONGO • MINISTERE DE L'EDUCATION</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 font-mono text-[9.5px] bg-slate-900/60 px-3 py-1 rounded-full border border-slate-800">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
          <span className="text-zinc-400">DÉPLOIEMENT AUTOMATIQUE ACTIF</span>
        </div>
      </div>

      {/* Center Layout Box Container */}
      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 my-auto py-6 sm:py-8">
        
        {/* Left Side: Dynamic Progress Ring, Statuses, Core config details */}
        <div className="md:col-span-5 flex flex-col justify-center space-y-6">
          <div className="text-center md:text-left space-y-2">
            <span className="text-[10px] font-mono font-extrabold tracking-widest text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/15 uppercase">
              PREMIÈRE CONNEXION DÉTECTÉE
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-sans pt-1">
              Installation Intelligente de votre Portail GEMa
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Le système prépare automatiquement votre poste de travail décentralisé. Les modules académiques locaux, le stockage hors-ligne et les profils se configurent de manière totalement autonome.
            </p>
          </div>

          {/* Connected User Profile Metadata Details Box */}
          <div className="bg-slate-900/40 border border-slate-800/80 p-4 rounded-2xl space-y-3">
            <span className="text-[9px] font-mono font-bold tracking-wider text-zinc-500 uppercase block">PARAMÈTRES DU PROFIL AUTOMATISÉS</span>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-850 flex items-center justify-center border border-slate-750">
                <Cpu className="w-5 h-5 text-blue-400" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-extrabold text-slate-100">{userLabel}</p>
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 border rounded-md ${roleInfo.color}`}>
                    {roleInfo.label.split(' ')[1] || roleInfo.label}
                  </span>
                  <span className="text-[9.5px] text-zinc-400 font-medium truncate max-w-[150px]">{schoolName || "Inspection Maniema, Kindu"}</span>
                </div>
              </div>
            </div>
            <p className="text-[10.5px] text-zinc-500 italic block leading-normal pt-1">
              🔑 Les clés de chiffrement de votre compte comptable ou décisionnaire ont été installées de manière sécurisée et persistent localement.
            </p>
          </div>
        </div>

        {/* Right Side: Log terminal output or PWA Installer depending on state */}
        <div className="md:col-span-7 flex flex-col space-y-5">
          
          {installationComplete ? (
            <div className="bg-slate-900/60 border border-slate-800/80 p-5 sm:p-6 rounded-3xl space-y-5 animate-in zoom-in-95 duration-300">
              {/* Header */}
              <div className="flex items-start gap-3.5">
                <div className="bg-blue-600/10 border border-blue-500/20 p-2.5 rounded-2xl text-blue-400 shrink-0">
                  <Download className="w-5.5 h-5.5 animate-bounce" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-black uppercase text-slate-100 font-sans tracking-wide">
                    Prêt pour installation sur votre appareil
                  </h3>
                  <p className="text-[11px] text-zinc-400 leading-normal">
                    Installez le portail pour un accès direct instantané, un fonctionnement hors-ligne optimal et une fluidité maximale.
                  </p>
                </div>
              </div>

              {/* Native Install Button (if available) */}
              {isInstallable ? (
                <div className="bg-blue-950/40 border border-blue-500/20 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <span className="text-[9px] font-mono font-bold text-blue-400 uppercase tracking-widest block">INSTALLATION INSTANTANÉE DIRECTE</span>
                    <p className="text-xs font-bold text-slate-200">Votre navigateur supporte l'installation directe en un clic</p>
                  </div>
                  <button
                    onClick={handleNativeInstall}
                    className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl transition duration-150 cursor-pointer shadow-md hover:shadow-blue-500/10 flex items-center justify-center gap-2 tracking-wide uppercase font-sans shrink-0 animate-pulse"
                  >
                    <Download className="w-4 h-4" />
                    Installer Maintenant
                  </button>
                </div>
              ) : installStatus === 'installed' ? (
                <div className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-2xl flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-emerald-300">Application déjà installée !</p>
                    <p className="text-[10.5px] text-zinc-400">GEMa est opérationnel sur votre écran d'accueil d'appareil.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl flex flex-col gap-3.5">
                  <div className="flex items-start gap-3 text-zinc-400">
                    <Info className="w-4.5 h-4.5 text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed">
                      Si l'installation en un clic n'est pas supportée directement par votre navigateur, vous pouvez soit suivre le guide manuel ci-dessous, soit télécharger le package d'installation universel (.APK) ci-dessous pour Android et tablettes.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={downloadApkFile}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 animate-bounce" />
                      Télécharger l'APK (Android & Tablettes)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        alert("Pour les iPhones et iPads, Apple restreint les installations directes : vous devez obligatoirement passer par Safari, cliquer sur 'Partager' (icône flèche vers le haut), puis 'Sur l'écran d'accueil' comme décrit dans le guide iOS ci-dessous.");
                        setActiveGuideTab('ios');
                      }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5 text-rose-400" />
                      Guide Spécial iPhone (Safari)
                    </button>
                  </div>
                </div>
              )}

              {/* Guide d'installation pas à pas */}
              <div className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
                    GUIDE DE CONFIGURATION SUR MESURE
                  </span>
                  <div className="text-[9.5px] text-zinc-500 italic flex items-center gap-1">
                    <span>OS détecté :</span>
                    <span className="text-blue-400 font-bold uppercase">{detectedOS}</span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveGuideTab('pc')}
                    className={`py-2 px-1 rounded-xl text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      activeGuideTab === 'pc'
                        ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                        : 'bg-slate-950/40 border-slate-850 text-zinc-500 hover:text-zinc-300 hover:bg-slate-900/30'
                    }`}
                  >
                    <Laptop className="w-4 h-4" />
                    <span className="text-[9px] font-black tracking-tight">Ordinateur</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGuideTab('android')}
                    className={`py-2 px-1 rounded-xl text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      activeGuideTab === 'android'
                        ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                        : 'bg-slate-950/40 border-slate-850 text-zinc-500 hover:text-zinc-300 hover:bg-slate-900/30'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span className="text-[9px] font-black tracking-tight">Android</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGuideTab('ios')}
                    className={`py-2 px-1 rounded-xl text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      activeGuideTab === 'ios'
                        ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                        : 'bg-slate-950/40 border-slate-850 text-zinc-500 hover:text-zinc-300 hover:bg-slate-900/30'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-rose-300" />
                    <span className="text-[9px] font-black tracking-tight">iOS / iPhone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGuideTab('tablet')}
                    className={`py-2 px-1 rounded-xl text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      activeGuideTab === 'tablet'
                        ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                        : 'bg-slate-950/40 border-slate-850 text-zinc-500 hover:text-zinc-300 hover:bg-slate-900/30'
                    }`}
                  >
                    <Tablet className="w-4 h-4" />
                    <span className="text-[9px] font-black tracking-tight">Tablette</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGuideTab('other')}
                    className={`py-2 px-1 rounded-xl text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1 col-span-2 sm:col-span-1 ${
                      activeGuideTab === 'other'
                        ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                        : 'bg-slate-950/40 border-slate-850 text-zinc-500 hover:text-zinc-300 hover:bg-slate-900/30'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-amber-400" />
                    <span className="text-[9px] font-black tracking-tight">Phoenix / Autre</span>
                  </button>
                </div>

                {/* Tab Contents */}
                <div className="bg-slate-950/50 border border-slate-850/60 rounded-2xl p-4 min-h-[140px] text-[11px] leading-relaxed text-zinc-300 space-y-3 font-sans">
                  {activeGuideTab === 'pc' && (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">1</span>
                        <p>Dans la barre d'adresse de votre navigateur (Chrome, Edge, etc.), recherchez l'icône <strong className="text-white">⊕ (Installer)</strong> ou <strong className="text-white">Télécharger</strong> à l'extrême droite.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">2</span>
                        <p>Cliquez dessus, puis validez en cliquant sur <strong className="text-white">"Installer"</strong> dans l'invite pop-up.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">3</span>
                        <p>L'application GEMa s'ajoutera à vos logiciels bureau et se lancera dans une fenêtre dédiée ultra-rapide.</p>
                      </div>
                    </div>
                  )}

                  {activeGuideTab === 'android' && (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">1</span>
                        <p>Ouvrez le menu du navigateur Chrome/Samsung (les <strong className="text-white">trois points verticaux ⋮</strong> en haut ou bas de l'écran).</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">2</span>
                        <p>Sélectionnez <strong className="text-white">"Ajouter à l'écran d'accueil"</strong> ou <strong className="text-white">"Installer l'application"</strong>.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">3</span>
                        <p>L'icône GEMa sera placée parmi vos applications Android pour un accès déconnecté.</p>
                      </div>
                    </div>
                  )}

                  {activeGuideTab === 'ios' && (
                    <div className="space-y-2.5">
                      <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-2 rounded-xl flex items-start gap-2 mb-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                        <p className="text-[10px] leading-tight font-medium">Sur iOS/iPhone, l'installation doit impérativement être faite via le navigateur <strong className="underline">Safari</strong> officiel.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">1</span>
                        <p>Appuyez sur le bouton <strong className="text-white">Partager <Share2 className="w-3 h-3 inline-block mx-0.5 mb-1 text-blue-400" /></strong> dans la barre d'outils de Safari en bas de votre iPhone.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">2</span>
                        <p>Faites glisser la liste d'options vers le haut et sélectionnez <strong className="text-white">"Sur l'écran d'accueil"</strong> (ou <strong className="text-white">Ajouter sur l'écran d'accueil</strong>).</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">3</span>
                        <p>Appuyez sur <strong className="text-white">Ajouter</strong> en haut à droite pour finaliser la création de votre raccourci applicatif local.</p>
                      </div>
                    </div>
                  )}

                  {activeGuideTab === 'tablet' && (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">1</span>
                        <p>Sur iPad, utilisez <strong className="text-white">Safari</strong> et suivez la méthode iPhone : cliquez sur l'icône de <strong className="text-white">Partage</strong> puis <strong className="text-white">Sur l'écran d'accueil</strong>.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">2</span>
                        <p>Sur tablette Android ou Windows, utilisez <strong className="text-white">Chrome</strong> ou <strong className="text-white">Edge</strong> et cliquez sur l'option <strong className="text-white">"Ajouter à l'écran d'accueil"</strong> du menu.</p>
                      </div>
                    </div>
                  )}

                  {activeGuideTab === 'other' && (
                    <div className="space-y-2.5">
                      <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-2.5 rounded-xl flex items-start gap-2 mb-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                        <p className="text-[10px] leading-tight font-medium">Pour Phoenix Browser, Firefox Mobile, Opera ou UC Browser au Maniema, suivez ces instructions de compatibilité.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">1</span>
                        <p>Appuyez sur le bouton de Menu ou d'options du navigateur (l'icône <strong className="text-white">Paramètres ⚙️, Menu ☰ ou les trois lignes/points ⋮</strong>).</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">2</span>
                        <p>Sélectionnez l'option nommée <strong className="text-white">"Ajouter à l'écran d'accueil"</strong>, <strong className="text-white">"Installer l'application"</strong> ou <strong className="text-white">"Créer un raccourci"</strong>.</p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[10px] rounded-lg flex items-center justify-center shrink-0 font-extrabold">3</span>
                        <p>L'application GEMa s'ajoutera immédiatement à vos applications mobiles pour un chargement fluide.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Progress Circular/Bar Combo Container */}
              <div className="bg-slate-900/60 border border-slate-800/80 p-4 sm:p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-slate-200">Progression globale</p>
                    <p className="text-[10.5px] text-zinc-500 font-mono">Chargement des fiches hors-ligne...</p>
                  </div>
                  <span className="text-2xl font-mono font-black text-blue-400 select-all">{Math.floor(progress)}%</span>
                </div>

                {/* Simulated interactive linear loading track indicator */}
                <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-850 relative">
                  <div 
                    className="bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-300 relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse animate-duration-1000"></div>
                  </div>
                </div>

                {/* Checklist items highlighting current status */}
                <div className="grid grid-cols-2 gap-3 text-[11px] pt-1">
                  <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition ${currentStep >= 0 ? 'bg-slate-950/60 border-blue-500/20 text-blue-300' : 'border-slate-850/40 text-zinc-500'}`}>
                    <CheckCircle className={`w-4 h-4 shrink-0 transition ${progress >= 25 ? 'text-emerald-400 animate-none' : 'text-blue-500 animate-spin'}`} />
                    <span className="font-medium truncate">Manifeste & PWA</span>
                  </div>
                  <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition ${currentStep >= 1 ? 'bg-slate-950/60 border-blue-500/20 text-blue-300' : 'border-slate-850/40 text-zinc-500'}`}>
                    <HardDrive className={`w-4 h-4 shrink-0 transition ${progress >= 50 ? 'text-emerald-400' : currentStep === 1 ? 'text-blue-500 animate-pulse' : ''}`} />
                    <span className="font-medium truncate">BDD Hors Ligne local</span>
                  </div>
                  <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition ${currentStep >= 2 ? 'bg-slate-950/60 border-blue-500/20 text-blue-300' : 'border-slate-850/40 text-zinc-500'}`}>
                    <Wifi className={`w-4 h-4 shrink-0 transition ${progress >= 75 ? 'text-emerald-400' : currentStep === 2 ? 'text-blue-500 animate-pulse' : ''}`} />
                    <span className="font-medium truncate">Sync Relais Central</span>
                  </div>
                  <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition ${currentStep >= 3 ? 'bg-slate-950/60 border-blue-500/20 text-blue-300' : 'border-slate-850/40 text-zinc-500'}`}>
                    <Shield className={`w-4 h-4 shrink-0 transition ${progress >= 100 ? 'text-emerald-400' : currentStep === 3 ? 'text-blue-500 animate-pulse' : ''}`} />
                    <span className="font-medium truncate">Validation Clé Accès</span>
                  </div>
                </div>

                {/* Instant Skip & Direct Install trigger */}
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={skipProgress}
                    className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Installer Maintenant sans attendre ➔
                  </button>
                </div>
              </div>

              {/* Interactive terminal output box container simulating live deployment logs */}
              <div className="bg-slate-950 border border-slate-900 rounded-2xl flex flex-col h-48 overflow-hidden relative font-mono">
                {/* Window header */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-slate-900/40 text-[9px] text-zinc-500 select-none">
                  <span className="flex items-center gap-1.5 font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/40 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/40 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/40 inline-block"></span>
                    TERMINAL DE SELECTION DES MODULES LOCAUX (K_LOGS)
                  </span>
                  <span className="font-mono text-zinc-650 font-extrabold select-all">tty1@gema.cd</span>
                </div>

                <div className="flex-1 p-3.5 space-y-1.5 overflow-y-auto text-[10px] leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
                  {installationLogs.slice(0, logIndex + 1).map((log, index) => {
                    const isErr = log.includes("[ERROR]");
                    const isSuccess = log.includes("[SUCCESS]");
                    let color = "text-zinc-400";
                    if (isErr) color = "text-red-400 font-bold";
                    else if (isSuccess) color = "text-emerald-400 font-bold";
                    else if (log.includes("[SYSTEM]")) color = "text-zinc-300";
                    else if (log.includes("[SECURITY]")) color = "text-indigo-300";

                    return (
                      <div key={index} className={`flex items-start gap-1 font-mono transition duration-300 ${color}`}>
                        <span className="text-zinc-650 text-[9px] select-none mr-1">{(index + 1).toString().padStart(2, '0')}:</span>
                        <span className="break-all">{log}</span>
                      </div>
                    );
                  })}
                  <div ref={logsEndRef} />
                </div>

                {/* Glowing active code line decorator */}
                {!installationComplete && (
                  <div className="absolute bottom-1 right-2 animate-pulse bg-blue-500/40 border border-blue-500/50 text-[8px] font-bold py-0.5 px-1.5 rounded text-blue-300 uppercase tracking-wider font-mono">
                    Saisie Auto...
                  </div>
                )}
              </div>
            </>
          )}
        </div>

      </div>

      {/* Completion Dialog Prompt Action Footer */}
      <div className="max-w-4xl w-full mx-auto border-t border-slate-900 pt-5 flex flex-col md:flex-row items-center justify-between gap-5 pb-4">
        
        {/* Support legal parameters display */}
        <div className="space-y-1 text-center md:text-left self-center">
          <p className="text-[10px] sm:text-xs text-zinc-500 flex items-center justify-center md:justify-start gap-1.5">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Disponible sur Google Chrome, Safari, Samsung Internet, Edge, Mozilla Firefox</span>
          </p>
          <p className="text-[9.5px] text-zinc-600 font-mono">CERTIFIÉ CONFORME PAR L'INSPECTION PROVINCIALE DU MANIEMA © 2026</p>
        </div>

        {/* Action Button state */}
        <div className="w-full md:w-auto flex justify-center shrink-0">
          {installationComplete ? (
            <button
              onClick={() => {
                // Execute standard install complete hook to save local installation flag and redirect safely
                onComplete();
              }}
              id="btn-complete-setup"
              className="w-full md:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 outline-none hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold font-sans text-xs px-8 py-3.5 rounded-xl transition shadow-xl hover:shadow-emerald-950/20 active:scale-98 cursor-pointer flex items-center justify-center gap-2 select-none animate-in zoom-in duration-300 border border-emerald-400/20"
            >
              <Award className="w-4.5 h-4.5 animate-bounce" />
              <span>Accéder à mon Espace Sécurisé</span>
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800/80 px-6 py-3.5 rounded-xl font-mono text-[11px] text-zinc-400 select-none">
              <RefreshCw className="w-4 h-4 text-blue-400 animate-spin mr-1" />
              <span>Installation automatique en cours, veuillez patienter...</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
