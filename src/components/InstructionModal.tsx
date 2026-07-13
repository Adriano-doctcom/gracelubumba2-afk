import React from 'react';
import { X, FileText, CheckCircle, ShieldAlert, Key, ClipboardList } from 'lucide-react';

interface InstructionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InstructionModal({ isOpen, onClose }: InstructionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-50 no-print animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-slate-50 rounded-t-3xl sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase">Guide d'Inscription & Admission Scolaire</h3>
              <p className="text-[10px] text-gray-500 font-medium">Directives officielles du Guichet Unique GEMA Maniema</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded-xl transition text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-xs text-gray-750 leading-relaxed font-sans">
          
          {/* Section 1: Intro */}
          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 space-y-2">
            <h4 className="font-extrabold text-blue-900 text-xs flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-blue-600" />
              Politique provinciale unifiée d'enregistrement
            </h4>
            <p className="text-[11px] text-blue-850 font-medium">
              Conformément aux directives de l'EPST Maniema, l'administration scolaire numérique GEMA impose un protocole structuré pour toute adhésion ou réinscription annuelle d'un élève. Ce processus garantit l'alignement pédagogique et la traçabilité des droits d'auteur scolaires.
            </p>
          </div>

          {/* Section 2: Flow steps - 1, 2, 3 */}
          <div className="space-y-3">
            <h4 className="font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest">Le Parcours de Validation de Dossier</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold font-mono text-[10px]">1</span>
                  <span className="font-extrabold text-slate-900">Soumission</span>
                </div>
                <p className="text-[10.5px] text-gray-500 font-medium">
                  Le parent formule la demande sur le portail et télécharge le bulletin de l'année précédente et la preuve de paiement.
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-amber-500 text-white rounded-full flex items-center justify-center font-bold font-mono text-[10px]">2</span>
                  <span className="font-extrabold text-slate-900">Vérification</span>
                </div>
                <p className="text-[10.5px] text-gray-500 font-medium">
                  Le Secrétaire vérifie la conformité des justificatifs de paiement et des bulletins, puis pré-valide le dossier reçu.
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold font-mono text-[10px]">3</span>
                  <span className="font-extrabold text-slate-900">Accréditation</span>
                </div>
                <p className="text-[10.5px] text-gray-500 font-medium">
                  Le Directeur ou Préfet d'école signe la validation finale qui générant instantanément le matricule unique national et l'accès élève.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Required documents list */}
          <div className="space-y-2.5">
            <h4 className="font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest">Documents Exigés (Pièces Obligatoires)</h4>
            <div className="border border-slate-150 rounded-2xl overflow-hidden divide-y divide-gray-100 bg-white">
              <div className="p-3 flex items-start gap-2.5 hover:bg-slate-50/50">
                <FileText className="w-4 h-4 text-blue-550 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">Bulletins Scolaires de Provenance</span>
                  <span className="text-[10.5px] text-gray-500 font-medium font-sans">Dossier académique certifiant la moyenne annuelle ou le pourcentage d'admission réglementaire.</span>
                </div>
              </div>
              <div className="p-3 flex items-start gap-2.5 hover:bg-slate-50/50">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">Preuve d'Acquittement des Droits (Minerval de base)</span>
                  <span className="text-[10.5px] text-gray-500 font-medium font-sans">Bordereau bancaire ou preuve de versement du minerval obligatoire ou acompte décrété par la Province.</span>
                </div>
              </div>
              <div className="p-3 flex items-start gap-2.5 hover:bg-slate-50/50">
                <Key className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">Acte de Naissance / Fiche d'identité certifiée</span>
                  <span className="text-[10.5px] text-gray-500 font-medium font-sans">Extrait d'état civil original ou attestation tenant lieu pour l'alignement sur le Registre provincial unique.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Academic rules summary */}
          <div className="bg-amber-50/60 border border-amber-200 text-amber-900 p-4 rounded-2xl mt-4 space-y-1">
            <span className="text-[10px] font-mono font-extrabold uppercase block tracking-wider">⚠️ Recommandations administratives importantes :</span>
            <ul className="list-disc pl-4 space-y-1 text-[10.5px] font-semibold text-amber-850">
              <li>Toute admission prononcée sans pièce académique valide expose l'école à des sanctions de l'Inspection Provinciale.</li>
              <li>Le matricule unique national (ex : GEMA-ELEVE-XXX) attribué à l'admis est confidentiel et ne doit être partagé qu'au tuteur direct.</li>
              <li>Le règlement du solde des frais scolaires s'effectue strictement à la comptabilité de l'institution pour garantir l'assiduité continue de l'élève.</li>
            </ul>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-slate-50 rounded-b-3xl flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl cursor-pointer transition shadow-xs"
          >
            Fermer le guide
          </button>
        </div>
      </div>
    </div>
  );
}
