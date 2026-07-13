import React, { useState } from 'react';
import { School, Student, Course, Grade } from '../types';
import { calculateStudentSuccess, calculateStudentRank } from '../mockData';
import { 
  Search, Award, Download, Building, Users, Calendar, HelpCircle, 
  CheckCircle, AlertTriangle, Printer, Star, Heart, ArrowRight, Sparkles 
} from 'lucide-react';

interface PortalStudentProps {
  initialSearchMatricule?: string;
  schools: School[];
  students: Student[];
  courses: Course[];
  grades: Grade[];
  resultsPublished: boolean;
}

export default function PortalStudent({
  initialSearchMatricule = '',
  schools,
  students,
  courses,
  grades,
  resultsPublished
}: PortalStudentProps) {
  const [matriculeQuery, setMatriculeQuery] = useState(initialSearchMatricule);
  const [matchingCandidates, setMatchingCandidates] = useState<Student[]>([]);
  const [searchedStudent, setSearchedStudent] = useState<Student | null>(
    initialSearchMatricule 
      ? (students.find(s => s.matricule.toLowerCase() === initialSearchMatricule.toLowerCase()) || null)
      : null
  );
  const [searchError, setSearchError] = useState('');

  // Keep state in sync if initialSearchMatricule updates
  const [prevInitial, setPrevInitial] = useState(initialSearchMatricule);
  if (initialSearchMatricule !== prevInitial) {
    setPrevInitial(initialSearchMatricule);
    setMatriculeQuery(initialSearchMatricule);
    const stud = students.find(s => s.matricule.toLowerCase() === initialSearchMatricule.toLowerCase()) || null;
    setSearchedStudent(stud);
    setMatchingCandidates([]);
    setSearchError('');
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = matriculeQuery.trim().toLowerCase();
    if (!query) {
      setSearchError('Veuillez entrer un matricule, un nom complet ou un prénom.');
      setSearchedStudent(null);
      setMatchingCandidates([]);
      return;
    }

    // 1. Try exact matricule match first
    const exactMatricule = students.find(s => s.matricule.toLowerCase() === query);
    if (exactMatricule) {
      setSearchedStudent(exactMatricule);
      setMatchingCandidates([]);
      setSearchError('');
      return;
    }

    // 2. Otherwise search by spelling/multi-keyword on student full name or other fields
    const queryWords = query.split(/\s+/).filter(w => w.length > 0);
    const matches = students.filter(s => {
      const matriculeLower = s.matricule.toLowerCase();
      const firstNameLower = s.firstName.toLowerCase();
      const lastNameLower = s.lastName.toLowerCase();
      const postNameLower = s.postName.toLowerCase();
      const fullNameCombined = `${s.firstName} ${s.lastName} ${s.postName}`.toLowerCase();
      const reversedNameCombined = `${s.lastName} ${s.postName} ${s.firstName}`.toLowerCase();
      
      // Every searched word must be present in at least one attribute of the student
      return queryWords.every(word => 
        matriculeLower.includes(word) ||
        firstNameLower.includes(word) ||
        lastNameLower.includes(word) ||
        postNameLower.includes(word) ||
        fullNameCombined.includes(word) ||
        reversedNameCombined.includes(word)
      );
    });

    if (matches.length === 0) {
      setSearchError(`Aucun élève trouvé pour "${matriculeQuery}". Essayez un prénom (ex: 'Daniel'), un nom ou un matricule valide (ex: 'GEMa-26-001').`);
      setSearchedStudent(null);
      setMatchingCandidates([]);
    } else if (matches.length === 1) {
      setSearchedStudent(matches[0]);
      setMatchingCandidates([]);
      setSearchError('');
    } else {
      // Multiple matches
      setMatchingCandidates(matches);
      setSearchedStudent(null);
      setSearchError('');
    }
  };

  // Get current student statistics
  const schoolObj = searchedStudent ? schools.find(s => s.id === searchedStudent.schoolId) : null;
  const metrics = searchedStudent ? calculateStudentSuccess(searchedStudent, courses, grades) : null;
  const rankInfo = searchedStudent ? calculateStudentRank(searchedStudent.id, searchedStudent.classLevel, searchedStudent.schoolId, students, courses, grades) : null;

  // Filter courses and grades for this student
  const studentCourses = searchedStudent 
    ? courses.filter(c => c.classLevel === searchedStudent.classLevel && c.schoolId === searchedStudent.schoolId)
    : [];

  const handlePrintBulletin = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-350">
      
      {/* Student Welcome Banner */}
      <div className="bg-purple-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md no-print">
        <div>
          <span className="text-[10px] bg-purple-650 px-2.5 py-0.5 rounded font-mono font-bold tracking-widest uppercase">
            Espace Parents & Élèves
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1">Consultation en Ligne des Bulletins</h1>
          <p className="text-xs text-purple-300 mt-0.5">
            Vitesse, Fiabilité et Transparence des palmarès scolaires du Maniema.
          </p>
        </div>

        {/* Quick access badge instructions */}
        <div className="bg-white/10 border border-white/15 px-4 py-2.5 rounded-xl text-xs max-w-xs">
          <span className="font-bold text-amber-300 block mb-0.5">💡 Astuce de démonstration :</span>
          <p className="text-purple-100 text-[11px]">
            Saisissez <code className="bg-purple-800 px-1 py-0.5 rounded font-bold font-mono">Daniel</code>, <code className="bg-purple-800 px-1 py-0.5 rounded font-bold font-mono">Kabundi</code> ou <code className="bg-purple-800 px-1 py-0.5 rounded font-bold font-mono">GEMa-26-001</code> pour tester la recherche.
          </p>
        </div>
      </div>

      {/* Lookup Card Form */}
      <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs max-w-xl no-print">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono mb-3">Recherche par matricule, nom complet, ou prénom</h2>
        
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-2.5 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              placeholder="Ex: GEMa-26-001, Daniel, Kabundi, Dorcas..."
              className="w-full bg-gray-50 border border-gray-255 text-xs pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-600 font-sans text-gray-800"
              value={matriculeQuery}
              onChange={(e) => setMatriculeQuery(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="bg-purple-750 hover:bg-purple-850 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-xs transition"
          >
            Rechercher
          </button>
        </form>

        {searchError && (
          <p className="text-red-500 text-xs mt-2 font-medium">⚠️ {searchError}</p>
        )}
      </div>

      {/* Candidate Selection List if there are multiple matches */}
      {matchingCandidates.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-purple-200 shadow-sm max-w-4xl space-y-4 animate-in slide-in-from-top-1 no-print">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-700" />
            <div>
              <h3 className="text-sm font-bold text-gray-900">Plusieurs candidats trouvés ({matchingCandidates.length})</h3>
              <p className="text-xs text-gray-500">
                Plus d'un élève correspond à votre recherche. Veuillez cliquer sur la fiche de l'élève pour charger son bulletin :
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchingCandidates.map(candidate => {
              const candSchool = schools.find(s => s.id === candidate.schoolId);
              return (
                <button
                  key={candidate.id}
                  onClick={() => {
                    setSearchedStudent(candidate);
                    setMatchingCandidates([]);
                    setMatriculeQuery(candidate.matricule);
                    setSearchError('');
                  }}
                  className="w-full text-left bg-purple-50/20 hover:bg-purple-50/70 border border-gray-250 hover:border-purple-300 p-4 rounded-xl flex items-center justify-between transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3 w-full overflow-hidden">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center font-bold text-purple-800 text-xs text-center border-2 border-white uppercase shadow-xs shrink-0">
                      {candidate.firstName ? candidate.firstName[0] : 'E'}{candidate.lastName ? candidate.lastName[0] : ''}
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-xs text-gray-950 group-hover:text-purple-950 truncate">
                        {candidate.firstName} {candidate.lastName} {candidate.postName}
                      </h4>
                      <div className="text-[10px] text-gray-500 space-y-0.5 mt-0.5 truncate">
                        <p className="font-mono text-purple-700 font-semibold">{candidate.matricule}</p>
                        <p className="truncate">{candSchool?.name ? `${candSchool.name} (${candSchool.abbreviation})` : 'Établissement inconnu'} • <strong className="text-gray-750">{candidate.classLevel}</strong></p>
                        <p>Sexe: <span className="font-bold text-gray-750">{candidate.sex === 'M' ? 'Garçon' : 'Fille'}</span></p>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-700 group-hover:translate-x-1 duration-150 transition shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Render Results */}
      {searchedStudent && schoolObj && metrics && rankInfo ? (
        resultsPublished ? (
          <div className="space-y-6">
            
            {/* Global Results indicators */}
            {schoolObj.isBlocked ? (
              <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-2xl flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-red-650 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm">Établissement temporairement bloqué</h4>
                  <p className="text-xs text-red-700 mt-1">
                    Les résultats scolaires de l'établissement "{schoolObj.name}" sont suspendus par la direction académique provinciale pour régularisation administrative.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Visual Bulletin Header info */}
                <div className="bg-white border text-gray-800 p-6 sm:p-8 rounded-3xl shadow-md space-y-6 max-w-4xl printable-document">
                  
                  {/* Congolese Official Bulletin Layout */}
                  <div className="flex flex-col sm:flex-row justify-between items-start border-b border-gray-300 pb-4 gap-4">
                    <div className="space-y-1">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono">
                        MINISTÈRE DE L'ENSEIGNEMENT PRIMAIRE ET SECONDAIRE (EPST)
                      </h3>
                      <h4 className="text-sm font-black text-gray-900 uppercase">
                        RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
                      </h4>
                      <p className="text-xs text-gray-650">
                        Province Éducative du Maniema • Établissement : <strong>{schoolObj.name} ({schoolObj.abbreviation})</strong>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-block bg-purple-50 text-purple-750 font-mono text-[10px] font-bold px-3 py-1 rounded-full border border-purple-250">
                        N° Matricule : {searchedStudent.matricule}
                      </span>
                    </div>
                  </div>

                  {/* Pupil identity card description */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Placeholder illustration for pupil photo */}
                    <div className="md:col-span-1 flex flex-col items-center justify-center bg-gray-50 border rounded-2xl p-4 space-y-2">
                      <img
                        src={searchedStudent.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120'}
                        alt={`${searchedStudent.firstName} photo`}
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 rounded-2xl object-cover border-2 border-purple-100 bg-white"
                      />
                      <span className="text-[10px] font-mono text-gray-500">Photo Identité Élève</span>
                    </div>

                    <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-gray-400">Nom de famille / Postnom :</p>
                        <p className="font-bold text-gray-900 text-sm">{searchedStudent.lastName} {searchedStudent.postName}</p>
                      </div>

                      <div>
                        <p className="text-gray-400">Prénom :</p>
                        <p className="font-bold text-gray-800 text-sm">{searchedStudent.firstName}</p>
                      </div>

                      <div>
                        <p className="text-gray-400">Niveau d'Étude & Option :</p>
                        <p className="font-bold text-gray-800">{searchedStudent.classLevel}</p>
                      </div>

                      <div>
                        <p className="text-gray-400">Date de naissance :</p>
                        <p className="font-mono text-gray-800">{searchedStudent.birthDate}</p>
                      </div>

                      <div>
                        <p className="text-gray-400">Sexe d'élève :</p>
                        <p className="font-mono text-gray-850 font-bold">{searchedStudent.sex === 'M' ? 'Masculin (M)' : 'Féminin (F)'}</p>
                      </div>

                      <div>
                        <p className="text-gray-400">Directeur de l'établissement :</p>
                        <p className="font-semibold text-gray-800">{schoolObj.directorName}</p>
                      </div>
                    </div>
                  </div>

                  {/* Bulletin Course Marks Sheet Table */}
                  <div className="overflow-x-auto border rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest">
                          <th className="p-3">Branche d'Étude (Cours)</th>
                          <th className="p-3 text-right">Coefficient (Points Max)</th>
                          <th className="p-3 text-right">Points Obtenus</th>
                          <th className="p-3 text-right">Pourcentage / Branche</th>
                          <th className="p-3 text-right">Mention / Appréciation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs">
                        {studentCourses.map(course => {
                          const grade = grades.find(g => g.studentId === searchedStudent.id && g.courseId === course.id);
                          const points = grade ? grade.marksObtained : null;
                          const branchPct = points !== null ? (points / course.coefficient) * 100 : null;

                          let mention = 'Incomplet';
                          if (branchPct !== null) {
                            if (branchPct >= 80) mention = 'Très Bien';
                            else if (branchPct >= 70) mention = 'Bien';
                            else if (branchPct >= 60) mention = 'Assez Bien';
                            else if (branchPct >= 50) mention = 'Passable';
                            else mention = 'Insuffisant';
                          }

                          return (
                            <tr key={course.id} className="hover:bg-gray-50/50">
                              <td className="p-3 font-semibold text-gray-900">{course.name}</td>
                              <td className="p-3 text-right font-mono text-gray-500">{course.coefficient} pts</td>
                              <td className="p-3 text-right font-mono font-bold text-gray-900">
                                {points !== null ? `${points} pts` : 'Non remis'}
                              </td>
                              <td className="p-3 text-right font-mono">
                                {branchPct !== null ? (
                                  <span className={branchPct >= 50 ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                                    {branchPct.toFixed(1)}%
                                  </span>
                                ) : (
                                  <span className="text-gray-400">N/A</span>
                                )}
                              </td>
                              <td className="p-3 text-right font-medium">
                                <span className={`px-2 py-0.5 rounded text-[10px] ${
                                  mention === 'Très Bien' || mention === 'Bien'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : mention === 'Assez Bien' || mention === 'Passable'
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-red-50 text-red-700'
                                }`}>
                                  {mention}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary performance section */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-dashed pt-6">
                    
                    <div className="bg-gray-50 p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Total Cumulé :</span>
                      <p className="text-base font-mono font-black text-gray-900">
                        {metrics.totalPoints} / {metrics.maxPoints} <span className="text-xs text-gray-400">pts</span>
                      </p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Moyenne Globale :</span>
                      <p className={`text-base font-mono font-black ${metrics.percentage >= 50 ? 'text-emerald-700' : 'text-red-700'}`}>
                        {metrics.percentage}%
                      </p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Classement Académique :</span>
                      <p className="text-base font-sans font-black text-gray-900">
                        {rankInfo.rank}<sup>er</sup> <span className="text-xs font-medium text-gray-400">sur {rankInfo.totalInClass} élèves</span>
                      </p>
                    </div>

                  </div>

                  {/* PASS / FAIL DECISION BANNER */}
                  <div className="space-y-4 no-print">
                    <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-3 ${
                      metrics.percentage >= 50 
                        ? 'bg-emerald-50 border-emerald-250 text-emerald-950' 
                        : 'bg-amber-50 border-amber-255 text-amber-955'
                    }`}>
                      <div className="flex items-center gap-2">
                        {metrics.percentage >= 50 ? (
                          <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
                        )}
                        <div>
                          <p className="text-xs font-bold">DÉCISION FINALE DU JURY SCOLAIRE :</p>
                          <p className="text-sm font-sans font-black mt-0.5">
                            {metrics.percentage >= 50 
                              ? "FÉLICITATIONS ! ÉLÈVE ADMIS(E) À LA CLASSE SUPÉRIEURE." 
                              : "AJOURNÉ(E) - ÉVALUATION ACADÉMIQUE INSUFFISANTE."}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={handlePrintBulletin}
                        className="flex items-center gap-1.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-black px-4 py-2 rounded-xl transition duration-150 cursor-pointer shadow-sm whitespace-nowrap"
                      >
                        <Printer className="w-4 h-4" />
                        Imprimer / Télécharger en PDF
                      </button>
                    </div>

                    {/* Highly Polished Official PDF Generation Instructions Guide */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-[11px] text-slate-700 space-y-2">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wide">
                        <Sparkles className="w-4 h-4 text-purple-650" />
                        <span>Guide d'exportation PDF & d'impression officielle</span>
                      </div>
                      <p className="text-slate-650">
                        Pour obtenir un bulletin scolaire conforme doté des sceaux colorés officiels du Maniema, suivez ces recommandations simples après avoir cliqué sur le bouton ci-dessus :
                      </p>
                      <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                        <li className="bg-white p-2.5 rounded-lg border border-slate-150 flex gap-2">
                          <span className="font-mono font-bold text-purple-700">1.</span>
                          <div>
                            <strong className="block text-slate-905">Destination PDF</strong>
                            <span>Sélectionnez <strong>"Enregistrer au format PDF"</strong> dans la liste des imprimantes disponibles.</span>
                          </div>
                        </li>
                        <li className="bg-white p-2.5 rounded-lg border border-slate-150 flex gap-2">
                          <span className="font-mono font-bold text-purple-700">2.</span>
                          <div>
                            <strong className="block text-slate-905">Graphiques de fond</strong>
                            <span>Cochez la case <strong>"Graphiques d'arrière-plan"</strong> dans les options pour afficher les filigranes administratifs.</span>
                          </div>
                        </li>
                        <li className="bg-white p-2.5 rounded-lg border border-slate-150 flex gap-2">
                          <span className="font-mono font-bold text-purple-700">3.</span>
                          <div>
                            <strong className="block text-slate-905">En-tête épuré</strong>
                            <span>Désactivez <strong>"En-têtes et pieds de page"</strong> pour éviter l'impression de l'URL ou de la date de navigation.</span>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* HIGH FIDELITY OFFICIAL CERTIFICATION PART (PRINT-ONLY & VISUAL FLAIR) */}
                  <div className="border-t border-gray-300 pt-6 mt-6 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 text-xs">
                      {/* Barcode and Verification */}
                      <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 w-full sm:w-auto">
                        <div className="flex flex-col font-mono text-[9px] text-gray-550 shrink-0 select-none">
                          <span className="bg-gray-800 text-white font-bold px-1.5 py-0.5 rounded mb-1 text-[8px] text-center font-sans tracking-wide">GEMA CERTIFIED</span>
                          <span className="leading-none text-gray-700 tracking-wide font-black">|||| | | ||| ||||</span>
                          <span>{searchedStudent.matricule}</span>
                          <span>EPST-MANIEMA-2026</span>
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-[10px] uppercase">Garantie d'Authenticité Numérique</p>
                          <p className="text-[10px] text-gray-500 leading-tight mt-1">
                            Ce bulletin officiel est certifié conforme par la Direction Provinciale du Maniema.
                            Toute falsification est passible d'exclusion et de poursuites pénales.
                          </p>
                        </div>
                      </div>
                      
                      {/* Stamp & Verification State */}
                      <div className="flex items-center gap-1.5 self-center font-mono text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-bold block">BULLETIN TRANSPARENT</span>
                          <span className="text-[8px] text-emerald-600 block">Identifié sur la blockchain scolaire GEMA</span>
                        </div>
                      </div>
                    </div>

                    {/* Signatures and seals */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-xs pt-4">
                      <div className="space-y-4">
                        <p className="font-bold text-gray-900 uppercase tracking-wide">1. Signature du Tuteur</p>
                        <div className="h-16 flex items-end justify-center pb-2">
                          <span className="text-[10px] text-gray-400 font-mono italic">(Signature physique)</span>
                        </div>
                        <p className="text-[10px] text-gray-500 border-t border-dashed border-gray-300 pt-1.5 mx-4">{searchedStudent.parentName || 'Daniel KABUNDI (Parent)'}</p>
                      </div>

                      <div className="space-y-4 flex flex-col items-center justify-between">
                        <p className="font-bold text-gray-900 uppercase tracking-wide">2. Sceau de l'Établissement</p>
                        <div className="relative w-24 h-24 my-1 flex items-center justify-center rounded-full border-4 border-double border-blue-600/30 text-blue-600/60 font-serif text-[8px] font-black tracking-tighter text-center uppercase leading-tight select-none rotate-3">
                          <span className="absolute inset-0.5 rounded-full border border-blue-600/15"></span>
                          <div className="z-10 bg-white/70 px-1 py-1 rounded">
                            EPST EPST<br />{schoolObj.abbreviation}<br />SCEAU OFFICIEL
                          </div>
                        </div>
                        <p className="text-[10px] text-gray-500 border-t border-dashed border-gray-300 pt-1.5 mx-4 w-full">Kindu, le {new Date().toLocaleDateString('fr-FR', {year: 'numeric', month: 'long', day: 'numeric'})}</p>
                      </div>

                      <div className="space-y-4">
                        <p className="font-bold text-gray-900 uppercase tracking-wide">3. Décision du Directeur</p>
                        <div className="h-16 flex flex-col items-center justify-end">
                          <p className="text-xs font-serif font-bold italic text-blue-900 leading-none">{schoolObj.directorName}</p>
                          <span className="text-[9px] text-gray-400 font-serif italic mt-1">(Signé numériquement via GEMA)</span>
                        </div>
                        <p className="text-[10px] text-gray-500 border-t border-dashed border-gray-300 pt-1.5 mx-4">{schoolObj.directorName}</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-2xl flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-amber-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Publication en attente</h4>
              <p className="text-xs text-amber-700 mt-1">
                L'Inspecteur Provincial Super-Admin a temporairement verrouillé la diffusion des points en ligne pour consolidation finale. Veuillez réessayer ultérieurement.
              </p>
            </div>
          </div>
        )
      ) : (
        /* Empty lookup prompt card */
        <div className="border border-dashed border-gray-300 p-12 text-center rounded-2xl text-gray-400 text-xs flex flex-col items-center justify-center space-y-2">
          <Award className="w-8 h-8 text-gray-300" />
          <p>Saisissez le matricule unique de l'élève à l'aide de l'outil ci-dessus pour charger sa fiche de notes.</p>
        </div>
      )}

    </div>
  );
}
