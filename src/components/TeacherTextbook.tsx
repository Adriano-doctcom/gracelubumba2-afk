import React, { useState, useEffect } from 'react';
import { Course } from '../types';
import { BookOpen, Calendar, Clock, Plus, HelpCircle, Save, Trash2, Search, FileText } from 'lucide-react';

interface TeacherTextbookProps {
  myCourses: Course[];
  activeCourseId: string;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
}

export interface TextbookEntry {
  id: string;
  courseId: string;
  courseName: string;
  classLevel: string;
  date: string;
  durationHours: number;
  topic: string;
  objectives: string;
  homework: string;
}

export default function TeacherTextbook({ myCourses, activeCourseId, requestConfirm }: TeacherTextbookProps) {
  const [entries, setEntries] = useState<TextbookEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');

  // New Lesson form states
  const [submitting, setSubmitting] = useState(false);
  const [formCourseId, setFormCourseId] = useState(activeCourseId || myCourses[0]?.id || '');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formHours, setFormHours] = useState(2);
  const [formTopic, setFormTopic] = useState('');
  const [formObjectives, setFormObjectives] = useState('');
  const [formHomework, setFormHomework] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('gema_teacher_textbook_v1');
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Seed initial entries for realistic look
      const course = myCourses[0];
      if (course) {
        const seed: TextbookEntry[] = [
          {
            id: 'txt-seed-1',
            courseId: course.id,
            courseName: course.name,
            classLevel: course.classLevel,
            date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            durationHours: 2,
            topic: 'Introduction au syllabus provincial d\'études',
            objectives: 'Présenter la méthodologie d\'évaluation GEMA, les coefficients et le calendrier trimestriel de la RDC.',
            homework: 'Recherche : Différences fondamentales entre la pédagogie générale et les sciences humaines.'
          }
        ];
        setEntries(seed);
        localStorage.setItem('gema_teacher_textbook_v1', JSON.stringify(seed));
      }
    }
  }, [myCourses]);

  // Sync active course id with form if selected course changes
  useEffect(() => {
    if (activeCourseId) {
      setFormCourseId(activeCourseId);
    }
  }, [activeCourseId]);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTopic || !formCourseId) return;

    setSubmitting(true);
    const chosenCourse = myCourses.find(c => c.id === formCourseId);
    if (!chosenCourse) return;

    const newLog: TextbookEntry = {
      id: `txt-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      courseId: formCourseId,
      courseName: chosenCourse.name,
      classLevel: chosenCourse.classLevel,
      date: formDate,
      durationHours: formHours,
      topic: formTopic,
      objectives: formObjectives,
      homework: formHomework
    };

    const updated = [newLog, ...entries];
    setEntries(updated);
    localStorage.setItem('gema_teacher_textbook_v1', JSON.stringify(updated));

    // Clear form
    setFormTopic('');
    setFormObjectives('');
    setFormHomework('');
    setSubmitting(false);
    setSuccessMsg('✓ Séance de cours enregistrée avec succès dans le cahier de texte !');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDeleteEntry = (id: string) => {
    const entry = entries.find(ent => ent.id === id);
    const topicName = entry ? entry.topic : "Séance de cours";

    const performDelete = () => {
      const updated = entries.filter((ent) => ent.id !== id);
      setEntries(updated);
      localStorage.setItem('gema_teacher_textbook_v1', JSON.stringify(updated));
    };

    if (requestConfirm) {
      requestConfirm(
        "Suppression de Séance de Cours",
        "Voulez-vous vraiment supprimer cette leçon enregistrée dans votre cahier de texte ?",
        topicName,
        "LEÇON CAHIER DE TEXTE",
        performDelete
      );
    } else if (confirm("Voulez-vous vraiment supprimer cette leçon du cahier de texte ?")) {
      performDelete();
    }
  };

  // Filter criteria
  const filteredEntries = entries.filter(ent => {
    const matchSearch = ent.topic.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        ent.objectives.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCourse = selectedCourseFilter === 'ALL' ? true : ent.courseId === selectedCourseFilter;
    return matchSearch && matchCourse;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Form column */}
      <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs space-y-4 lg:col-span-1 h-fit">
        <div>
          <h2 className="text-sm font-black text-gray-900 uppercase flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-600" />
            <span>Inscrire une Séance</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Saisie chronologique du déroulement des enseignements.</p>
        </div>

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-lg font-bold">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleAddEntry} className="space-y-4 text-xs font-semibold">
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-400 block font-mono">Cours concerné *</label>
            <select
              required
              className="w-full bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
              value={formCourseId}
              onChange={(e) => setFormCourseId(e.target.value)}
            >
              <option value="" disabled>Sélectionner le cours...</option>
              {myCourses.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.classLevel})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-gray-400 block font-mono">Date de séance *</label>
              <input
                type="date"
                required
                className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-gray-400 block font-mono">Volume Horaire *</label>
              <select
                className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                value={formHours}
                onChange={(e) => setFormHours(parseInt(e.target.value) || 2)}
              >
                <option value="1">1 Heure</option>
                <option value="2">2 Heures</option>
                <option value="3">3 Heures</option>
                <option value="4">4 Heures (Double)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-400 block font-mono">Sujet / Thème de la leçon *</label>
            <input
              type="text"
              required
              placeholder="Ex: Équations quadratiques au second degré"
              className="w-full bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
              value={formTopic}
              onChange={(e) => setFormTopic(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-400 block font-mono">Objectifs Pédagogiques (Optionnel)</label>
            <textarea
              placeholder="Décrire ce que l'élève saura faire à la suite du cours..."
              rows={2}
              className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
              value={formObjectives}
              onChange={(e) => setFormObjectives(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-gray-400 block font-mono">Tâches à domicile / Devoir d'apprentissage</label>
            <textarea
              placeholder="Ex: Résoudre exercices 3, 4 et 5 page 92 de l'ouvrage scolaire..."
              rows={2}
              className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
              value={formHomework}
              onChange={(e) => setFormHomework(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer dans le Cahier de texte</span>
          </button>
        </form>
      </div>

      {/* List and Log book column */}
      <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-xs lg:col-span-2 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b pb-4">
          <div>
            <h2 className="text-sm font-black text-gray-900 uppercase flex items-center gap-1.5">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <span>Cahier de texte numérique</span>
            </h2>
            <p className="text-xs text-gray-500">Registre d'activités pédagogiques et progression des matières.</p>
          </div>

          {/* Quick filtration selectors */}
          <div className="flex gap-2 w-full md:w-auto">
            <select
              className="bg-white border rounded-lg text-xs p-1.5 font-bold focus:outline-none"
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
            >
              <option value="ALL">Tous vos Cours</option>
              {myCourses.map(c => (
                <option value={c.id} key={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-450" />
          <input
            type="text"
            placeholder="Rechercher par sujet ou objectif pédagogique..."
            className="w-full bg-gray-50 border p-2 pl-9 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Content list */}
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {filteredEntries.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed rounded-2xl text-gray-400 text-xs">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              Aucun cours ou chapitre n'est inscrit correspondant aux critères.
            </div>
          ) : (
            filteredEntries.map((log) => (
              <div key={log.id} className="p-4 rounded-xl border border-gray-150 hover:bg-slate-50/40 transition flex gap-3 relative group">
                <div className="flex flex-col items-center justify-center p-2 bg-emerald-50 text-emerald-800 rounded-lg h-14 w-14 shrink-0 shadow-2xs">
                  <span className="text-[9px] uppercase font-bold font-mono text-emerald-600">
                    {new Date(log.date).toLocaleString('fr-FR', { month: 'short' }).replace('.', '')}
                  </span>
                  <strong className="text-base font-black font-mono leading-none">
                    {new Date(log.date).getDate()}
                  </strong>
                </div>

                <div className="space-y-1.5 flex-1 select-text">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded-sm font-bold font-mono">
                      {log.courseName}
                    </span>
                    <span className="bg-gray-100 text-gray-600 text-[9px] px-1.5 py-0.5 rounded-sm font-bold font-mono">
                      {log.classLevel}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1 ml-auto">
                      <Clock className="w-3.5 h-3.5" />
                      {log.durationHours} H
                    </span>
                  </div>

                  <h3 className="text-xs font-black text-slate-900 font-sans mt-1">
                    📖 Thème : {log.topic}
                  </h3>

                  {log.objectives && (
                    <p className="text-[11px] text-slate-600 leading-relaxed font-sans bg-gray-50/70 p-2 rounded-lg border border-gray-100">
                      💡 <strong>Objectifs :</strong> {log.objectives}
                    </p>
                  )}

                  {log.homework && (
                    <div className="text-[11px] text-amber-900 leading-relaxed bg-amber-50/50 p-2 rounded-lg border border-amber-100 font-sans">
                      📝 <strong>Devoir :</strong> {log.homework}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteEntry(log.id)}
                  className="absolute top-2.5 right-2.5 text-rose-500 hover:text-rose-700 opacity-0 group-hover:opacity-100 transition p-1 cursor-pointer"
                  title="Supprimer la leçon"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
