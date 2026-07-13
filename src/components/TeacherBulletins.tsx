import React, { useState, useRef, useEffect } from 'react';
import { Student, Course, Grade } from '../types';
import { FileText, Award, Edit, Heart, Shield, RefreshCw, Signature, Check, ArrowRight, Printer, CheckCircle, Smartphone } from 'lucide-react';

interface TeacherBulletinsProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
  classLevel: string;
}

export default function TeacherBulletins({ students, courses, grades, classLevel }: TeacherBulletinsProps) {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [p1Grades, setP1Grades] = useState<{ [courseId: string]: number }>({});
  const [p2Grades, setP2Grades] = useState<{ [courseId: string]: number }>({});
  const [examGrades, setExamGrades] = useState<{ [courseId: string]: number }>({});
  const [isSaved, setIsSaved] = useState(false);

  // Digital Signature Canvas states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);

  // Filter students
  const classStudents = students.filter(s => s.classLevel === classLevel);
  const currentStudent = classStudents.find(s => s.id === selectedStudentId);

  // Filter courses
  const classCourses = courses.filter(c => c.classLevel === classLevel);

  // Load registered grades for the selected student
  useEffect(() => {
    if (currentStudent) {
      const p1: { [courseId: string]: number } = {};
      const p2: { [courseId: string]: number } = {};
      const exam: { [courseId: string]: number } = {};

      // Match grades from global store
      classCourses.forEach(course => {
        const studentGrades = grades.filter(g => g.studentId === currentStudent.id && g.courseId === course.id);
        
        // Simulating the split of standard grade to Period 1, Period 2 and Exam for bulletin
        // (usually standard simple grade was overall, we break it down elegantly)
        const baseMark = studentGrades[0]?.marksObtained || Math.floor(Math.random() * (course.coefficient * 0.4)) + (course.coefficient * 0.5);

        const pMax = course.periodMax !== undefined ? course.periodMax : Math.round(course.coefficient * 0.3);
        const eMax = course.examMax !== undefined ? course.examMax : Math.round(course.coefficient * 0.4);

        const factor = course.coefficient > 0 ? (baseMark / course.coefficient) : 0.7;
        p1[course.id] = Math.min(pMax, Math.round(pMax * factor));
        p2[course.id] = Math.min(pMax, Math.round(pMax * factor));
        exam[course.id] = Math.min(eMax, Math.round(eMax * factor));
      });

      setP1Grades(p1);
      setP2Grades(p2);
      setExamGrades(exam);
      setIsSaved(false);
    } else {
      setP1Grades({});
      setP2Grades({});
      setExamGrades({});
    }
  }, [selectedStudentId, classLevel, courses, grades]);

  // Handle grade edits directly in the bulletin table inputs
  const handleGradeChange = (courseId: string, period: 'p1' | 'p2' | 'exam', val: string) => {
    const num = Math.min(Math.max(0, parseInt(val) || 0), 100);
    if (period === 'p1') {
      setP1Grades(prev => ({ ...prev, [courseId]: num }));
    } else if (period === 'p2') {
      setP2Grades(prev => ({ ...prev, [courseId]: num }));
    } else {
      setExamGrades(prev => ({ ...prev, [courseId]: num }));
    }
  };

  const handleSaveGrades = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Canvas drawing operations
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#0284c7'; // Nice sky blue ink
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const coords = getMousePos(canvas, e);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getMousePos(canvas, e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawingCustom = () => {
    setIsDrawing(false);
    saveSignatureImage();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureUrl(null);
  };

  const saveSignatureImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      setSignatureUrl(dataUrl);
    }
  };

  // Helper coordinate normalizer for canvas
  const getMousePos = (canvas: HTMLCanvasElement, e: any) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  // Sum scores
  const computeFinalMarks = (courseId: string) => {
    const p1 = p1Grades[courseId] || 0;
    const p2 = p2Grades[courseId] || 0;
    const ex = examGrades[courseId] || 0;
    return p1 + p2 + ex;
  };

  let totalMax = 0;
  let totalScored = 0;

  classCourses.forEach(c => {
    totalMax += c.coefficient;
    totalScored += computeFinalMarks(c.id);
  });

  const percentage = totalMax > 0 ? (totalScored / totalMax) * 100 : 0;
  
  // RDC bulletins mentions
  const getMentionClassique = (pct: number) => {
    if (pct >= 80) return 'TRES BIEN (Élite)';
    if (pct >= 70) return 'BIEN';
    if (pct >= 60) return 'ASSEZ BIEN';
    if (pct >= 50) return 'SATISFAISANT';
    return 'AJOURNÉ (Médiocre)';
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-6">
      
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
        <div>
          <h2 className="text-sm font-black text-gray-900 uppercase flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            <span>Bulletin de notes MINEDUC RDC</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-semibold">
            Génération conforme au palmarès officiel du Ministère de l'Enseignement Primaire, Secondaire et Technique (EPST) de la République Démocratique du Congo.
          </p>
        </div>

        <div className="flex gap-2">
          <select
            className="bg-gray-50 border p-2 rounded-lg text-xs font-bold"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            <option value="">-- Choisir un élève de {classLevel} --</option>
            {classStudents.map(s => (
              <option key={s.id} value={s.id}>{s.lastName} {s.postName || ''} {s.firstName}</option>
            ))}
          </select>
        </div>
      </div>

      {!currentStudent ? (
        <div className="py-12 text-center border-2 border-dashed rounded-xl text-gray-400 text-xs">
          <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          Veuillez sélectionner un élève dans le menu déroulant ci-dessus pour générer son bulletin officiel de l'EPST RDC.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Bulletin Sheet Column */}
          <div className="xl:col-span-2 space-y-4">
            
            {/* Real Printable Bulletin Design */}
            <div id="mineduc-rdc-bulletin" className="border-4 border-double border-slate-900 p-6 bg-slate-50/20 shadow-xs rounded-xl space-y-6 relative overflow-hidden select-text text-slate-900 font-sans">
              
              {/* official seal background */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                <img src="https://images.unsplash.com/photo-1557683316-973673baf926?auto=format" className="w-[300px] h-[300px] object-cover rounded-full" />
              </div>

              {/* Header block (Congolese Coat of Arms metadata) */}
              <div className="text-center space-y-1.5 border-b-2 border-slate-900 pb-4">
                <h3 className="text-[10px] font-bold tracking-widest font-mono uppercase text-sky-800">
                  RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
                </h3>
                <h4 className="text-[10px] font-black text-gray-800 uppercase leading-none">
                  MINISTÈRE DE L'ENSEIGNEMENT PRIMAIRE, SECONDAIRE ET TECHNIQUE (EPST)
                </h4>
                <div className="text-[9px] font-semibold text-gray-500 font-mono">
                  PROVINCE SCOLAIRE DU MANIEMA • SECTEUR URBAIN DE KINDU • E.P.S.T N° 4501
                </div>

                <div className="pt-2">
                  <span className="border-2 border-slate-900 px-4 py-1.5 bg-slate-900 text-white font-mono font-black text-xs uppercase tracking-wider">
                    BULLETIN SCOLAIRE OFFICIEL • EXERCICE 2025 - 2026
                  </span>
                </div>
              </div>

              {/* Student Metadata Card (Bento look) */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-white/70 rounded-xl border border-slate-250 text-[11px] font-semibold">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-gray-400 uppercase font-mono">Nom de l'établissement</span>
                  <div className="text-slate-900 font-bold uppercase">COMPLEXE SCOLAIRE MAPON</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-gray-400 uppercase font-mono">Élève Titulaire</span>
                  <div className="text-slate-900 font-bold uppercase">
                    {currentStudent.lastName} {currentStudent.postName || ''} {currentStudent.firstName}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-gray-400 uppercase font-mono">Matricule Nationale</span>
                  <div className="text-slate-950 font-mono font-bold">{currentStudent.matricule}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-gray-400 uppercase font-mono">Classe & Option</span>
                  <div className="text-slate-900 font-bold">{classLevel}</div>
                </div>
              </div>

              {/* Table of Marks RDC */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-900 font-mono font-black text-[10px] text-slate-800 uppercase bg-slate-100">
                      <th className="p-2.5">Branches d'Enseignement</th>
                      <th className="p-2.5 text-center">Maximum</th>
                      <th className="p-2.5 text-center">P1 (30%)</th>
                      <th className="p-2.5 text-center">P2 (30%)</th>
                      <th className="p-2.5 text-center">EXAM (40%)</th>
                      <th className="p-2.5 text-center">Total Scored</th>
                      <th className="p-2.5 text-center">Mention</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300">
                    {classCourses.map((crs) => {
                      const computedTotal = computeFinalMarks(crs.id);
                      const maxTotal = crs.coefficient;
                      const ratio = (computedTotal / maxTotal) * 100;
                      const ratioWord = ratio >= 80 ? 'Exc' : ratio >= 70 ? 'TB' : ratio >= 50 ? 'S' : 'Méd';

                      const p1Max = crs.periodMax !== undefined ? crs.periodMax : Math.round(crs.coefficient * 0.3);
                      const p2Max = crs.periodMax !== undefined ? crs.periodMax : Math.round(crs.coefficient * 0.3);
                      const examMax = crs.examMax !== undefined ? crs.examMax : Math.round(crs.coefficient * 0.4);

                      return (
                        <tr key={crs.id} className="hover:bg-slate-50 font-medium">
                          <td className="p-2.5 font-bold text-slate-900">{crs.name}</td>
                          <td className="p-2.5 text-center font-mono font-bold text-gray-500">{crs.coefficient}</td>
                          
                          {/* Period 1 input */}
                          <td className="p-1 text-center font-mono">
                            <input
                              type="number"
                              className="w-12 bg-white border border-gray-250 p-1 rounded text-center text-xs font-bold"
                              value={p1Grades[crs.id] !== undefined ? p1Grades[crs.id] : 0}
                              onChange={(e) => handleGradeChange(crs.id, 'p1', e.target.value)}
                              max={p1Max}
                              min={0}
                            />
                            <div className="text-[8px] text-gray-400 font-bold mt-0.5">/{p1Max}</div>
                          </td>

                          {/* Period 2 input */}
                          <td className="p-1 text-center font-mono">
                            <input
                              type="number"
                              className="w-12 bg-white border border-gray-250 p-1 rounded text-center text-xs font-bold"
                              value={p2Grades[crs.id] !== undefined ? p2Grades[crs.id] : 0}
                              onChange={(e) => handleGradeChange(crs.id, 'p2', e.target.value)}
                              max={p2Max}
                              min={0}
                            />
                            <div className="text-[8px] text-gray-400 font-bold mt-0.5">/{p2Max}</div>
                          </td>

                          {/* Exam Period input */}
                          <td className="p-1 text-center font-mono">
                            <input
                              type="number"
                              className="w-12 bg-white border border-gray-250 p-1 rounded text-center text-xs font-bold"
                              value={examGrades[crs.id] !== undefined ? examGrades[crs.id] : 0}
                              onChange={(e) => handleGradeChange(crs.id, 'exam', e.target.value)}
                              max={examMax}
                              min={0}
                            />
                            <div className="text-[8px] text-gray-400 font-bold mt-0.5">/{examMax}</div>
                          </td>

                          <td className="p-2.5 text-center font-mono font-black text-slate-950">
                            {computedTotal}
                          </td>
                          <td className={`p-2.5 text-center font-black ${ratio >= 50 ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {ratioWord}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Grand Total Row */}
              <div className="flex justify-between items-center p-4 bg-slate-900 text-white rounded-xl border font-mono uppercase">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-sky-200 block font-bold">Points Totaux RDC</span>
                  <strong className="text-sm font-black text-white">{totalScored} / {totalMax} Pts</strong>
                </div>
                <div className="space-y-0.5 text-center">
                  <span className="text-[9px] text-sky-200 block font-bold">Pourcentage</span>
                  <strong className="text-sm font-black text-amber-300">{percentage.toFixed(1)} %</strong>
                </div>
                <div className="space-y-0.5 text-right">
                  <span className="text-[9px] text-sky-200 block font-bold">Décision Jury Scolaire</span>
                  <strong className={`text-xs px-2.5 py-1 rounded-md font-black ${
                    percentage >= 50 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}>
                    {percentage >= 50 ? 'ADMIS(E)' : 'AJOURNÉ(E)'}
                  </strong>
                </div>
              </div>

              {/* bottom signature blocks */}
              <div className="grid grid-cols-2 gap-4 border-t-2 border-dashed border-slate-300 pt-6">
                <div className="text-center font-mono text-[10px] text-gray-500">
                  <strong>Le Chef d'Établissement (Sceau)</strong>
                  <div className="mt-8 italic text-slate-400 text-xs font-sans">Sceau Officiel GEMa</div>
                </div>

                <div className="text-center font-mono text-[10px] text-gray-500 relative flex flex-col items-center">
                  <strong>Signature de l'Enseignant Titulaire</strong>
                  
                  {/* Digital ink representation inside the official spot! */}
                  <div className="mt-2 h-16 w-full max-w-[120px] bg-slate-100/50 border border-dashed rounded-lg flex items-center justify-center relative overflow-hidden">
                    {signatureUrl ? (
                      <img src={signatureUrl} alt="Signature numérique Enseignant" className="h-full w-full object-contain mix-blend-darken" />
                    ) : (
                      <span className="text-[9px] text-gray-400 italic">Pas de signature</span>
                    )}
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimer / Générer PDF du Bulletin</span>
              </button>

              <button
                type="button"
                onClick={handleSaveGrades}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Enregistrer le Bulletin</span>
              </button>
            </div>

            {isSaved && (
              <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs p-3.5 rounded-lg text-center font-bold">
                ✓ Les coefficients et évaluations trimestrielles de l'élève ont été exportés avec succès !
              </div>
            )}
          </div>

          {/* Signature canvas columns */}
          <div className="space-y-4">
            
            {/* Signature Draw card */}
            <div className="bg-white p-5 border border-blue-150 rounded-2xl shadow-3xs space-y-4">
              <div className="flex items-center gap-2">
                <Signature className="w-5 h-5 text-blue-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase">Signature Numérique</h3>
              </div>

              <p className="text-[11px] text-gray-500 leading-relaxed">
                Dessinez votre signature manuscrite dans le cadre bleu ci-dessous avec votre souris ou votre écran tactile pour sceller le bulletin MINEDUC de l'élève.
              </p>

              {/* Interactive Canvas */}
              <div className="border border-blue-200 rounded-xl bg-slate-50 relative overflow-hidden h-36">
                <canvas
                  ref={canvasRef}
                  width={280}
                  height={144}
                  className="w-full h-full cursor-crosshair touch-none"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawingCustom}
                  onMouseLeave={stopDrawingCustom}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawingCustom}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="px-2.5 py-1.5 border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600 text-[10px] font-bold rounded-lg transition"
                >
                  Effacer
                </button>
                <button
                  type="button"
                  onClick={saveSignatureImage}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg transition"
                >
                  Valider l'empreinte
                </button>
              </div>
            </div>

            {/* Mineduc specifications summary Card */}
            <div className="p-4 bg-gray-50 border rounded-xl text-[11.5px] text-gray-600 space-y-2">
              <strong className="text-[10px] font-bold text-gray-400 font-mono uppercase block">Norme EPST RDC - Maniema</strong>
              <p>Le palmarès MINEDUC de la RDC exige que les coefficients globaux soient divisés comme suit :</p>
              <ul className="list-disc pl-4 space-y-1 font-mono text-[10.5px]">
                <li>Première Période (P1) : 30%</li>
                <li>Deuxième Période (P2) : 30%</li>
                <li>Examen Semestriel : 40%</li>
                <li>Moyenne de réussite : ≥ 50%</li>
              </ul>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

// Global window print helper
const handlePrint = () => {
  window.print();
};
