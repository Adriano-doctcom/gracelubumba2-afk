import React, { useState } from 'react';
import { 
  X, BookOpen, Users, GraduationCap, FileText, DollarSign, Shield, 
  Search, Printer, CheckCircle, HelpCircle, ArrowRight, Eye, ListFilter, 
  Lock, Calendar, FileSpreadsheet, Sparkles
} from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type GuideProfile = 'general' | 'student' | 'director' | 'teacher' | 'finance' | 'admin';

export default function UserGuideModal({ isOpen, onClose }: UserGuideModalProps) {
  const [activeProfile, setActiveProfile] = useState<GuideProfile>('general');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-50 no-print animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-150 bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm">
              GEMa
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Guide d'Utilisation Officiel</h3>
              <p className="text-[10px] text-gray-500 font-bold">Manuel interactif d'administration et d'utilisation de la plateforme</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              title="Imprimer le guide complet"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimer / PDF</span>
            </button>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-gray-200 rounded-xl transition text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Profiles Navigation Tabs */}
        <div className="bg-slate-100/50 p-2 border-b border-gray-150 overflow-x-auto flex gap-1.5 shrink-0 scrollbar-thin">
          <button
            type="button"
            onClick={() => setActiveProfile('general')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeProfile === 'general'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Introduction Générale
          </button>
          
          <button
            type="button"
            onClick={() => setActiveProfile('student')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeProfile === 'student'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-purple-550" />
            Élèves & Parents
          </button>

          <button
            type="button"
            onClick={() => setActiveProfile('teacher')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeProfile === 'teacher'
                ? 'bg-teal-650 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 text-teal-600" />
            Enseignants
          </button>

          <button
            type="button"
            onClick={() => setActiveProfile('director')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeProfile === 'director'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
            Directeurs & Préfets
          </button>

          <button
            type="button"
            onClick={() => setActiveProfile('finance')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeProfile === 'finance'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            Gestion Financière
          </button>

          <button
            type="button"
            onClick={() => setActiveProfile('admin')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeProfile === 'admin'
                ? 'bg-red-650 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-red-650" />
            Inspecteurs & Admins
          </button>
        </div>

        {/* Modal Content Area (Scrollable) */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-slate-800 text-xs print:text-[10pt] leading-relaxed font-sans">
          
          {/* PROFILE: GENERAL INTRODUCTION */}
          {activeProfile === 'general' && (
            <div className="space-y-5">
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl">
                <h4 className="text-sm font-black text-blue-900 mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Qu'est-ce que GEMa ?
                </h4>
                <p className="text-[11.5px] text-blue-850 font-medium leading-relaxed">
                  GEMa (Gestion des Écoles du Maniema) est la plateforme informatique de référence pour la numérisation scolaire de la province du Maniema. Elle centralise les inscriptions administratives, le suivi financier (minervals, salaires), l'évaluation pédagogique (bulletins, relevés), et l'archivage sécurisé des données au bénéfice de l'écosystème éducatif.
                </p>
              </div>

              <div className="space-y-3">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Architecture générale du système</h5>
                <p className="text-[11px] text-gray-500">
                  La plateforme s'organise autour d'un <strong>guichet unique d'accès</strong>. Selon votre profil d'utilisateur, le système adapte l'interface, les droits d'écriture et de consultation pour assurer la confidentialité et la rigueur de gestion.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px]">1</span>
                      <span className="font-black text-slate-900">Accès Public Direct</span>
                    </div>
                    <p className="text-[10.5px] text-gray-500 font-medium">
                      Sans connexion, les parents peuvent rechercher le dossier d'un élève avec son matricule, soumettre un dossier d'inscription en ligne ou formuler une demande d'assistance technique.
                    </p>
                  </div>

                  <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px]">2</span>
                      <span className="font-black text-slate-900">Connexion Sécurisée</span>
                    </div>
                    <p className="text-[10.5px] text-gray-500 font-medium">
                      Chaque acteur (Élève, Enseignant, Comptable, Secrétaire, Préfet, Inspecteur, Super-Admin) possède des codes d'accès uniques (Matricule / Identifiant et Mot de passe) pour déverrouiller son tableau de bord dédié.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Menu de Navigation Principal</h5>
                <p className="text-[11px] text-gray-500">
                  Pour naviguer d'un espace à un autre :
                </p>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 font-bold font-mono text-[10px] bg-slate-100 border rounded-md text-slate-800 shrink-0 mt-0.5">Onglet Accueil</span>
                    <p className="text-[10.5px] text-gray-600">Donne un aperçu des statistiques provinciales et permet d'effectuer une recherche rapide par matricule.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 font-bold font-mono text-[10px] bg-slate-100 border rounded-md text-slate-800 shrink-0 mt-0.5">Onglet Écoles</span>
                    <p className="text-[10.5px] text-gray-600">Répertorie tous les établissements scolaires homologués de la province avec des indicateurs de conformité.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 font-bold font-mono text-[10px] bg-slate-100 border rounded-md text-slate-800 shrink-0 mt-0.5">Onglet Résultats</span>
                    <p className="text-[10.5px] text-gray-600">Portail des élèves pour visualiser l'historique financier de leur scolarité et leurs bulletins de notes.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 font-bold font-mono text-[10px] bg-slate-100 border rounded-md text-slate-800 shrink-0 mt-0.5">Onglet Inscription</span>
                    <p className="text-[10.5px] text-gray-600">Guichet unique d'inscription ou réinscription en ligne à destination de n'importe quel établissement du Maniema.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE: STUDENTS AND PARENTS */}
          {activeProfile === 'student' && (
            <div className="space-y-5">
              <div className="bg-purple-50 border border-purple-100 p-4 rounded-2xl">
                <h4 className="text-sm font-black text-purple-900 mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-700" />
                  Espace Élève & Parent
                </h4>
                <p className="text-[11.5px] text-purple-850 font-medium leading-relaxed">
                  Cet espace permet au tuteur légal ou à l'élève d'accéder aux informations académiques confidentielles, de payer ou de suivre les acomptes des frais scolaires, et de télécharger les bulletins de notes validés.
                </p>
              </div>

              <div className="space-y-4">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Fonctionnalités Clés de l'Espace</h5>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-purple-100 text-purple-700 rounded-lg flex items-center justify-center font-bold shrink-0 text-[10px] mt-0.5">A</div>
                    <div>
                      <h6 className="font-bold text-slate-900">Consultation des Bulletins</h6>
                      <p className="text-gray-500 text-[10.5px]">
                        L'accès aux notes s'effectue dans l'onglet <strong>Résultats</strong> ou via le tableau de bord élève. Si la direction provinciale ou l'établissement a publié les points, le bouton de génération du bulletin numérique officiel est actif.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-purple-100 text-purple-700 rounded-lg flex items-center justify-center font-bold shrink-0 text-[10px] mt-0.5">B</div>
                    <div>
                      <h6 className="font-bold text-slate-900">Suivi Financier & Reçus</h6>
                      <p className="text-gray-500 text-[10.5px]">
                        Vous pouvez visualiser en temps réel l'ensemble de vos transactions comptables validées (Minervals, Frais techniques, Rapatriements). Chaque versement donne lieu à un reçu imprimable muni d'une signature sécurisée.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-purple-100 text-purple-700 rounded-lg flex items-center justify-center font-bold shrink-0 text-[10px] mt-0.5">C</div>
                    <div>
                      <h6 className="font-bold text-slate-900">Dépôt de Recettes en Ligne</h6>
                      <p className="text-gray-500 text-[10.5px]">
                        Les parents peuvent s'acquitter des frais à distance en insérant une preuve de virement (reçu bancaire ou mobile money). La demande est transmise au bureau comptable pour validation immédiate.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-[10.5px]">
                <strong className="block font-extrabold text-amber-950 mb-1">⚠️ Message d'erreur : Compte suspendu / bloqué ?</strong>
                Si l'accès à votre profil affiche une icône de cadenas rouge ou un avertissement de suspension, cela signifie que le Directeur de l'établissement a bloqué le compte (pour cause de non-acquittement de frais obligatoires ou d'enquête de discipline). Veuillez contacter le secrétariat de l'école.
              </div>
            </div>
          )}

          {/* PROFILE: TEACHERS */}
          {activeProfile === 'teacher' && (
            <div className="space-y-5">
              <div className="bg-teal-50 border border-teal-150 p-4 rounded-2xl">
                <h4 className="text-sm font-black text-teal-900 mb-2 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-teal-750" />
                  Espace Enseignant
                </h4>
                <p className="text-[11.5px] text-teal-850 font-medium leading-relaxed">
                  L'enseignant dispose d'outils collaboratifs pour évaluer l'assimilation des cours par les élèves, remplir le cahier de texte officiel de l'école et éditer les fiches de cotes.
                </p>
              </div>

              <div className="space-y-4">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Procédure d'encodage des fiches de cotes</h5>
                
                <div className="relative border-l-2 border-teal-100 pl-4 ml-2.5 space-y-4 text-[10.5px]">
                  <div>
                    <span className="absolute -left-[11px] w-5 h-5 rounded-full bg-teal-500 text-white font-mono flex items-center justify-center text-[10px] font-black">1</span>
                    <strong className="text-slate-900 block font-bold">Sélection du cours</strong>
                    <span className="text-gray-500">Choisissez la classe d'affectation et la matière d'enseignement dans la liste déroulante pour charger la grille d'encodage.</span>
                  </div>
                  
                  <div>
                    <span className="absolute -left-[11px] w-5 h-5 rounded-full bg-teal-500 text-white font-mono flex items-center justify-center text-[10px] font-black">2</span>
                    <strong className="text-slate-900 block font-bold">Saisie des points trimestriels</strong>
                    <span className="text-gray-500">Renseignez les notes de classe (Interrogations, travaux pratiques) et d'examen pour chaque élève. Le système recalcule automatiquement les pourcentages par période.</span>
                  </div>

                  <div>
                    <span className="absolute -left-[11px] w-5 h-5 rounded-full bg-teal-500 text-white font-mono flex items-center justify-center text-[10px] font-black">3</span>
                    <strong className="text-slate-900 block font-bold">Sauvegarde et Soumission</strong>
                    <span className="text-gray-500">Cliquez sur "Sauvegarder la grille de cotes" pour verrouiller les données qui seront transmises au Préfet des Études et au Directeur.</span>
                  </div>
                </div>
              </div>

              <div className="border border-slate-150 p-3.5 rounded-xl bg-slate-50 space-y-1.5">
                <h6 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-teal-650" />
                  Cahier de texte officiel
                </h6>
                <p className="text-[10.5px] text-gray-500 font-medium">
                  Renseignez quotidiennement les leçons dispensées : titre, sous-titre de la matière, devoirs à domicile imposés et volume horaire. L'inspecteur provincial ou le Directeur des Études audite ces rapports pour valider la progression du programme national d'enseignement.
                </p>
              </div>
            </div>
          )}

          {/* PROFILE: DIRECTORS AND PRINCIPALS */}
          {activeProfile === 'director' && (
            <div className="space-y-5">
              <div className="bg-blue-50 border border-blue-150 p-4 rounded-2xl">
                <h4 className="text-sm font-black text-blue-900 mb-2 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-blue-700" />
                  Espace Directeur d'Établissement
                </h4>
                <p className="text-[11.5px] text-blue-850 font-medium leading-relaxed">
                  Le Directeur ou Préfet possède les pleins pouvoirs d'administration au sein de son école : admission des dossiers, blocage/déblocage d'élèves, gestion des ressources humaines et des cours, archivage et reporting.
                </p>
              </div>

              <div className="space-y-4">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Actions de contrôle sur les fiches des élèves</h5>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 space-y-1">
                    <h6 className="font-bold text-red-650 flex items-center gap-1">
                      <X className="w-4 h-4" />
                      Supprimer un élève
                    </h6>
                    <p className="text-[10px] text-gray-500">
                      Retire définitivement l'élève de la base de l'établissement (utilisable uniquement en cas d'erreur de saisie ou d'abandon officiel).
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 space-y-1">
                    <h6 className="font-bold text-amber-600 flex items-center gap-1">
                      <Lock className="w-4 h-4" />
                      Bloquer un élève
                    </h6>
                    <p className="text-[10px] text-gray-500">
                      Désactive l'accès élève/parent et suspend la consultation des bulletins scolaires tout en conservant son dossier scolaire interne intact.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 space-y-1">
                    <h6 className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Débloquer un élève
                    </h6>
                    <p className="text-[10px] text-gray-500">
                      Rétablit instantanément tous les accès et permet au parent de consulter de nouveau le dossier académique et financier.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Directives pour l'approbation des inscriptions en ligne</h5>
                <p className="text-[11px] text-gray-500">
                  Lorsqu'un parent soumet un dossier d'inscription en ligne :
                </p>
                <div className="space-y-2.5 pl-2 text-[10.5px] text-gray-600">
                  <p>1. Le secrétariat valide la liasse documentaire (Bouton d'approbation secrétariat).</p>
                  <p>2. Dans l'onglet <strong>Inscriptions En Ligne</strong> de l'espace Directeur, visualisez le dossier.</p>
                  <p>3. Cliquez sur <strong>Valider & Admettre</strong> : le système lui génère automatiquement un Matricule Unique National réglementaire et notifie la famille.</p>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE: FINANCIAL MANAGEMENT */}
          {activeProfile === 'finance' && (
            <div className="space-y-5">
              <div className="bg-emerald-50 border border-emerald-150 p-4 rounded-2xl">
                <h4 className="text-sm font-black text-emerald-900 mb-2 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-700" />
                  Espace Gestion Financière & Comptabilité
                </h4>
                <p className="text-[11.5px] text-emerald-850 font-medium leading-relaxed">
                  Le comptable d'école gère la collecte des recettes scolaires, ordonnance le versement des salaires du corps enseignant et contrôle l'état du grand livre de caisse.
                </p>
              </div>

              <div className="space-y-4">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Protocole de gestion comptable rigoureuse</h5>
                
                <div className="space-y-3">
                  <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1.5">
                    <strong className="text-slate-900 block font-extrabold">1. Configuration du Catalogue des Frais</strong>
                    <p className="text-gray-500 text-[10.5px]">
                      Avant de collecter la moindre recette, définissez le minerval requis par classe ou catégorie (Acomptes, Frais d'État). Tout paiement sans configuration préalable est rejeté.
                    </p>
                  </div>

                  <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1.5">
                    <strong className="text-slate-900 block font-extrabold">2. Recouvrements et Justificatifs</strong>
                    <p className="text-gray-500 text-[10.5px]">
                      Chaque opération de caisse doit mentionner l'élève concerné, le montant reçu en USD ou CDF, et génère un reçu numérique avec clé cryptographique unique d'authenticité.
                    </p>
                  </div>

                  <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1.5">
                    <strong className="text-slate-900 block font-extrabold">3. Gestion de la Corbeille Financière</strong>
                    <p className="text-gray-500 text-[10.5px]">
                      Pour éviter toute falsification d'écritures, une transaction annulée est déplacée dans la <strong>Corbeille Financière</strong>. Seul l'audit provincial ou le comptable agréé peut procéder à sa restauration ou à sa suppression définitive si ordonné.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE: INSPECTORS AND ADMINS */}
          {activeProfile === 'admin' && (
            <div className="space-y-5">
              <div className="bg-red-50 border border-red-150 p-4 rounded-2xl">
                <h4 className="text-sm font-black text-red-900 mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-red-650" />
                  Espace Inspecteurs & Administration Provinciale
                </h4>
                <p className="text-[11.5px] text-red-850 font-medium leading-relaxed">
                  L'Inspecteur Provincial dispose de la visibilité globale sur l'ensemble des écoles du Maniema pour piloter le baromètre de réussite scolaire et auditer les rapports d'écoles.
                </p>
              </div>

              <div className="space-y-4">
                <h5 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1.5">Indicateurs de Pilotage Provincial</h5>
                
                <div className="space-y-3">
                  <p className="text-[11px] text-gray-500">
                    L'Espace Inspecteur intègre une suite d'indicateurs dynamiques d'évaluation :
                  </p>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block">Palmarès des Écoles</span>
                      <span className="text-[10.5px] text-gray-500">Classement automatique par réussite académique cumulée et taux de participation par district d'évaluation.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block">Audits de Caisse Provinciaux</span>
                      <span className="text-[10.5px] text-gray-500">Vérification de l'adéquation des minervals collectés pour prévenir les détournements de fonds publics dévolus à l'éducation.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block">Taux de scolarisation féminine</span>
                      <span className="text-[10.5px] text-gray-500">Suivi rigoureux du ratio filles/garçons par établissement pour assurer l'égalité des chances dans l'enseignement.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-150 bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0">
          <p className="text-[10px] text-gray-500 font-mono tracking-tight text-center sm:text-left">
            Plateforme GEMa © {new Date().getFullYear()} - Document certifié EPST Maniema. RDC.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition text-center"
          >
            Fermer le guide
          </button>
        </div>

      </div>
    </div>
  );
}
