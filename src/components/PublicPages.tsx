import React, { useState } from 'react';
import { School, Student, SystemNotification, Course, Grade } from '../types';
import { calculateStudentSuccess } from '../mockData';
import { Search, MapPin, Phone, Mail, Award, BookOpen, Clock, Users, Building, HelpCircle, Send, CheckCircle, Smartphone, Download, Sparkles } from 'lucide-react';
import UserGuideModal from './UserGuideModal';

interface PublicPagesProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  schools: School[];
  students: Student[];
  courses: Course[];
  grades: Grade[];
  resultsPublished: boolean;
  onSearchMatricule: (matricule: string) => void;
  onTriggerInstall?: () => void;
}

export default function PublicPages({
  activeTab,
  setActiveTab,
  schools,
  students,
  courses,
  grades,
  resultsPublished,
  onSearchMatricule,
  onTriggerInstall
}: PublicPagesProps) {
  // Guide state
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState('ALL');
  const [searchError, setSearchError] = useState('');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSchool, setContactSchool] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Quick stats
  const totalSchools = schools.length;
  const totalStudents = students.length;
  const femalePercentage = Math.round(
    (students.filter(s => s.sex === 'F').length / (students.length || 1)) * 100
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchError('Veuillez entrer un matricule ou un nom complet.');
      return;
    }

    const query = searchQuery.trim().toLowerCase();
    
    // Find student matching matricule or full name
    const match = students.find(s => 
      s.matricule.toLowerCase() === query ||
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(query) ||
      `${s.lastName} ${s.firstName}`.toLowerCase().includes(query)
    );

    if (match) {
      setSearchError('');
      onSearchMatricule(match.matricule);
    } else {
      setSearchError('Élève introuvable. Veuillez vérifier vos coordonnées de recherche (ex: GEMa-26-001).');
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactName && contactMessage) {
      setFormSubmitted(true);
      setTimeout(() => {
        setFormSubmitted(false);
        setContactName('');
        setContactEmail('');
        setContactSchool('');
        setContactMessage('');
      }, 5000);
    }
  };

  switch (activeTab) {
    case 'accueil':
      return (
        <div className="space-y-12 animate-in fade-in duration-300">
          {/* Hero Banner Grid */}
          <div className="relative rounded-3xl bg-radial from-blue-700 via-blue-800 to-indigo-900 text-white overflow-hidden shadow-xl p-8 sm:p-12 lg:p-16">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]"></div>
            <div className="relative max-w-3xl space-y-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/20 border border-white/10 backdrop-blur-md text-amber-300 uppercase tracking-wider font-mono">
                🇨🇩 Province du Maniema • Éducation Nationale
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Plateforme Officielle de Gestion des <span className="text-amber-300">Écoles du Maniema</span>
              </h1>
              <p className="text-blue-100 text-base sm:text-lg max-w-2xl leading-relaxed">
                Consultez instantanément les bulletins scolaires, palmarès des lycées et collèges du Maniema.
                Une administration transparente pour parents, enseignants, directeurs et inspecteurs provinciaux.
              </p>

              {/* Instant Search Bar */}
              <div className="bg-white p-2 rounded-2xl shadow-lg border border-white/10 max-w-xl text-gray-800">
                <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Ex: Matricule (GEMa-26-001) ou nom..."
                      className="w-full pl-11 pr-4 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none rounded-xl"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-6 py-3 rounded-xl transition duration-150 shrink-0 cursor-pointer"
                  >
                    Vérifier
                  </button>
                </form>
                {searchError && (
                  <p className="text-red-500 text-xs mt-1.5 px-2 font-medium">
                    ⚠️ {searchError}
                  </p>
                )}
              </div>

              {/* Action Buttons & Badges */}
              <div className="flex flex-wrap items-center gap-4 pt-3.5">
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl shadow-md transition transform hover:scale-[1.02] cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-slate-900" />
                  <span>Guide d'utilisation GEMa</span>
                </button>

                <div className="flex flex-wrap gap-4 text-xs font-medium text-blue-100 font-mono">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Calculs automatisés sans erreur
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Impression de Bulletins PDF
                  </span>
                </div>
              </div>

              {/* User Guide Modal */}
              <UserGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
            </div>
          </div>

          {/* Maniema Educational Stats Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Building className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black font-sans text-gray-900">{totalSchools}</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">Établissements Certifiés</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black font-sans text-gray-900">{totalStudents}</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">Élèves Enregistrés</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black font-sans text-gray-900">{femalePercentage}%</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">Taux de Scolarisation Féminine</p>
              </div>
            </div>
          </div>

          {/* APK / PWA Installer Promo Banner */}
          {onTriggerInstall && (
            <div className="bg-gradient-to-r from-blue-900 via-blue-950 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 border border-blue-800/40 relative overflow-hidden">
              <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
              <div className="space-y-2 flex-1 relative z-10">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-400 text-blue-950 uppercase tracking-widest font-mono">
                  📲 TÉLÉCHARGER L'APPLICATION (APK / PWA)
                </span>
                <h2 className="text-lg sm:text-xl font-black tracking-tight">Voulez-vous installer GEMa sur votre téléphone portable ?</h2>
                <p className="text-xs text-blue-150 leading-relaxed max-w-2xl">
                  Installez notre application sécurisée directement sur votre smartphone Android (ou iOS). Elle fonctionne sans encombre à Kindu et partout au Maniema, même avec une faible couverture réseau ou en mode hors-ligne.
                </p>
              </div>
              <button
                type="button"
                onClick={onTriggerInstall}
                className="w-full md:w-auto px-6 py-3.5 bg-amber-400 hover:bg-amber-500 text-blue-950 text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer shadow-md hover:shadow-amber-400/10 flex items-center justify-center gap-2 shrink-0 select-none transform hover:scale-[1.02] relative z-10"
              >
                <Smartphone className="w-4 h-4 text-blue-950" />
                Installer l'application mobile (APK)
              </button>
            </div>
          )}

          {/* Quick info grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-gray-150 shadow-xs space-y-4">
              <div className="inline-flex py-1 px-3 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg">
                Fonctionnement
              </div>
              <h2 className="text-xl font-bold text-gray-950">Accompagnement de l'administration scolaire</h2>
              <p className="text-sm text-gray-650 leading-relaxed">
                Le Maniema franchit un cap numérique majeur. Avec GEMa, chaque école possède un espace sécurisé où le directeur
                ordonne la publication des notes, rédigées par des enseignants certifiés. Les erreurs de transcription sur papier
                sont désormais éradiquées grâce à des coefficients d'évaluation calculés par algorithme.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex gap-2.5 items-start">
                  <div className="w-5 h-5 rounded bg-emerald-50 text-emerald-650 flex items-center justify-center mt-0.5">✓</div>
                  <div className="text-xs">
                    <p className="font-semibold text-gray-900">Coefficients fiables</p>
                    <p className="text-gray-500">Mise à jour en temps réel.</p>
                  </div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="w-5 h-5 rounded bg-emerald-50 text-emerald-650 flex items-center justify-center mt-0.5">✓</div>
                  <div className="text-xs">
                    <p className="font-semibold text-gray-900">Génération du bulletin</p>
                    <p className="text-gray-500">Impression instantanée au format officiel.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest font-mono">Dernière circulaire</span>
                <h3 className="text-lg font-bold text-gray-900 mt-2">Circulaire relative à la digitalisation des évaluations provinciales</h3>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  L'inspection provinciale du Maniema ordonne à toutes les écoles raccordées au réseau d'encoder leurs points annuels avant le 15 juillet.
                  Les parents d'élèves peuvent exiger le code matricule unique (ex: GEMa-26-001) auprès des bureaux scolaires de Kindu, Pangi, Kasongo, Kabamare, Punia, Kibombo, Lubutu et Kailo.
                </p>
              </div>
              <div className="border-t border-gray-200 pt-4 mt-6 flex justify-between items-center text-xs text-gray-500">
                <span>Bureau provincial de Kindu</span>
                <span className="font-mono">Émis le 11 Juin 2026</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'apropos':
      return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-300">
          <div className="text-center space-y-4">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              À propos de la plateforme <span className="text-blue-600">GEMa</span>
            </h1>
            <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto">
              Projet d'épanouissement technologique pour la modernisation de la gestion et du suivi académique au Maniema.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-gray-150 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b pb-2">Vision et Objectifs Globaux</h2>
            <p className="text-sm text-gray-605 leading-relaxed">
              La gestion manuelle classique des résultats scolaires sur fiches papier pose de lourds défis en République Démocratique du Congo : risques de pertes de documents, erreurs humaines de calcul dans les coefficients et les pourcentages des moyennes annuelles, et difficultés géographiques majeures pour la consultation par les parents habitant en milieux reculés.
            </p>
            <p className="text-sm text-gray-605 leading-relaxed">
              <strong>GEMa (Gestion des Écoles du Maniema)</strong> résout ces écueils par une plateforme fullstack centralisée. Les enseignants entrent directement les points sur tablette ou téléphone, éliminant les intermédiaires. Le calcul du pourcentage et le classement automatique sont générés de manière transparente.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  Précision Arithmétique
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  L'encodage des notes est régi par des barèmes et des coefficients stricts de l'Éducation Nationale. Les moyennes et classements s'établissent instantanément.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-600" />
                  Gain de Temps Majeur
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Plus de files d'attente fastidieuses au secrétariat de l'école. Les bulletins scolaires de l'année en cours peuvent être consultés par simple SMS, téléphone ou navigateur.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Details Grid */}
          <div className="border border-gray-150 rounded-2xl bg-gray-50 p-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="w-5 h-5 text-red-500" />
              <span>Bâtiment du Ministère de l'Éducation, Boulevard Lumumba, Kindu</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700 font-mono">
              <Phone className="w-5 h-5 text-blue-600" />
              <span>+243 816 088 106</span>
            </div>
          </div>
        </div>
      );

    case 'ecoles':
      return (
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-black text-gray-900">Établissements Enregistrés au Maniema</h1>
              <p className="text-xs text-gray-500">Mise à jour en temps réel des statistiques administratives scolaires.</p>
            </div>
            
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500 font-medium">Filtrer par commune/territoire :</span>
              <select 
                value={selectedSchoolFilter}
                onChange={(e) => setSelectedSchoolFilter(e.target.value)}
                className="bg-white border border-gray-250 p-2 rounded-lg font-semibold text-gray-850 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                <option value="ALL">Maniema (Toutes Communes)</option>
                <option value="Kasuku">Kasuku</option>
                <option value="Mikelenge">Mikelenge</option>
                <option value="Alunguli">Alunguli</option>
                <option value="Pangi">Pangi</option>
                <option value="Kasongo">Kasongo</option>
                <option value="Kibombo">Kibombo</option>
                <option value="Kailo">Kailo</option>
                <option value="Kabambare">Kabambare</option>
                <option value="Puniana">Puniana</option>
                <option value="Lubutu">Lubutu</option>
              </select>
            </div>
          </div>

          {/* Schools directory grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(() => {
              const filteredSchools = schools.filter(school => {
                if (selectedSchoolFilter === 'ALL') return true;
                const filterVal = selectedSchoolFilter.toLowerCase();
                // Match address or name, handle Puniana matching 'punia' or 'puniana'
                if (filterVal === 'puniana') {
                  return school.address.toLowerCase().includes('punia') || school.name.toLowerCase().includes('punia');
                }
                return school.address.toLowerCase().includes(filterVal) || school.name.toLowerCase().includes(filterVal);
              });

              if (filteredSchools.length === 0) {
                return (
                  <div className="col-span-full bg-slate-50 border border-slate-150 p-12 rounded-2xl text-center space-y-2">
                    <p className="text-sm font-bold text-slate-700">Aucun établissement répertorié</p>
                    <p className="text-xs text-slate-500">Aucune école enregistrée ne correspond à la zone sélectionnée : {selectedSchoolFilter}.</p>
                  </div>
                );
              }

              return filteredSchools.map((school) => {
                const schoolStudents = students.filter(s => s.schoolId === school.id);
                return (
                  <div
                    key={school.id}
                    className={`bg-white rounded-2xl border border-gray-150 shadow-xs hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between ${
                      school.isBlocked ? 'border-red-200 bg-red-50/10' : ''
                    }`}
                  >
                    <div className="p-6 space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <img
                            src={school.logoUrl || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=80'}
                            alt={school.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-xl object-cover border border-gray-100 bg-gray-50"
                          />
                          <div>
                            <h3 className="text-sm font-bold text-gray-900 leading-snug">{school.name}</h3>
                            <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded leading-none">
                              {school.abbreviation}
                            </span>
                          </div>
                        </div>

                        {school.isBlocked ? (
                          <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                            Bloqué
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                            Actif
                          </span>
                        )}
                      </div>

                      {/* Meta */}
                      <div className="space-y-1.5 pt-2 text-xs text-gray-600">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                          <span>{school.address}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                          <span>{school.phone}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                          <span>{school.email}</span>
                        </p>
                      </div>

                      {/* Options list */}
                      <div className="pt-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 font-mono">Options d'étude :</p>
                        <div className="flex flex-wrap gap-1">
                          {school.options.map((opt, i) => (
                            <span key={i} className="bg-gray-100 text-gray-700 text-[10px] px-2 py-0.5 rounded-md font-medium">
                              {opt}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Summary Footer */}
                    <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span><strong>{schoolStudents.length}</strong> Élèves</span>
                      </div>
                      <div>
                        <span>Directeur: <strong>{school.directorName}</strong></span>
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      );

    case 'assistance':
      return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-300">
          <div className="text-center space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Centre d'Assistance & Technique</h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Une question ? Un dysfonctionnement ? Soumettez votre requête technique aux ingénieurs provinciaux.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider font-mono">FAQ Rapide</h3>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <h4 className="font-bold text-gray-800 flex items-start gap-1">
                      <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      Où trouver mon matricule scolaire ?
                    </h4>
                    <p className="text-gray-500 mt-1 leading-relaxed">
                      Votre matricule sous la forme <strong>GEMa-26-XXX</strong> est inscrit sur votre carte d'étudiant ou disponible auprès du directeur de votre école.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-800 flex items-start gap-1">
                      <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      Pourquoi mes points ne s'affichent pas ?
                    </h4>
                    <p className="text-gray-500 mt-1 leading-relaxed">
                      L'accès dépend de l'autorisation de publication ordonnée par l'administrateur provincial ou le directeur d'école de votre établissement.
                    </p>
                  </div>
                </div>
              </div>

              {/* Version Mobile / APK Card */}
              {onTriggerInstall && (
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50/50 p-6 rounded-2xl border border-indigo-100 shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-indigo-650 animate-pulse" />
                    <h3 className="font-bold text-sm text-indigo-950 uppercase tracking-wider font-mono">Version Mobile (APK)</h3>
                  </div>
                  <p className="text-xs text-indigo-900 leading-relaxed">
                    Convertissez et installez instantanément GEMa Maniema sur votre smartphone ou tablette. Profitez de notifications push scolaires, d'un raccourci d'application élégant et d'une utilisation fluide hors-ligne.
                  </p>
                  <button
                    type="button"
                    onClick={onTriggerInstall}
                    className="w-full py-2.5 px-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-sm hover:shadow-indigo-500/10"
                  >
                    <Download className="w-4 h-4" />
                    Démarrer l'installation APK
                  </button>
                </div>
              )}
            </div>

            {/* Assistance Form */}
            <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl border border-gray-150 shadow-xs space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-lg font-bold text-gray-900">Dépôt d'un ticket de support</h2>
                <p className="text-xs text-gray-500">Réponse sous 24h par email ou SMS.</p>
              </div>

              {formSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-250 p-6 rounded-xl text-center space-y-3">
                  <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-emerald-950">Ticket enregistré avec succès.</h3>
                  <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                    Votre ticket d'assistance numéro <span className="font-mono font-bold">#GEMa-ST-{(Math.random() * 8999 + 1000).toFixed(0)}</span> a été soumis à l'Inspection de Kindu.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Votre nom complet :</label>
                      <input
                        type="text"
                        required
                        className="w-full bg-gray-50 border border-gray-200 text-xs p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Ex: Patient Kibungi"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Votre adresse email (pour suivi) :</label>
                      <input
                        type="email"
                        required
                        className="w-full bg-gray-50 border border-gray-200 text-xs p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Ex: patient.kib@gmail.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Établissement concerné :</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 text-xs p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={contactSchool}
                      onChange={(e) => setContactSchool(e.target.value)}
                    >
                      <option value="">Sélectionnez l'école...</option>
                      {schools.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.abbreviation})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Message / Objet de la réclamation :</label>
                    <textarea
                      required
                      rows={4}
                      className="w-full bg-gray-50 border border-gray-200 text-xs p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Indiquez clairement le problème technique rencontrés avec les notes, ou l'absence du matricule élève..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition duration-150"
                  >
                    <Send className="w-4 h-4" />
                    Soumettre la demande
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}
