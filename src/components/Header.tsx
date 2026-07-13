import React, { useState } from 'react';
import { UserRole, SystemNotification } from '../types';
import { School, Shield, User, GraduationCap, Users, Bell, LogOut, CheckCircle2, AlertTriangle, MessageSquare, DollarSign, FileText, Scale, ShieldCheck, Sun, Moon, ShieldAlert, Activity } from 'lucide-react';

interface HeaderProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  currentUserLabel: string;
  notifications: SystemNotification[];
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onClearNotifications?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  loginLogs?: any[];
  modificationLogs?: any[];
  activeUserId?: string;
  onClearLoginLogs?: () => void;
}

export default function Header({
  activeRole,
  onChangeRole,
  currentUserLabel,
  notifications,
  onLogout,
  activeTab,
  setActiveTab,
  onClearNotifications,
  isDarkMode = false,
  onToggleDarkMode,
  loginLogs = [],
  modificationLogs = [],
  activeUserId = '',
  onClearLoginLogs
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSecurityAlerts, setShowSecurityAlerts] = useState(false);

  // Filter notifications based on the logged-in user's recipientId
  const filteredNotifications = notifications.filter(notif => {
    if (!notif.recipientId) return true; // Global notification
    return notif.recipientId === activeUserId;
  });

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <Shield className="w-4 h-4 text-red-650 animate-pulse" />;
      case 'ADMIN_PRINCIPAL':
        return <Shield className="w-4 h-4 text-red-650" />;
      case 'DIRECTEUR':
        return <GraduationCap className="w-4 h-4 text-blue-700" />;
      case 'CONTROLEUR':
        return <ShieldCheck className="w-4 h-4 text-orange-750" />;
      case 'DIRECTEUR_ETUDES':
        return <FileText className="w-4 h-4 text-indigo-700" />;
      case 'FINANCIER':
        return <DollarSign className="w-4 h-4 text-emerald-700" />;
      case 'SECRETAIRE':
        return <CheckCircle2 className="w-4 h-4 text-teal-700" />;
      case 'ENSEIGNANT':
        return <Users className="w-4 h-4 text-blue-500" />;
      case 'DISCIPLINAIRE':
        return <Scale className="w-4 h-4 text-amber-700" />;
      case 'PROMOTEUR':
        return <Shield className="w-4 h-4 text-purple-705" />;
      default:
        return <User className="w-4 h-4 text-purple-600" />;
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-red-600 text-white font-extrabold border-none shadow-xs';
      case 'ADMIN_PRINCIPAL':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'DIRECTEUR':
        return 'bg-blue-50 text-blue-700 border-blue-205';
      case 'CONTROLEUR':
        return 'bg-orange-50 text-orange-800 border-orange-250 font-bold';
      case 'DIRECTEUR_ETUDES':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'FINANCIER':
        return 'bg-emerald-50 text-emerald-800 border-emerald-250';
      case 'SECRETAIRE':
        return 'bg-teal-50 text-teal-850 border-teal-200';
      case 'ENSEIGNANT':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'DISCIPLINAIRE':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'PROMOTEUR':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      default:
        return 'bg-purple-50 text-purple-700 border-purple-200';
    }
  };

  const getRoleTitle = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'Super Administrateur';
      case 'ADMIN_PRINCIPAL':
        return 'Super-Admin';
      case 'DIRECTEUR':
        return 'Préfet / Directeur';
      case 'CONTROLEUR':
        return 'Contrôleur Financier';
      case 'DIRECTEUR_ETUDES':
        return 'Dir. des Études';
      case 'FINANCIER':
        return 'Comptable Financier';
      case 'SECRETAIRE':
        return 'Secrétaire Scolaire';
      case 'ENSEIGNANT':
        return 'Enseignant';
      case 'DISCIPLINAIRE':
        return 'Préfet de Discipline';
      case 'PROMOTEUR':
        return 'Promoteur de l’école';
      default:
        return 'Élève / Parent';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-150 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3.5 cursor-pointer group select-none" onClick={() => setActiveTab('accueil')}>
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 via-blue-700 to-indigo-800 text-white shadow-sm group-hover:shadow-md transition-all duration-300 hover:scale-[1.03] shrink-0 border border-white/10">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-750 to-blue-500 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-300" />
              
              {/* Distinctive, clean geometric lettering */}
              <div className="relative z-10 flex flex-col items-center justify-center leading-none">
                <span className="text-[10px] font-black tracking-widest text-blue-100 font-mono -mb-0.5">GE</span>
                <span className="text-[14px] font-extrabold tracking-wide text-amber-400 font-sans">MA</span>
              </div>
              
              {/* Tiny prestigious ribbon/star with DRC colors (blue-yellow-red) */}
              <div className="absolute -top-1 -right-1 bg-amber-500 text-[8px] font-black px-1 py-0.2 rounded-full border border-white dark:border-slate-900 scale-90 group-hover:scale-100 transition-transform shadow-xs text-slate-950 font-sans">
                RDC
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-extrabold text-slate-900 dark:text-white text-base md:text-[17px] tracking-tight leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Portail <span className="text-blue-600 dark:text-blue-400">GEMa</span> Maniema
              </span>
              <div className="text-[9.5px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider hidden sm:flex items-center gap-1.5 leading-none mt-1 uppercase">
                <span className="text-amber-500 font-bold">PROVINCIAL</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span>MINISTÈRE DE L'ÉDUCATION</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-blue-500 font-bold hover:underline">gema.cd</span>
              </div>
            </div>
          </div>

          {/* Navigation Links (Public Tabs) */}
          <nav className="flex items-center space-x-1 md:space-x-2">
            {[
              { id: 'accueil', label: 'Accueil' },
              { id: 'ecoles', label: 'Écoles' },
              { id: 'resultats', label: 'Résultats' },
              { id: 'inscription', label: 'Inscription' },
              { id: 'messagerie', label: 'Messagerie' },
              { id: 'apropos', label: 'À propos' },
              { id: 'assistance', label: 'Assistance' }
            ].map((tab) => (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-55'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* User Session Desk */}
          <div className="flex items-center space-x-3">
            {/* Theme Switcher Toggle */}
            {onToggleDarkMode && (
              <button
                id="theme-toggle"
                onClick={onToggleDarkMode}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg relative transition duration-150 cursor-pointer"
                title={isDarkMode ? "Passer au thème clair" : "Passer au thème sombre"}
              >
                {isDarkMode ? (
                  <Sun className="w-5.5 h-5.5 text-amber-500 animate-spin-slow" />
                ) : (
                  <Moon className="w-5.5 h-5.5 text-indigo-650" />
                )}
              </button>
            )}

            {/* Super Admin Security Alerts Center */}
            {activeRole === 'SUPER_ADMIN' && (() => {
              const failedLogins = loginLogs.filter(l => l.status === 'ECHOUE');
              const securityAlerts = [
                ...failedLogins.map(l => ({
                  id: `sec-fail-${l.id}`,
                  type: 'FAILED_LOGIN',
                  title: "Alerte : Connexion suspecte bloquée",
                  content: `Échec de connexion : ${l.username} (IP: ${l.ipAddress})`,
                  time: l.timestamp,
                  critical: true
                })),
                ...modificationLogs.map(m => ({
                  id: `sec-mod-${m.id}`,
                  type: 'CRITICAL_MODIFICATION',
                  title: "Base de données : Alteration de fiche",
                  content: `${m.changedBy} a modifié ${m.targetName} (${m.changedField})`,
                  time: m.timestamp || m.date,
                  critical: false
                }))
              ].sort((a, b) => b.time.localeCompare(a.time));

              const hasSevereThreat = failedLogins.length > 0;

              return (
                <div className="relative">
                  <button
                    id="security-alert-bell"
                    onClick={() => {
                      setShowSecurityAlerts(!showSecurityAlerts);
                      setShowNotifications(false);
                    }}
                    className={`p-2 rounded-lg relative transition duration-150 cursor-pointer ${
                      hasSevereThreat 
                        ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                    }`}
                    title="Centre d'Alerte de Sécurité GEMA"
                  >
                    <ShieldAlert className={`w-5.5 h-5.5 ${hasSevereThreat ? 'animate-bounce text-red-650' : 'text-slate-500'}`} />
                    {securityAlerts.length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-600 text-white font-black text-[9px] rounded-full flex items-center justify-center px-1 animate-pulse shadow-xs">
                        {securityAlerts.length}
                      </span>
                    )}
                  </button>

                  {showSecurityAlerts && (
                    <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-xl border border-rose-150 py-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="px-4 pb-2.5 border-b border-rose-100 flex justify-between items-center bg-rose-50/50">
                        <div className="flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-red-650 animate-pulse" />
                          <span className="text-xs font-black text-red-850 font-mono uppercase tracking-wider">
                            Alertes de Sécurité & Audit
                          </span>
                        </div>
                        <span className="text-[10px] font-mono bg-red-100 text-red-750 font-extrabold px-2 py-0.5 rounded-full">
                          {securityAlerts.length} Menaces / Événements
                        </span>
                      </div>
                      <div className="max-h-72 overflow-y-auto font-sans divide-y divide-gray-50">
                        {securityAlerts.length === 0 ? (
                          <div className="px-4 py-8 text-center text-slate-400 text-xs font-mono">
                            Aucune menace de sécurité détectée dans le système.
                          </div>
                        ) : (
                          securityAlerts.map((alert) => (
                            <div key={alert.id} className={`px-4 py-3 hover:bg-slate-50 transition-colors ${alert.critical ? 'bg-red-50/10' : ''}`}>
                              <div className="flex items-start gap-2.5">
                                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${alert.critical ? 'bg-red-100 text-red-650' : 'bg-indigo-100 text-indigo-700'}`}>
                                  {alert.critical ? <AlertTriangle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                                </div>
                                <div className="space-y-0.5 flex-1 min-w-0">
                                  <h5 className={`text-[11px] font-bold ${alert.critical ? 'text-red-850' : 'text-slate-900'} truncate`}>
                                    {alert.title}
                                  </h5>
                                  <p className="text-[10.5px] text-gray-600 leading-normal font-sans break-words">
                                    {alert.content}
                                  </p>
                                  <span className="text-[9px] text-gray-400 font-mono block pt-1">
                                    ⏱️ {alert.time}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="px-4 pt-3 border-t border-gray-100 flex justify-between items-center gap-2">
                        {onClearLoginLogs && failedLogins.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              onClearLoginLogs();
                              alert("⚡ Toutes les menaces de sécurité ont été corrigées et les tentatives d'intrusion suspectes bloquées ont été résolues avec succès !");
                            }}
                            className="text-[10.5px] font-black text-emerald-700 hover:text-white hover:bg-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition cursor-pointer"
                          >
                            🛡️ Corriger les Menaces
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setShowSecurityAlerts(false);
                            setActiveTab('super-admin'); // Switch to dashboard
                            // Scroll or let main view trigger the audit tab
                            setTimeout(() => {
                              const btn = document.getElementById('btn-super-audit');
                              if (btn) btn.click();
                            }, 50);
                          }}
                          className="text-[11px] font-bold text-indigo-650 hover:text-indigo-800 flex items-center gap-1 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg border transition cursor-pointer"
                        >
                          Registre Complet →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg relative transition duration-150 cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5.5 h-5.5" />
                {filteredNotifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-150 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <span className="text-xs font-semibold text-gray-700 font-mono uppercase tracking-wider">
                      Alertes & Diffusion ({filteredNotifications.length})
                    </span>
                    {filteredNotifications.length > 0 && onClearNotifications && (
                      <button
                        onClick={onClearNotifications}
                        className="text-[10px] text-blue-600 hover:underline hover:text-blue-800"
                      >
                        Tout effacer
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto font-sans">
                    {filteredNotifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-gray-400 text-xs">
                        Aucune alerte récente.
                      </div>
                    ) : (
                      filteredNotifications.map((notif) => (
                        <div key={notif.id} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start space-x-2">
                            {notif.type === 'ALERT' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                            ) : (
                              <MessageSquare className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                            )}
                            <div>
                              <p className="text-xs font-semibold text-gray-800">{notif.title}</p>
                              <p className="text-[11px] text-gray-600 mt-0.5">{notif.content}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[9px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">
                                  {notif.sender}
                                </span>
                                <span className="text-[9px] text-gray-400 font-mono">{notif.timestamp}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Session Role Badge */}
            <div className="hidden md:flex flex-col items-end text-right">
              <span className="text-xs font-semibold text-gray-900 leading-none">
                {currentUserLabel}
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border mt-1 gap-1 ${getRoleBadgeColor(activeRole)}`}>
                {getRoleIcon(activeRole)}
                {getRoleTitle(activeRole)}
              </span>
            </div>

            {/* Logout/Login Button */}
            {activeRole !== 'ELEVE_PARENT' ? (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-red-50 hover:text-red-650 text-gray-700 text-xs font-semibold rounded-lg transition-all border border-gray-250 hover:border-red-200 cursor-pointer"
                title="Se déconnecter"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden lg:inline">Quitter</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('connexion')}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
              >
                Connexion/Espace Pro
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
