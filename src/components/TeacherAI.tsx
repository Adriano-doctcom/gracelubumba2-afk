import React, { useState } from 'react';
import { Student, Course, Grade } from '../types';
import { Sparkles, MessageSquare, Send, Bell, RefreshCw, FileText, CheckCheck, Phone, AlertCircle, Award } from 'lucide-react';

interface TeacherAIProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
  classLevel: string;
}

interface SimulatedMessageLog {
  id: string;
  parentName: string;
  parentPhone: string;
  channel: 'SMS' | 'WhatsApp';
  templateType: string;
  content: string;
  status: 'Envoyé' | 'Délivré' | 'En attente';
  timestamp: string;
}

export default function TeacherAI({ students, courses, grades, classLevel }: TeacherAIProps) {
  // 1. AI Analysis States
  const [aiReport, setAiReport] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState('');

  // 2. Parents Communication States
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [activeChannel, setActiveChannel] = useState<'SMS' | 'WhatsApp'>('SMS');
  const [activeTemplate, setActiveTemplate] = useState('PRESENCE_ALERT');
  const [customMsgContent, setCustomMsgContent] = useState('');
  const [smsLogs, setSmsLogs] = useState<SimulatedMessageLog[]>([
    {
      id: 'log-seed-1',
      parentName: 'M. Daniel Kabundi (Père de Daniel)',
      parentPhone: '+243 813 445 900',
      channel: 'SMS',
      templateType: 'Alerte d\'absence',
      content: 'GEMa Info: Bonjour M. KABUNDI. Votre enfant Daniel a été signalé absent ce matin du cours de Mathématiques au CS Mapon.',
      status: 'Délivré',
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [messageSuccess, setMessageSuccess] = useState('');

  const activeClassStudents = students.filter(s => s.classLevel === classLevel);
  const activeClassCourses = courses.filter(c => c.classLevel === classLevel);

  // AI Pedagogical Analysis logic
  const handleGenerateAIAnalysis = async () => {
    setLoadingAi(true);
    setErrorAi('');
    setAiReport('');

    // Gather statistics to build professional prompt
    const studentGradesOverview = activeClassStudents.map(std => {
      const stdGrades = grades.filter(g => g.studentId === std.id);
      const pointsScored = stdGrades.reduce((sum, current) => sum + current.marksObtained, 0);
      const denominator = activeClassCourses.reduce((sum, cur) => sum + cur.coefficient, 0) || 100;
      const pct = (pointsScored / denominator) * 100;
      return `${std.lastName} ${std.firstName}: ${pointsScored}/${denominator} (${pct.toFixed(0)}%)`;
    });

    const contextCourses = activeClassCourses.map(c => `${c.name} (Max coeff: ${c.coefficient})`).join(', ');

    const promptText = `
      Tu es un conseiller pédagogique expert pour les écoles de la province du Maniema en République Démocratique du Congo.
      Analyse les résultats scolaires globaux de la classe de "${classLevel}" ci-dessous.
      
      Cours enseignés: ${contextCourses}
      Résultats par élèves de la classe:
      ${studentGradesOverview.join('\n')}

      Génère un diagnostic d'analyse pédagogique structuré en Français contenant:
      1. Diagnostic global de la classe (Moyennes des matières, taux brut de réussite estimé)
      2. Liste d'élèves en pôle d'excellence (points forts)
      3. Liste d'élèves en situation de décrochage nécessitant du tutorat ou des remédiations urgentes
      4. Conseils directifs et plan d'action de remédiation pédagogique spécifiques pour l'Enseignant titulaire pour hisser le taux de réussite au prochain trimestre.

      Génère une réponse structurée de manière très propre, aérée et synthétique.
    `;

    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: promptText }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Une erreur s'est produite lors de la génération par l'IA.");
      }

      setAiReport(data.text);
    } catch (err: any) {
      console.error(err);
      setErrorAi(err.message || "Impossible d'établir la communication avec le pôle d'intelligence artificielle GEMA.");
    } finally {
      setLoadingAi(false);
    }
  };

  // Switch communication template content
  const currentStudentForMsg = activeClassStudents.find(s => s.id === selectedStudentId);

  React.useEffect(() => {
    if (currentStudentForMsg) {
      const parentName = currentStudentForMsg.parentName || 'Parent';
      const studentName = `${currentStudentForMsg.lastName} ${currentStudentForMsg.firstName}`;

      if (activeTemplate === 'PRESENCE_ALERT') {
        setCustomMsgContent(`GEMa Info: Bonjour ${parentName}. Votre enfant ${studentName} d'Inscriptions CS Mapon a manqué l'appel ce matin lors de la session de contrôle.`);
      } else if (activeTemplate === 'PERFORMANCE_WARNING') {
        setCustomMsgContent(`GEMa Info: Alerte Notes: Bonjour ${parentName}. Nous vous invitons à consulter le livret ou portail de ${studentName} pour réviser ses évaluations courantes.`);
      } else if (activeTemplate === 'HONOR_ROLL') {
        setCustomMsgContent(`GEMa Info: Félicitations ! Votre enfant ${studentName} est parmi le tableau d'honneur du Complexe Scolaire Mapon ce trimestre.`);
      } else {
        setCustomMsgContent(`GEMa Info: Convocation: Cher ${parentName}, vous êtes cordialement invité à l'assemblée des parents du CS Mapon le samedi prochain à 09h00.`);
      }
    } else {
      setCustomMsgContent('');
    }
  }, [selectedStudentId, activeTemplate]);

  // Handle message sending simulations
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !customMsgContent) return;

    const std = activeClassStudents.find(s => s.id === selectedStudentId);
    if (!std) return;

    const newLog: SimulatedMessageLog = {
      id: `sms-${Date.now()}`,
      parentName: `${std.parentName || 'Parent de ' + std.lastName}`,
      parentPhone: std.parentPhone || '+243 813 000 000',
      channel: activeChannel,
      templateType: activeTemplate === 'PRESENCE_ALERT' ? 'Absence' : 
                    activeTemplate === 'PERFORMANCE_WARNING' ? 'Alerte Notes' : 
                    activeTemplate === 'HONOR_ROLL' ? 'Tableau d\'Honneur' : 'Convocation',
      content: customMsgContent,
      status: 'Envoyé',
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setSmsLogs(prev => [newLog, ...prev]);
    setMessageSuccess(`✓ Message ${activeChannel} simulé pour le parent avec succès via les lignes télécoms de Kindu !`);

    // Simulate network delivery acknowledgment from Vodacom / Airtel
    setTimeout(() => {
      setSmsLogs(prev => prev.map(log => log.id === newLog.id ? { ...log, status: 'Délivré' } : log));
    }, 2500);

    setTimeout(() => setMessageSuccess(''), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* AI Block */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-850 shadow-lg space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
              <h2 className="text-sm font-black uppercase tracking-wider font-mono">
                Analyse Scolaire par Intelligence Artificielle (Gemini/RDC)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-semibold">
              Générez instantanément un audit pédagogique du bulletin de la classe de <strong>{classLevel}</strong>.
            </p>
          </div>

          <button
            type="button"
            disabled={loadingAi || activeClassStudents.length === 0}
            onClick={handleGenerateAIAnalysis}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-850 disabled:text-slate-500 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer"
          >
            {loadingAi ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Analyse en cours...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Lancer l'Analyse IA</span>
              </>
            )}
          </button>
        </div>

        {/* AI response content */}
        {loadingAi && (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <div className="relative">
              <Sparkles className="w-10 h-10 text-amber-400 animate-spin" />
              <div className="absolute inset-0 bg-amber-400 rounded-full blur-md opacity-30 animate-pulse"></div>
            </div>
            <p className="text-xs text-amber-300 font-bold font-mono animate-bounce">
              Consultation des algorithmes de diagnostic GEMA en cours...
            </p>
          </div>
        )}

        {errorAi && (
          <div className="p-4 bg-rose-500/20 border border-rose-500/50 rounded-xl text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{errorAi}</span>
          </div>
        )}

        {aiReport && (
          <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-xl text-xs space-y-4 shadow-inner max-h-[500px] overflow-y-auto pr-2 text-slate-200 font-sans border-l-4 border-l-amber-400 select-text leading-relaxed">
            <div className="flex items-center gap-2 text-amber-400 border-b border-white/10 pb-2 mb-2 font-mono uppercase font-black text-[10px]">
              <Sparkles className="w-4 h-4" />
              <span>Diagnostic Pédagogique Assisté par IA</span>
            </div>
            <div className="whitespace-pre-wrap leading-relaxed space-y-2 prose prose-invert font-medium">
              {aiReport}
            </div>
          </div>
        )}

        {!aiReport && !loadingAi && (
          <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/30">
            Cliquez sur le bouton "Lancer l'Analyse IA" pour passer les résultats de {activeClassStudents.length} élèves au crible de Gemini et formuler des directives de tutorat.
          </div>
        )}
      </div>

      {/* Parents Alerts Portal Block */}
      <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-4">
        <div>
          <h2 className="text-sm font-black text-gray-900 uppercase flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-sky-600" />
            <span>Envoi d'alertes SMS / WhatsApp aux Parents</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-semibold">Communiquez instantanément les rapports d'absences, convocations ou notes de conduite.</p>
        </div>

        {messageSuccess && (
          <div className="bg-sky-50 border border-sky-200 text-sky-800 text-xs p-3 rounded-lg font-bold">
            {messageSuccess}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Form sending wrapper */}
          <form onSubmit={handleSendMessage} className="space-y-4 text-xs font-semibold">
            
            <div className="grid grid-cols-2 gap-3 bg-gray-55 bg-gray-50/50 p-2 rounded-xl border">
              <button
                type="button"
                onClick={() => setActiveChannel('SMS')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-black text-xs transition cursor-pointer ${
                  activeChannel === 'SMS' 
                    ? 'bg-sky-600 text-white shadow-2xs' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <Phone className="w-4 h-4" />
                <span>Simuler SMS (Maniema)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveChannel('WhatsApp')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-black text-xs transition cursor-pointer ${
                  activeChannel === 'WhatsApp' 
                    ? 'bg-emerald-600 text-white shadow-2xs' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Gateway</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-gray-400 block font-mono">Élève concerné *</label>
                <select
                  required
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                >
                  <option value="">Sélectionner l'élève...</option>
                  {activeClassStudents.map(s => (
                    <option key={s.id} value={s.id}>{s.lastName} {s.firstName}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase text-gray-400 block font-mono">Modèle prédéfini</label>
                <select
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                  value={activeTemplate}
                  onChange={(e) => setActiveTemplate(e.target.value)}
                >
                  <option value="PRESENCE_ALERT">Alerte d'absence</option>
                  <option value="PERFORMANCE_WARNING">Bilan de notes critique</option>
                  <option value="HONOR_ROLL">Félicitations trimestrielles</option>
                  <option value="PARENT_CONVOCATION">Convocation Assemblée</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-gray-400 block font-mono">Contenu du message d'alerte</label>
              <textarea
                className="w-full bg-slate-50 border p-3 rounded-lg text-xs"
                rows={3}
                placeholder="Entrez le contenu..."
                value={customMsgContent}
                onChange={(e) => setCustomMsgContent(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={!selectedStudentId}
              className={`w-full flex items-center justify-center gap-1.5 text-white font-bold text-xs py-3 rounded-xl transition cursor-pointer ${
                activeChannel === 'SMS' ? 'bg-sky-600 hover:bg-sky-700' : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Diffuser l'alerte au Parent</span>
            </button>
          </form>

          {/* Message logs list Column */}
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase tracking-wider">
              Historique des transmissions (Kindu Telecom logs)
            </span>

            <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
              {smsLogs.map((log) => (
                <div key={log.id} className="p-3 bg-gray-50 border border-gray-150 rounded-xl relative">
                  <div className="flex justify-between items-center text-[9px] font-bold font-mono text-gray-400 border-b pb-1 mb-1.5">
                    <span className="text-gray-600 font-sans">{log.parentPhone}</span>
                    <span className="bg-slate-200 text-slate-700 px-1 py-0.2 rounded-sm uppercase">
                      {log.channel}
                    </span>
                  </div>

                  <strong className="text-[10.5px] font-black text-slate-900 block font-sans">
                    Parent : {log.parentName}
                  </strong>
                  
                  <p className="text-[10.5px] text-slate-650 leading-relaxed font-sans mt-1 italic">
                    "{log.content}"
                  </p>

                  <div className="flex justify-between items-center mt-2 pt-1 border-t-2 border-dashed border-gray-200">
                    <span className="text-[9px] text-gray-400 font-mono font-bold">Heure : {log.timestamp}</span>
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-sm inline-flex items-center gap-0.5 ${
                      log.status === 'Délivré' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-850'
                    }`}>
                      <CheckCheck className="w-3.5 h-3.5" />
                      {log.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
