import React, { useState } from 'react';
import { School, Student, Course, SchoolFeeConfig, FinancialTransaction, Personnel, ModificationLog, SalaryCategoryConfig, SalaryPayment, getSchoolClasses, OnlineRegistration } from '../types';
import { 
  DollarSign, Receipt, TrendingUp, TrendingDown, Plus, 
  CreditCard, FileText, CheckCircle2, User, Filter, AlertTriangle, Trash2, Printer, Sparkles,
  Calendar, Search, Download, Check, X, Users, Lock, ShieldCheck, Undo
} from 'lucide-react';
import PersonnelProfileEditor from './PersonnelProfileEditor';

interface DashboardFinanceProps {
  currentSchoolId: string;
  schools: School[];
  students: Student[];
  courses?: Course[];
  feeConfigs: SchoolFeeConfig[];
  transactions: FinancialTransaction[];
  onUpdateFeeConfigs: (configs: SchoolFeeConfig[]) => void;
  onUpdateTransactions: (transactions: FinancialTransaction[]) => void;
  currentPersonnelId?: string;
  personnel?: Personnel[];
  onUpdatePersonnel?: (updatedList: Personnel[]) => void;
  modificationLogs?: ModificationLog[];
  onAddModificationLog?: (log: ModificationLog) => void;
  salaryConfigs?: SalaryCategoryConfig[];
  salaryPayments?: SalaryPayment[];
  onUpdateSalaryConfigs?: (configs: SalaryCategoryConfig[]) => void;
  onUpdateSalaryPayments?: (payments: SalaryPayment[]) => void;
  requestConfirm?: (title: string, message: string, itemName: string, itemTypeLabel: string, onConfirm: () => void) => void;
  registrations?: OnlineRegistration[];
  onUpdateRegistrations?: (registrations: OnlineRegistration[]) => void;
}

export default function DashboardFinance({
  currentSchoolId,
  schools,
  students,
  courses = [],
  feeConfigs,
  transactions,
  onUpdateFeeConfigs,
  onUpdateTransactions,
  currentPersonnelId = '',
  personnel = [],
  onUpdatePersonnel = () => {},
  modificationLogs = [],
  onAddModificationLog,
  salaryConfigs = [],
  salaryPayments = [],
  onUpdateSalaryConfigs = () => {},
  onUpdateSalaryPayments = () => {},
  requestConfirm,
  registrations = [],
  onUpdateRegistrations = () => {}
}: DashboardFinanceProps) {
  const mySchool = schools.find(s => s.id === currentSchoolId) || schools[0];
  const currentUserObj = personnel.find(p => p.id === currentPersonnelId);
  const userRole = currentUserObj?.role || 'FINANCIER';
  
  // Decide active tab based on role: if not financier, default to suivi or dashboard
  const [financeTab, setFinanceTab] = useState<'recettes' | 'frais' | 'depenses' | 'debiteurs' | 'profil' | 'suivi_eleves' | 'salaires' | 'corbeille' | 'validation_inscriptions'>(
    userRole === 'FINANCIER' ? 'recettes' : 'suivi_eleves'
  );

  const [regSearchQuery, setRegSearchQuery] = useState<string>('');
  const [regClassFilter, setRegClassFilter] = useState<string>('ALL');

  // New Transaction Form
  const [showAddTx, setShowAddTx] = useState(false);
  
  // Salary Payment states
  const [payPersonnelId, setPayPersonnelId] = useState('');
  const [payCategory, setPayCategory] = useState<'Etranger' | 'Gradué' | 'Licencié' | string>('Gradué');
  const [payBase, setPayBase] = useState<number>(350);
  const [paySupp, setPaySupp] = useState<number>(0);
  const [payGratif, setPayGratif] = useState<number>(0);
  const [payAdvantage, setPayAdvantage] = useState<number>(0);
  const [payQpo, setPayQpo] = useState<number>(21); // ~6% QPO de 350
  const [payIpr, setPayIpr] = useState<number>(15); // IPR standard
  const [payAdvance, setPayAdvance] = useState<number>(0);
  const [payEmployerSig, setPayEmployerSig] = useState('Le Préfet de Discipline / Directeur');
  const [payEmployeeSig, setPayEmployeeSig] = useState('');
  const [editCategorySalaries, setEditCategorySalaries] = useState<Record<string, number>>({
    Etranger: 800,
    Gradué: 350,
    Licencié: 500
  });
  const [txType, setTxType] = useState<'RECETTE' | 'DEPENSE'>('RECETTE');
  const [txStudentId, setTxStudentId] = useState(students.filter(s => s.schoolId === mySchool.id)[0]?.id || '');
  const [txFeeType, setTxFeeType] = useState<string>('Minerval');
  const [txAmount, setTxAmount] = useState(80);
  const [txEmitter, setTxEmitter] = useState('');
  const [txStatus, setTxStatus] = useState<'Payé' | 'Acompte' | 'En attente'>('Payé');
  const [txDate, setTxDate] = useState('2026-06-12');
  const [txTranche, setTxTranche] = useState<'1ère' | '2ème' | '3ème' | 'Aucune'>('1ère');
  const [txMonth, setTxMonth] = useState<string>('Septembre');
  const [txApproved, setTxApproved] = useState<boolean>(true);
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [showStudentSuggestions, setShowStudentSuggestions] = useState<boolean>(false);
  const [exchangeRate, setExchangeRate] = useState<number>(2800); // Taux de conversion par défaut : 1 USD = 2800 CDF
  const [showRateModal, setShowRateModal] = useState<boolean>(false);
  const [tempRate, setTempRate] = useState<string>('2800');
  const [txAmountCDF, setTxAmountCDF] = useState<string>((80 * 2800).toString());
  const [confAmountCDF, setConfAmountCDF] = useState<string>((50 * 2800).toString());
  const [payBaseCDF, setPayBaseCDF] = useState<string>((350 * 2800).toString());
  const [paySuppCDF, setPaySuppCDF] = useState<string>('0');
  const [payGratifCDF, setPayGratifCDF] = useState<string>('0');
  const [payAdvantageCDF, setPayAdvantageCDF] = useState<string>('0');
  const [payQpoCDF, setPayQpoCDF] = useState<string>((21 * 2800).toString());
  const [payIprCDF, setPayIprCDF] = useState<string>((15 * 2800).toString());
  const [payAdvanceCDF, setPayAdvanceCDF] = useState<string>('0');
  const [editCategorySalariesCDF, setEditCategorySalariesCDF] = useState<Record<string, string>>({
    Etranger: (800 * 2800).toString(),
    Licencié: (500 * 2800).toString(),
    Gradué: (350 * 2800).toString()
  });

  // Advanced Filter states
  const [filterTranche, setFilterTranche] = useState<string>('ALL');
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterApproval, setFilterApproval] = useState<string>('ALL');

  // Tracking / Supervision filters for paid students
  const [supClassFilter, setSupClassFilter] = useState<string>('ALL');
  const [supOptionFilter, setSupOptionFilter] = useState<string>('ALL');
  const [supFeeTypeFilter, setSupFeeTypeFilter] = useState<string>('ALL');
  const [supTrancheFilter, setSupTrancheFilter] = useState<string>('ALL');
  const [supMonthFilter, setSupMonthFilter] = useState<string>('ALL');
  const [supDateFilter, setSupDateFilter] = useState<string>('');
  const [supSearchQuery, setSupSearchQuery] = useState<string>('');
  const [supPaidStatusFilter, setSupPaidStatusFilter] = useState<string>('ALL');
  const [agentSearchQuery, setAgentSearchQuery] = useState<string>('');
  const [showSalaryConfigModal, setShowSalaryConfigModal] = useState<boolean>(false);

  // New Fee Config Form
  const [showAddConfig, setShowAddConfig] = useState(false);
  const [confType, setConfType] = useState<string>('Minerval');
  const [confAmount, setConfAmount] = useState(50);

  // Active state filter
  const [selectedReceipt, setSelectedReceipt] = useState<FinancialTransaction | null>(null);
  const [selectedBatchTransactions, setSelectedBatchTransactions] = useState<string[]>([]);
  const [printerProfile, setPrinterProfile] = useState<'standard' | 'pos'>(() => {
    try {
      return (localStorage.getItem('gema_printer_profile') as 'standard' | 'pos') || 'standard';
    } catch {
      return 'standard';
    }
  });

  const handleSetPrinterProfile = (profile: 'standard' | 'pos') => {
    setPrinterProfile(profile);
    try {
      localStorage.setItem('gema_printer_profile', profile);
    } catch (e) {
      console.warn("Storage restricted or disabled:", e);
    }
  };

  // Advanced Period and Category filter states
  const [filterPeriod, setFilterPeriod] = useState<'ALL' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual'>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<'ALL' | 'RECETTE' | 'DEPENSE'>('ALL');
  const [showFiltreReportModal, setShowFiltreReportModal] = useState(false);

  // Filter scopes
  const myStudents = students.filter(s => s.schoolId === mySchool.id);
  const myConfigs = feeConfigs.filter(f => f.schoolId === mySchool.id && !f.isDeleted);

  React.useEffect(() => {
    const etranger = salaryConfigs && salaryConfigs.length > 0 ? (salaryConfigs.find(c => c.category === 'Etranger')?.amount ?? 800) : 800;
    const licencie = salaryConfigs && salaryConfigs.length > 0 ? (salaryConfigs.find(c => c.category === 'Licencié')?.amount ?? 500) : 500;
    const gradue = salaryConfigs && salaryConfigs.length > 0 ? (salaryConfigs.find(c => c.category === 'Gradué')?.amount ?? 350) : 350;
    
    setEditCategorySalaries({
      Etranger: etranger,
      Licencié: licencie,
      Gradué: gradue
    });
    setEditCategorySalariesCDF({
      Etranger: Math.round(etranger * exchangeRate).toString(),
      Licencié: Math.round(licencie * exchangeRate).toString(),
      Gradué: Math.round(gradue * exchangeRate).toString()
    });
  }, [salaryConfigs, exchangeRate]);
  const myTransactions = transactions.filter(t => t.schoolId === mySchool.id && !t.isDeleted);

  // Date period evaluation helper (reference date: '2026-06-12')
  const isWithinPeriod = (dateStr: string, period: string) => {
    if (period === 'ALL') return true;
    if (period === 'daily') return dateStr === '2026-06-12';
    
    const txDate = new Date(dateStr);
    const today = new Date('2026-06-12');
    const diffTime = today.getTime() - txDate.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    
    if (period === 'weekly') return diffDays >= 0 && diffDays <= 7;
    if (period === 'monthly') return diffDays >= 0 && diffDays <= 30;
    if (period === 'quarterly') return diffDays >= 0 && diffDays <= 90;
    if (period === 'annual') return dateStr.startsWith('2026') || (diffDays >= 0 && diffDays <= 365);
    return true;
  };

  // Dynamically compute filtered transactions list based on period and category (for stats comparison)
  const filteredTransactionsForStats = myTransactions.filter(t => {
    const matchCategory = filterCategory === 'ALL' || t.feeType.toLowerCase() === filterCategory.toLowerCase();
    const matchPeriod = isWithinPeriod(t.date, filterPeriod);
    return matchCategory && matchPeriod;
  });

  // Calculate stats for the filtered subset
  const filteredRecettesObj = filteredTransactionsForStats.filter(t => t.type === 'RECETTE');
  const filteredRecettesCount = filteredRecettesObj.length;
  const filteredRecettesSum = filteredRecettesObj.reduce((acc, t) => acc + t.amount, 0);

  const filteredDepensesObj = filteredTransactionsForStats.filter(t => t.type === 'DEPENSE');
  const filteredDepensesCount = filteredDepensesObj.length;
  const filteredDepensesSum = filteredDepensesObj.reduce((acc, t) => acc + t.amount, 0);

  const filteredBalance = parseFloat((filteredRecettesSum - filteredDepensesSum).toFixed(1));

  // Dynamic distribution of expenses and income by category
  const categoriesList = ['Don', 'Inscription', 'Minerval', 'Technique', 'Bulletin', 'Examen', 'Solidarité', 'Kit Uniforme', 'Riz', 'TENAFEP', 'TENASOSP', 'Dissertation', "Examen d'Etat"];
  const categoryBreakdown = categoriesList.map(cat => {
    const subset = filteredTransactionsForStats.filter(t => t.feeType.toLowerCase() === cat.toLowerCase());
    const recettesArr = subset.filter(t => t.type === 'RECETTE');
    const depensesArr = subset.filter(t => t.type === 'DEPENSE');
    const totalRecettes = recettesArr.reduce((sum, t) => sum + t.amount, 0);
    const totalDepenses = depensesArr.reduce((sum, t) => sum + t.amount, 0);
    return {
      category: cat,
      recettes: totalRecettes,
      depenses: totalDepenses,
      solde: totalRecettes - totalDepenses,
      count: subset.length
    };
  }).filter(item => item.count > 0);

  // Dynamically compute filtered transactions list (for actual table view and report contents)
  const filteredTransactions = myTransactions.filter(t => {
    const matchCategory = filterCategory === 'ALL' || t.feeType.toLowerCase() === filterCategory.toLowerCase();
    const matchPeriod = isWithinPeriod(t.date, filterPeriod);
    const matchType = filterType === 'ALL' || t.type === filterType;
    const matchTranche = filterTranche === 'ALL' || t.tranche === filterTranche;
    const matchMonth = filterMonth === 'ALL' || t.mois === filterMonth;
    const matchApproval = filterApproval === 'ALL' ||
      (filterApproval === 'APPROVED' && t.approbationFinancier === true) ||
      (filterApproval === 'PENDING' && (t.approbationFinancier === false || t.approbationFinancier === undefined));
    return matchCategory && matchPeriod && matchType && matchTranche && matchMonth && matchApproval;
  });

  // Compute daily, monthly, balance metrics
  const todayStr = '2026-06-12';
  const dailyRecettes = myTransactions
    .filter(t => t.type === 'RECETTE' && t.date === todayStr)
    .reduce((acc, t) => acc + t.amount, 0);

  const monthlyRecettes = myTransactions
    .filter(t => t.type === 'RECETTE') // All mock or current month
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = myTransactions
    .filter(t => t.type === 'DEPENSE')
    .reduce((acc, t) => acc + t.amount, 0);

  const soldeDisponible = parseFloat((monthlyRecettes - totalExpenses).toFixed(1));

  // Determine which student paid what (Debtors list)
  // Standard required is Inscription (15) & Minerval (80)
  const minervalConfig = myConfigs.find(c => c.type === 'Minerval')?.amount || 80;
  const debtorStudents = myStudents.map(student => {
    const paidMinerval = myTransactions
      .filter(t => t.studentId === student.id && t.feeType === 'Minerval')
      .reduce((acc, t) => acc + t.amount, 0);
    
    const resteDeDu = minervalConfig - paidMinerval;
    return {
      student,
      paidMinerval,
      resteDeDu,
      isDebtor: resteDeDu > 0
    };
  }).filter(item => item.isDebtor);

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const student = myStudents.find(s => s.id === txStudentId);
    
    // Auto increment receipt number
    const serial = (myTransactions.length + 1).toString().padStart(4, '0');
    const rNum = txType === 'RECETTE' ? `REC-2026-${serial}` : `DEP-2026-${serial}`;

    const newTx: FinancialTransaction = {
      id: 'tx-' + Date.now(),
      schoolId: mySchool.id,
      studentId: txType === 'RECETTE' ? txStudentId : undefined,
      type: txType,
      feeType: txFeeType as any,
      amount: txAmount,
      date: txDate,
      timestamp: `${txDate} 10:00`,
      emitter: txType === 'RECETTE' ? (txEmitter || (student ? `${student.lastName} ${student.firstName} (Parent)` : 'Tuteur')) : txEmitter || 'Prestataire',
      receiver: 'Responsable Financier GEMA',
      receiptNumber: rNum,
      status: txStatus,
      tranche: txType === 'RECETTE' ? txTranche : undefined,
      mois: txType === 'RECETTE' ? txMonth : undefined,
      approbationFinancier: txApproved
    };

    onUpdateTransactions([newTx, ...transactions]);
    setShowAddTx(false);
    setSelectedReceipt(newTx); // show printable receipt immediately
  };

  const handleCreateConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (myConfigs.find(c => c.type === confType)) {
      alert('Ces frais scolaires sont déjà configurés ! Modifiez l\'autre configuration.');
      return;
    }
    const newConfig: SchoolFeeConfig = {
      id: 'fc-' + Date.now(),
      schoolId: mySchool.id,
      type: confType,
      amount: confAmount
    };
    onUpdateFeeConfigs([newConfig, ...feeConfigs]);
    setShowAddConfig(false);
  };

  const handleDeleteConfig = (id: string) => {
    const config = feeConfigs.find(f => f.id === id);
    const itemName = config ? `Frais ${config.type} : ${config.amount} USD` : "Configuration de frais";

    const performDelete = () => {
      onUpdateFeeConfigs(feeConfigs.map(f => f.id === id ? { ...f, isDeleted: true, deletedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) } : f));
    };

    if (requestConfirm) {
      requestConfirm(
        "Mise à la Corbeille Financière",
        "Voulez-vous envoyer cette configuration aux archives de la corbeille financière de l'école ?",
        itemName,
        "CONFIGURATION FRAIS",
        performDelete
      );
    } else if (confirm('Voulez-vous envoyer cette configuration aux archives de la corbeille financière ?')) {
      performDelete();
    }
  };

  const handleDeleteTx = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    const itemName = tx ? `Transaction ${tx.description} : ${tx.amount} USD` : "Enregistrement comptable";

    const performDelete = () => {
      onUpdateTransactions(transactions.map(t => t.id === id ? { ...t, isDeleted: true, deletedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) } : t));
    };

    if (requestConfirm) {
      requestConfirm(
        "Mise à la Corbeille Financière",
        "Voulez-vous envoyer cet enregistrement comptable aux archives de la corbeille financière de l'école ?",
        itemName,
        "TRANSACTION COMPTABLE",
        performDelete
      );
    } else if (confirm('Voulez-vous envoyer cet enregistrement comptable aux archives de la corbeille financière ?')) {
      performDelete();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header section with Taux de Change Settings */}
      <div className="bg-white p-4 rounded-2xl border border-gray-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
            <span className="p-1 rounded bg-blue-50 text-blue-600">🏦</span>
            Espace de Saisie Financière en Francs Congolais (FC)
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Saisissez vos transactions et configurations en FC. Elles sont automatiquement converties en USD dans le registre.
          </p>
        </div>
        <div className="bg-blue-50/50 border border-blue-100 p-2.5 rounded-xl flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono font-bold text-blue-800 uppercase">Taux Dollar :</span>
            <div className="flex items-center gap-1 bg-white border border-blue-200 rounded-lg px-2 py-1 shadow-2xs">
              <span className="text-[10px] font-bold text-gray-500">1 USD =</span>
              <span className="text-xs font-black font-mono text-blue-900 px-1">{exchangeRate.toLocaleString()}</span>
              <span className="text-[10px] font-bold text-blue-800 font-mono">FC</span>
            </div>
          </div>

          {/* Explicit button to edit the rate */}
          <button
            type="button"
            id="btn-modify-exchange-rate"
            onClick={() => {
              setTempRate(exchangeRate.toString());
              setShowRateModal(true);
            }}
            className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition shadow-xs cursor-pointer select-none"
          >
            ⚙️ Modifier le taux
          </button>

          {/* Preset Buttons for quick adjustment */}
          <div className="flex gap-1">
            {[2500, 2800, 2850].map(rate => (
              <button
                key={rate}
                id={`btn-set-rate-${rate}`}
                type="button"
                onClick={() => {
                  setExchangeRate(rate);
                  setTxAmountCDF(Math.round(txAmount * rate).toString());
                  setConfAmountCDF(Math.round(confAmount * rate).toString());
                  setPayBaseCDF(Math.round(payBase * rate).toString());
                  setPaySuppCDF(Math.round(paySupp * rate).toString());
                  setPayGratifCDF(Math.round(payGratif * rate).toString());
                  setPayAdvantageCDF(Math.round(payAdvantage * rate).toString());
                  setPayQpoCDF(Math.round(payQpo * rate).toString());
                  setPayIprCDF(Math.round(payIpr * rate).toString());
                  setPayAdvanceCDF(Math.round(payAdvance * rate).toString());
                  setEditCategorySalariesCDF({
                    Etranger: Math.round(editCategorySalaries.Etranger * rate).toString(),
                    Licencié: Math.round(editCategorySalaries.Licencié * rate).toString(),
                    Gradué: Math.round(editCategorySalaries.Gradué * rate).toString()
                  });
                }}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition cursor-pointer ${
                  exchangeRate === rate
                    ? 'bg-blue-100 text-blue-800 border-blue-300'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {rate}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Modal for Dollar Exchange Rate Change */}
      {showRateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-gray-150 p-5 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                <span className="p-1 rounded bg-blue-50 text-blue-600">💵</span>
                Modification du Taux de Change Dollar
              </h3>
              <button 
                type="button" 
                onClick={() => setShowRateModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Définissez le taux officiel du Franc Congolais (FC) pour un Dollar Américain (USD). Les calculs de salaires et de frais seront ajustés.
              </p>
              
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono font-bold text-gray-400 uppercase block">Nouveau Taux (1 USD = ? FC)</label>
                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full focus-within:ring-1 focus-within:ring-blue-500 focus-within:bg-white focus-within:border-blue-500 transition">
                  <span className="text-xs font-bold text-gray-400">1 USD =</span>
                  <input
                    type="number"
                    required
                    min={1}
                    className="w-full text-xs font-black font-mono text-gray-900 focus:outline-none bg-transparent text-right"
                    value={tempRate}
                    onChange={(e) => setTempRate(e.target.value)}
                  />
                  <span className="text-xs font-bold text-blue-800 font-mono pl-1">FC</span>
                </div>
              </div>

              {/* Quick presets inside the modal */}
              <div className="space-y-1.5">
                <span className="text-[9px] font-bold text-gray-400 uppercase font-mono block">Raccourcis de taux :</span>
                <div className="flex gap-2">
                  {[2500, 2750, 2800, 2850, 2900].map(rate => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setTempRate(rate.toString())}
                      className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                        tempRate === rate.toString()
                          ? 'bg-blue-50 text-blue-700 border-blue-300'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {rate}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowRateModal(false)}
                className="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-lg transition"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  const newRate = parseInt(tempRate) || 2800;
                  setExchangeRate(newRate);
                  
                  // Update all CDF inputs reactively based on current USD values
                  setTxAmountCDF(Math.round(txAmount * newRate).toString());
                  setConfAmountCDF(Math.round(confAmount * newRate).toString());
                  setPayBaseCDF(Math.round(payBase * newRate).toString());
                  setPaySuppCDF(Math.round(paySupp * newRate).toString());
                  setPayGratifCDF(Math.round(payGratif * newRate).toString());
                  setPayAdvantageCDF(Math.round(payAdvantage * newRate).toString());
                  setPayQpoCDF(Math.round(payQpo * newRate).toString());
                  setPayIprCDF(Math.round(payIpr * newRate).toString());
                  setPayAdvanceCDF(Math.round(payAdvance * newRate).toString());
                  setEditCategorySalariesCDF({
                    Etranger: Math.round(editCategorySalaries.Etranger * newRate).toString(),
                    Licencié: Math.round(editCategorySalaries.Licencié * newRate).toString(),
                    Gradué: Math.round(editCategorySalaries.Gradué * newRate).toString()
                  });
                  
                  setShowRateModal(false);
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-xs"
              >
                Appliquer le taux
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Financial Overview Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase">Recettes du Jour (12 Juin)</span>
            <p className="text-xl font-bold font-sans text-emerald-950 mt-1">${dailyRecettes} USD</p>
            <span className="text-[9px] text-emerald-600 block mt-1">Flux de caisse net</span>
          </div>
          <TrendingUp className="w-8 h-8 text-emerald-600/20" />
        </div>

        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold text-blue-800 uppercase">Solde Disponible en Caisse</span>
            <p className="text-xl font-bold font-sans text-blue-950 mt-1">${soldeDisponible} USD</p>
            <span className="text-[9px] text-blue-600 block mt-1">Flux après dépenses enregistrées</span>
          </div>
          <DollarSign className="w-8 h-8 text-blue-600/20" />
        </div>

        <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold text-amber-800 uppercase">Total Dépenses Établissement</span>
            <p className="text-xl font-bold font-sans text-amber-950 mt-1">${totalExpenses} USD</p>
            <span className="text-[9px] text-amber-600 block mt-1">Salaires et fonctionnement</span>
          </div>
          <TrendingDown className="w-8 h-8 text-amber-600/20" />
        </div>

        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold text-red-800 uppercase">Élèves en Retard de Paiement</span>
            <p className="text-xl font-bold font-sans text-red-950 mt-1">{debtorStudents.length} Élèves</p>
            <span className="text-[9px] text-red-600 block mt-1">Par rapport au Minerval (${minervalConfig})</span>
          </div>
          <AlertTriangle className="w-8 h-8 text-red-600/20" />
        </div>
      </div>

      {/* Advanced Filtering Control Panel */}
      <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Filtres de Trésorerie Avancés</h3>
              <p className="text-[11px] text-gray-400">Rapports financiers par période temporelle, nature de flux et catégorie de frais d'études</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            {(filterPeriod !== 'ALL' || filterCategory !== 'ALL' || filterType !== 'ALL') && (
              <button
                id="btn-clear-filters"
                onClick={() => {
                  setFilterPeriod('ALL');
                  setFilterCategory('ALL');
                  setFilterType('ALL');
                }}
                className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50/75 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
              >
                Effacer les filtres
              </button>
            )}
            <button
              id="btn-generate-report-modal"
              onClick={() => setShowFiltreReportModal(true)}
              className="flex items-center gap-1 bg-purple-705 hover:bg-purple-800 text-white text-[10px] font-black px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Générer Rapport ({filteredTransactions.length} flux)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Period Filter Choice */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest block">Période du Rapport</span>
            <div className="grid grid-cols-3 gap-1 text-[10px]">
              {[
                { id: 'ALL', label: 'Toutes dates' },
                { id: 'daily', label: 'Quotidien' },
                { id: 'weekly', label: 'Hebdo' },
                { id: 'monthly', label: 'Mensuel' },
                { id: 'quarterly', label: 'Trimestre' },
                { id: 'annual', label: 'Annuel' },
              ].map(p => (
                <button
                  key={p.id}
                  id={`filter-period-${p.id}`}
                  type="button"
                  onClick={() => setFilterPeriod(p.id as any)}
                  className={`py-1.5 px-0.5 rounded-lg text-center transition font-bold border cursor-pointer ${
                    filterPeriod === p.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-750'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fee Category Filter Choice */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest block">Catégorie de Frais</span>
            <select
              id="select-filter-category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg p-2 text-xs font-bold text-gray-750 focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Toutes les catégories de frais</option>
              <option value="Don">Don</option>
              <option value="Inscription">Inscription</option>
              <option value="Frais d'Inscription">Frais d'Inscription</option>
              <option value="Minerval">Minerval</option>
              <option value="Technique">Technique</option>
              <option value="Bulletin">Bulletin</option>
              <option value="Examen">Examen</option>
              <option value="Solidarité">Solidarité</option>
              <option value="Kit Uniforme">Kit Uniforme</option>
              <option value="Riz">Riz</option>
              <option value="TENAFEP">TENAFEP</option>
              <option value="TENASOSP">TENASOSP</option>
              <option value="Dissertation">Dissertation</option>
              <option value="Examen d'Etat">Examen d'Etat</option>
            </select>
            {/* Quick-pill shortcuts */}
            <div className="flex flex-wrap gap-1 pt-1">
              {['Minerval', 'Bulletin', 'Examen', 'TENAFEP'].map(pill => (
                <button
                  key={pill}
                  id={`pill-filter-${pill}`}
                  type="button"
                  onClick={() => setFilterCategory(filterCategory === pill ? 'ALL' : pill)}
                  className={`text-[9px] px-2 py-0.5 rounded transition font-medium border cursor-pointer ${
                    filterCategory.toLowerCase() === pill.toLowerCase()
                      ? 'bg-purple-100 text-purple-800 border-purple-200 font-bold'
                      : 'bg-gray-50 border-gray-150 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>

          {/* Flow Type Filter Option */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest block font-bold">Nature du Flux de Caisse</span>
            <div className="grid grid-cols-3 gap-1 text-[10px]">
              {[
                { id: 'ALL', label: 'Tous flux' },
                { id: 'RECETTE', label: 'Recettes (+)' },
                { id: 'DEPENSE', label: 'Dépenses (-)' }
              ].map(t => (
                <button
                  key={t.id}
                  id={`filter-type-${t.id}`}
                  type="button"
                  onClick={() => setFilterType(t.id as any)}
                  className={`py-2 px-0.5 rounded-lg text-center transition font-bold border cursor-pointer ${
                    filterType === t.id
                      ? t.id === 'RECETTE' 
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : t.id === 'DEPENSE'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-slate-700 text-white border-slate-700 shadow-xs'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-750'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="text-[9.5px] text-gray-400 font-sans italic pt-0.5">
              Source active : {filterPeriod === 'daily' ? "Aujourd'hui (12 Juin 2026)" : 'Filtrage dynamique de la base GEMA'}
            </p>
          </div>

          {/* Real-time filtering outcomes card */}
          <div className="bg-slate-900 text-white p-3.5 rounded-xl flex flex-col justify-between space-y-2 border border-slate-850">
            <span className="text-[9px] font-mono font-bold text-blue-450 uppercase tracking-wider block">Solde Périodique Filtré</span>
            
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-slate-850/90 p-1.5 rounded-lg border border-slate-750">
                <span className="text-[8px] uppercase font-bold text-slate-400 tracking-wide block">Recettes ({filteredRecettesCount})</span>
                <span className="text-xs font-mono font-black text-emerald-400 font-bold">+${filteredRecettesSum}</span>
              </div>
              <div className="bg-slate-850/90 p-1.5 rounded-lg border border-slate-750">
                <span className="text-[8px] uppercase font-bold text-slate-400 tracking-wide block">Dépenses ({filteredDepensesCount})</span>
                <span className="text-xs font-mono font-black text-rose-450 font-bold">-${filteredDepensesSum}</span>
              </div>
            </div>
            
            {/* Visual ratio progress tracker */}
            {(() => {
              const pct = filteredRecettesSum > 0 ? Math.min(100, Math.round((filteredDepensesSum / filteredRecettesSum) * 100)) : 0;
              return (
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] text-slate-405 font-mono">
                    <span>Part des Recettes consommée:</span>
                    <span className={pct > 80 ? 'text-rose-400 font-bold' : 'text-blue-450 font-bold'}>{pct}%</span>
                  </div>
                  <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct > 80 ? 'bg-rose-500' : 'bg-blue-550'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-between items-center bg-slate-950 px-2 py-1 rounded-lg text-[10px] font-mono border border-slate-850">
              <span className="text-slate-400 text-[9px]">Solde Net :</span>
              <span className={`font-black ${filteredBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {filteredBalance >= 0 ? '+' : ''}${filteredBalance} USD
              </span>
            </div>
          </div>
        </div>

        {/* Category breakdown reports list */}
        {categoryBreakdown.length > 0 && (
          <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-2 no-print">
            <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider block">Répartition & Dotations par Catégories de Frais Scolaires ({categoryBreakdown.length})</span>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-[11px]">
              {categoryBreakdown.map(item => (
                <div key={item.category} className="bg-white p-3 rounded-xl border border-gray-150 flex flex-col justify-between hover:border-purple-305 hover:shadow-xs transition">
                  <span className="font-bold text-gray-850 truncate">{item.category}</span>
                  <div className="flex justify-between items-center mt-1 font-mono text-[10px]">
                    <span className="text-emerald-600 font-bold tracking-tight">+${item.recettes}</span>
                    <span className="text-rose-550 font-bold tracking-tight">-${item.depenses}</span>
                  </div>
                  <div className="border-t border-gray-100 pt-1 mt-1.5 flex justify-between items-center text-[9.5px] font-mono">
                    <span className="text-gray-400">Excédent:</span>
                    <span className={item.solde >= 0 ? 'text-emerald-600 font-bold' : 'text-rose-550 font-bold'}>
                      ${item.solde}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b gap-1 overflow-x-auto text-xs font-bold font-sans">
        {[
          { id: 'recettes', label: 'Recettes & Trésorerie', icon: TrendingUp },
          { id: 'validation_inscriptions', label: 'Validation d\'Inscriptions', icon: Users },
          { id: 'suivi_eleves', label: 'Suivi des Élèves en Règle', icon: CheckCircle2 },
          { id: 'frais', label: 'Types de Frais Scolaires', icon: CreditCard },
          { id: 'depenses', label: 'Saisir les Dépenses', icon: TrendingDown },
          { id: 'debiteurs', label: 'Registre des Débiteurs', icon: FileText },
          { id: 'salaires', label: 'Salaires & Paie', icon: ShieldCheck },
          ...(userRole !== 'FINANCIER' ? [{ id: 'corbeille', label: 'Corbeille Financière', icon: Trash2 }] : []),
          { id: 'profil', label: 'Mon Profil d\'Agent', icon: User }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setFinanceTab(tab.id as any)}
              className={`flex items-center gap-1.5 py-3 px-4 border-b-2 whitespace-nowrap cursor-pointer transition ${
                financeTab === tab.id
                  ? 'border-blue-600 text-blue-705'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Receipt details view modal */}
      {selectedReceipt && (() => {
        const receiptStudent = students.find(s => s.id === selectedReceipt.studentId);
        const equivalentCDF = Math.round(selectedReceipt.amount * exchangeRate);
        const isApproved = selectedReceipt.approbationFinancier !== false; // default true if not set
        
        return (
          <div className="bg-white border-2 border-indigo-150 p-6 rounded-3xl space-y-6 shadow-sm animate-in zoom-in-95 font-sans relative overflow-hidden">
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-600"></div>
            
            {/* Action Header */}
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[9px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded uppercase tracking-wider">Aperçu & Impression du Reçu</span>
                  <span className="text-[9px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded uppercase tracking-wider">Format 1/4 A4 Économique (4 copies par page)</span>
                </div>
                <h3 className="text-sm font-black text-slate-850 uppercase font-sans mt-0.5">Reçu de Caisse GEMA {selectedReceipt.receiptNumber}</h3>
              </div>
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Fermer l'aperçu
              </button>
            </div>

            {/* Options d'impression / Printer profile selection */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 text-blue-800 rounded-xl">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Configuration de l'Imprimante</h4>
                  <p className="text-[10px] text-slate-500">Sélectionnez le profil d'impression adapté à votre matériel de caisse.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSetPrinterProfile('standard')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    printerProfile === 'standard'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-250 hover:bg-slate-50'
                  }`}
                >
                  📄 Standard (Double A4)
                </button>
                <button
                  type="button"
                  onClick={() => handleSetPrinterProfile('pos')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    printerProfile === 'pos'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-250 hover:bg-slate-50'
                  }`}
                >
                  📟 POS Printer Driver V8.11 (80mm)
                </button>
              </div>
            </div>

            {/* Simulated Printed Ticket */}
            <div id="gema-printable-receipt" className="bg-white border rounded-2xl p-6 space-y-6 text-slate-800 relative">
              {/* Receipt school presentation */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={mySchool.logoUrl || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=120'}
                    alt="School Logo"
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-cover rounded-xl border bg-slate-50"
                  />
                  <div>
                    <h4 className="text-sm font-black text-slate-900 tracking-tight uppercase">{mySchool.name}</h4>
                    <p className="text-[10px] text-slate-500 font-semibold">{mySchool.address || 'Maniema, République Démocratique du Congo'}</p>
                    <p className="text-[9px] text-slate-400 font-mono">Tél: {mySchool.phone || '+243 Direct'} • Email: {mySchool.email || 'caisse@gema.cd'}</p>
                  </div>
                </div>

                <div className="text-right sm:text-right font-mono">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">Référence de Caisse :</span>
                  <strong className="text-xs text-blue-700 block">{selectedReceipt.receiptNumber}</strong>
                  <span className="text-[9px] text-slate-400 uppercase font-bold block mt-1">Date d'opération :</span>
                  <span className="text-[10px] font-bold block">{selectedReceipt.date}</span>
                </div>
              </div>

              {/* Central Information table */}
              <div className="border border-slate-150 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs divide-y divide-slate-150">
                  <thead className="bg-slate-50 text-[9px] font-mono font-bold text-slate-400 uppercase">
                    <tr>
                      <th className="p-2.5">Désignation</th>
                      <th className="p-2.5">Rubrique de paiement</th>
                      <th className="p-2.5">Détails Période</th>
                      <th className="p-2.5 text-right">Montant Brut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    <tr>
                      <td className="p-2.5">
                        <span className="text-[8px] text-slate-400 uppercase block font-bold">Élève Payeur</span>
                        <span className="font-extrabold text-slate-900">
                          {receiptStudent ? `${receiptStudent.lastName} ${receiptStudent.firstName}` : selectedReceipt.emitter || 'Élève GEMA'}
                        </span>
                        {receiptStudent && (
                          <span className="text-[10px] text-blue-700 font-bold block mt-0.5">
                            Classe: {receiptStudent.classLevel} | Matricule: {receiptStudent.matricule}
                          </span>
                        )}
                      </td>
                      <td className="p-2.5">
                        <span className="text-[8px] text-slate-400 uppercase block font-bold">Type de Frais</span>
                        <span className="font-bold text-slate-800">{selectedReceipt.feeType}</span>
                      </td>
                      <td className="p-2.5">
                        <span className="text-[8px] text-slate-400 uppercase block font-bold">Tranche & Mois</span>
                        <span className="font-semibold text-slate-700">
                          {selectedReceipt.tranche || 'Frais Global'} • {selectedReceipt.mois || 'Juillet'}
                        </span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-black text-slate-900">
                        ${selectedReceipt.amount.toFixed(2)} USD
                      </td>
                    </tr>
                    
                    {/* Currency Conversion Section */}
                    <tr className="bg-emerald-50/40">
                      <td colSpan={3} className="p-2.5 text-emerald-850">
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className="text-[9px] uppercase tracking-wider bg-emerald-100 px-1.5 py-0.5 rounded text-emerald-800 text-[8px]">CONVERSION CDF</span>
                          <span className="text-[10px]">Taux appliqué : 1 USD = {exchangeRate} FC</span>
                        </div>
                        <p className="text-[9px] text-emerald-600 mt-1 font-semibold italic">Technologie de conversion monétaire réglementée Maniema-RDC (GEMA-FX).</p>
                      </td>
                      <td className="p-2.5 text-right font-mono text-emerald-800 font-black">
                        {equivalentCDF.toLocaleString()} FC
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Bottom stamp approval section */}
              <div className="flex flex-col sm:flex-row justify-between items-center pt-4 border-t border-dashed gap-4 text-xs font-semibold">
                <div className="text-center sm:text-left">
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Bénéficiaire émetteur</span>
                  <p className="text-slate-850 font-black mt-1">{selectedReceipt.emitter || 'Le Parent/Consultant'}</p>
                  <p className="text-[9px] text-slate-400 font-mono italic">Signature pour acquit</p>
                </div>

                {/* Digital Stamp lookalike */}
                <div className="flex flex-col items-center">
                  <div className={`p-2.5 rounded-lg border-2 uppercase font-black text-[10px] tracking-widest text-center rotate-[-2deg] flex flex-col items-center justify-center ${
                    isApproved 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                      : 'border-amber-400 bg-amber-50 text-amber-700'
                  }`}>
                    <span className="text-[8px] font-bold">CAISSE COMPTABILITÉ GEMA</span>
                    <span>{isApproved ? '✓ APPROUVÉ' : '⌛ EN ATTENTE'}</span>
                    <span className="text-[8.5px] font-mono text-indigo-950 block mt-0.5">Financier: {isApproved ? 'Signé' : 'Non Signé'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Printing Action */}
            <div className="flex justify-end p-2 border-t pt-4">
              <button 
                onClick={() => {
                  // Mark as printed & lock transaction
                  const updatedTxs = transactions.map(t => 
                    t.id === selectedReceipt.id ? { ...t, isPrinted: true } : t
                  );
                  onUpdateTransactions(updatedTxs);
                  setSelectedReceipt({ ...selectedReceipt, isPrinted: true });

                  const printContents = document.getElementById('gema-printable-receipt')?.innerHTML;
                  if (printContents) {
                    const printWindow = window.open('', '_blank');
                    if (printWindow) {
                      if (printerProfile === 'pos') {
                        printWindow.document.write(`
                          <!DOCTYPE html>
                          <html>
                            <head>
                              <title>Impression Reçu ${selectedReceipt.receiptNumber}</title>
                              <!-- Tailwind Play CDN for parsing all dynamic arbitrary classes -->
                              <script src="https://cdn.tailwindcss.com"></script>
                              <script>
                                tailwind.config = {
                                  theme: {
                                    extend: {
                                      fontFamily: {
                                        sans: ['"Times New Roman"', 'Times', 'serif'],
                                        mono: ['"Times New Roman"', 'Times', 'serif'],
                                        serif: ['"Times New Roman"', 'Times', 'serif'],
                                      }
                                    }
                                  }
                                }
                              </script>
                              <style>
                                @media print {
                                  @page {
                                    size: auto;
                                    margin: 2mm 4mm 2mm 4mm;
                                  }
                                  body {
                                    margin: 0;
                                    padding: 0;
                                    background-color: #ffffff !important;
                                    -webkit-print-color-adjust: exact !important;
                                    print-color-adjust: exact !important;
                                  }
                                }
                                body {
                                  font-family: "Times New Roman", Times, serif !important;
                                  background-color: #ffffff;
                                }
                                * {
                                  font-family: "Times New Roman", Times, serif !important;
                                }
                                .pos-receipt {
                                  width: 76mm !important;
                                  padding: 6px !important;
                                  margin: 0 auto !important;
                                  box-sizing: border-box;
                                  background-color: #ffffff !important;
                                }
                                /* VERY READABLE WITH SIZE 11 FONT FOR POS PRINTER DRIVERS V8.11 */
                                .pos-receipt p, .pos-receipt span, .pos-receipt td, .pos-receipt th, .pos-receipt div {
                                  font-size: 11pt !important;
                                  line-height: 1.4 !important;
                                }
                                .pos-receipt h4 {
                                  font-size: 13pt !important;
                                  font-weight: bold !important;
                                  line-height: 1.4 !important;
                                  text-align: center !important;
                                }
                                .pos-receipt .text-xs {
                                  font-size: 11pt !important;
                                }
                                .pos-receipt .text-[10px] {
                                  font-size: 11pt !important;
                                }
                                .pos-receipt .text-[9px] {
                                  font-size: 11pt !important;
                                }
                                .pos-receipt .text-[8px] {
                                  font-size: 11pt !important;
                                }
                                /* Layout adjustments */
                                .pos-receipt .flex {
                                  display: flex !important;
                                  flex-direction: column !important;
                                  align-items: center !important;
                                  justify-content: center !important;
                                  text-align: center !important;
                                  gap: 6px !important;
                                }
                                .pos-receipt .flex-row {
                                  flex-direction: column !important;
                                }
                                .pos-receipt .sm\:flex-row {
                                  flex-direction: column !important;
                                }
                                .pos-receipt .justify-between {
                                  justify-content: center !important;
                                }
                                .pos-receipt .text-right {
                                  text-align: center !important;
                                }
                                .pos-receipt .sm\:text-right {
                                  text-align: center !important;
                                }
                                .pos-receipt .text-left {
                                  text-align: center !important;
                                }
                                /* Convert table to clear vertical items for thermal paper */
                                .pos-receipt table {
                                  display: block !important;
                                  width: 100% !important;
                                }
                                .pos-receipt thead {
                                  display: none !important;
                                }
                                .pos-receipt tbody {
                                  display: block !important;
                                  width: 100% !important;
                                }
                                .pos-receipt tr {
                                  display: block !important;
                                  width: 100% !important;
                                  border-bottom: 1px dashed #cbd5e1 !important;
                                  padding: 8px 0 !important;
                                }
                                .pos-receipt td {
                                  display: block !important;
                                  width: 100% !important;
                                  text-align: center !important;
                                  padding: 4px 0 !important;
                                }
                                /* Images and stamps size adjustments */
                                .pos-receipt img {
                                  width: 48px !important;
                                  height: 48px !important;
                                  margin: 0 auto 4px auto !important;
                                }
                                .pos-receipt .rotate-\[-2deg\] {
                                  transform: none !important;
                                }
                                .pos-receipt .rounded-3xl, .pos-receipt .rounded-2xl, .pos-receipt .rounded-xl {
                                  border-radius: 6px !important;
                                }
                              </style>
                            </head>
                            <body class="bg-white p-0 m-0">
                              <div class="pos-receipt">
                                <div class="text-center text-[8pt] text-gray-500 uppercase font-mono tracking-wider font-bold mb-2">
                                  --- REÇU DE CAISSE UNIQUE ---
                                </div>
                                ${printContents}
                                <div class="text-center text-[8pt] text-gray-450 mt-4 border-t pt-2 border-dashed">
                                  Imprimé via POS Printer Drivers V8.11 (Unique - Police 11)
                                </div>
                              </div>
                              <script type="text/javascript">
                                window.onload = function() {
                                  window.print();
                                  setTimeout(function() { window.close(); }, 500);
                                }
                              </script>
                            </body>
                          </html>
                        `);
                      } else {
                        printWindow.document.write(`
                          <!DOCTYPE html>
                          <html>
                            <head>
                              <title>Impression Reçu ${selectedReceipt.receiptNumber}</title>
                              <!-- Tailwind Play CDN for parsing all dynamic arbitrary classes -->
                              <script src="https://cdn.tailwindcss.com"></script>
                              <script>
                                tailwind.config = {
                                  theme: {
                                    extend: {
                                      fontFamily: {
                                        sans: ['"Times New Roman"', 'Times', 'serif'],
                                        mono: ['"Times New Roman"', 'Times', 'serif'],
                                        serif: ['"Times New Roman"', 'Times', 'serif'],
                                      }
                                    }
                                  }
                                }
                              </script>
                              <style>
                                @media print {
                                  @page {
                                    size: A4 portrait;
                                    margin: 4mm 4mm 4mm 4mm;
                                  }
                                  body {
                                    margin: 0;
                                    padding: 0;
                                    background-color: #ffffff !important;
                                    -webkit-print-color-adjust: exact !important;
                                    print-color-adjust: exact !important;
                                  }
                                }
                                body {
                                  font-family: "Times New Roman", Times, serif !important;
                                  background-color: #ffffff;
                                }
                                * {
                                  font-family: "Times New Roman", Times, serif !important;
                                }
                                /* Override spacing and sizes for 1/4 A4 printing optimization */
                                .receipt-copy {
                                  border: 2px dashed #94a3b8 !important; /* Tailwind gray-400 dashed cut-line */
                                  border-radius: 12px !important;
                                  padding: 14px !important;
                                  box-sizing: border-box;
                                  overflow: hidden;
                                  height: 138mm !important;
                                  width: 98mm !important;
                                  display: flex;
                                  flex-direction: column;
                                  justify-content: space-between;
                                  background-color: #ffffff !important;
                                  position: relative;
                                }
                                /* Adjust all internal padding and spacing to fit the 1/4 format */
                                .receipt-copy .space-y-6 > * + * {
                                  margin-top: 8px !important;
                                }
                                .receipt-copy p, .receipt-copy span, .receipt-copy td, .receipt-copy th {
                                  font-size: 8.5px !important;
                                  line-height: 1.2 !important;
                                }
                                .receipt-copy h4 {
                                  font-size: 11px !important;
                                  line-height: 1.2 !important;
                                }
                                .receipt-copy table th, .receipt-copy table td {
                                  padding: 3px 5px !important;
                                }
                                .receipt-copy img {
                                  width: 38px !important;
                                  height: 38px !important;
                                }
                                .receipt-copy .pt-4 {
                                  padding-top: 6px !important;
                                }
                                .receipt-copy .mt-1 {
                                  margin-top: 2px !important;
                                }
                              </style>
                            </head>
                            <body class="bg-white p-0 m-0">
                              <!-- Grid container matching 4 copies of 1/4 du format A4 on standard A4 page -->
                              <div class="grid grid-cols-2 gap-[4mm] w-[202mm] mx-auto p-1" style="box-sizing: border-box; grid-template-rows: repeat(2, 138mm);">
                                
                                <!-- Exemplaire 1/4 : Parent / Élève -->
                                <div class="receipt-copy">
                                  <div class="absolute top-[2px] right-2 text-[7px] text-gray-400 uppercase font-mono tracking-wider font-bold bg-white px-1">
                                    [ 1/4 ] Exemplaire Élève / Parent
                                  </div>
                                  ${printContents}
                                </div>

                                <!-- Exemplaire 2/4 : Comptabilité École -->
                                <div class="receipt-copy">
                                  <div class="absolute top-[2px] right-2 text-[7px] text-gray-400 uppercase font-mono tracking-wider font-bold bg-white px-1">
                                    [ 2/4 ] Exemplaire Comptabilité / Caisse
                                  </div>
                                  ${printContents}
                                </div>

                                <!-- Exemplaire 3/4 : Direction / Inspection -->
                                <div class="receipt-copy">
                                  <div class="absolute top-[2px] right-2 text-[7px] text-gray-400 uppercase font-mono tracking-wider font-bold bg-white px-1">
                                    [ 3/4 ] Exemplaire Direction / Inspection
                                  </div>
                                  ${printContents}
                                </div>

                                <!-- Exemplaire 4/4 : Archives / GEMA -->
                                <div class="receipt-copy">
                                  <div class="absolute top-[2px] right-2 text-[7px] text-gray-400 uppercase font-mono tracking-wider font-bold bg-white px-1">
                                    [ 4/4 ] Exemplaire Archives / GEMA
                                  </div>
                                  ${printContents}
                                </div>

                              </div>

                              <script type="text/javascript">
                                window.onload = function() {
                                  window.print();
                                  setTimeout(function() { window.close(); }, 500);
                                }
                              </script>
                            </body>
                          </html>
                        `);
                      }
                      printWindow.document.close();
                    } else {
                      window.print();
                    }
                  } else {
                    window.print();
                  }
                }}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-720 text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer shadow-sm transition"
              >
                <Printer className="w-4 h-4" />
                Lancer l'Impression Physique (PDF / Papier)
              </button>
            </div>
          </div>
        );
      })()}

      {/* Report Summary PDF Generator Modal */}
      {showFiltreReportModal && (
        <div className="bg-slate-900/60 backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-xl border border-slate-200 flex flex-col max-h-[90vh]">
            {/* Modal actions panel */}
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center shrink-0 no-print">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                <div>
                  <h3 className="text-xs font-bold font-mono tracking-wide uppercase">Rapport Financier Généré</h3>
                  <p className="text-[10px] text-slate-400">Période : {filterPeriod === 'ALL' ? 'Historique Global' : filterPeriod.toUpperCase()} | Catégorie : {filterCategory}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimer / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowFiltreReportModal(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-305 text-[10px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>

            {/* Print area */}
            <div className="p-8 overflow-y-auto space-y-6 text-gray-800" id="gema-financial-rapport-print">
              {/* official header for print */}
              <div className="border-b-2 border-double border-gray-900 pb-4 text-center space-y-1">
                <span className="text-[10px] font-mono font-bold tracking-widest text-blue-800 block uppercase">République Démocratique du Congo</span>
                <span className="text-[9px] font-mono text-gray-500 block">PROVINCE DU MANIEMA • DIVISION DE L'ÉDUCATION</span>
                <h1 className="text-sm font-sans font-black text-gray-950 uppercase tracking-tight">{mySchool.name}</h1>
                <p className="text-[9px] font-serif italic text-gray-500">Complexe Scolaire de Référence de la province • Code Établissement : {mySchool.abbreviation}-GEMA</p>
                <div className="pt-2">
                  <div className="inline-block bg-slate-100 text-slate-900 px-4 py-1.5 rounded-lg border border-slate-200">
                    <span className="text-[11px] font-mono font-black uppercase tracking-wide">
                      RAPPORT DE TRÉSORERIE COMPTABLE & DOTATIONS
                    </span>
                  </div>
                </div>
              </div>

              {/* Status breakdown metrics */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="border border-gray-250 rounded-xl p-3 bg-gray-50/50">
                  <strong className="text-[9px] text-gray-400 uppercase font-mono block">Recettes Totales</strong>
                  <span className="text-base font-mono font-black text-emerald-650 subpixel-antialiased">+${filteredRecettesSum} USD</span>
                  <p className="text-[9px] text-gray-500 mt-1">Nombre d'entrées : {filteredRecettesCount}</p>
                </div>
                <div className="border border-gray-250 rounded-xl p-3 bg-gray-50/50">
                  <strong className="text-[9px] text-gray-400 uppercase font-mono block">Dépenses Enregistrées</strong>
                  <span className="text-base font-mono font-black text-rose-600">-${filteredDepensesSum} USD</span>
                  <p className="text-[9px] text-gray-500 mt-1">Nombre de sorties : {filteredDepensesCount}</p>
                </div>
                <div className="border border-gray-250 rounded-xl p-3 bg-emerald-50 border-emerald-200">
                  <strong className="text-[9px] text-emerald-805 uppercase font-mono block font-bold">Excédent / Balance</strong>
                  <span className={`text-base font-mono font-black ${filteredBalance >= 0 ? 'text-emerald-700' : 'text-rose-755'}`}>
                    {filteredBalance >= 0 ? '+' : ''}${filteredBalance} USD
                  </span>
                  <p className="text-[9px] text-emerald-505 font-bold mt-1">Trésorerie active GEMA</p>
                </div>
              </div>

              {/* Section categories list */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b pb-1">Analyse par Chapitres Budgétaires (Frais)</h3>
                <div className="border rounded-xl overflow-hidden">
                  <table className="w-full text-[10.5px] text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b text-gray-600 font-mono text-[9px] uppercase">
                        <th className="p-2 w-1/3">Catégorie de Frais scolaires</th>
                        <th className="p-2 text-right">Recettes (+)</th>
                        <th className="p-2 text-right">Dépenses (-)</th>
                        <th className="p-2 text-right">Bilan Net</th>
                        <th className="p-2 text-center">Opérations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-sans">
                      {categoryBreakdown.map(item => (
                        <tr key={item.category} className="hover:bg-slate-50/20">
                          <td className="p-2 font-bold text-gray-800">{item.category}</td>
                          <td className="p-2 text-right text-emerald-650 font-mono font-semibold">+${item.recettes}</td>
                          <td className="p-2 text-right text-rose-600 font-mono">-${item.depenses}</td>
                          <td className={`p-2 text-right font-mono font-bold ${item.solde >= 0 ? 'text-emerald-700' : 'text-rose-605'}`}>
                            ${item.solde}
                          </td>
                          <td className="p-2 text-center font-mono text-gray-450">{item.count} flux</td>
                        </tr>
                      ))}
                      {categoryBreakdown.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-gray-400 italic">Aucune donnée classifiée disponible pour ces filtres.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Detailed Transactions List */}
              <div className="space-y-2">
                <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b pb-1 font-bold">Registre chronologique des Écritures ({filteredTransactions.length})</h3>
                <div className="max-h-[250px] overflow-y-auto border rounded-xl no-print">
                  <table className="w-full text-[10px] text-left">
                    <thead className="sticky top-0 bg-gray-50 border-b text-gray-500 font-mono text-[8px] uppercase">
                      <tr>
                        <th className="p-2 block sm:contents">Référence / Date</th>
                        <th className="p-2">Émetteur / Tiers</th>
                        <th className="p-2">Type frais</th>
                        <th className="p-2">Nature</th>
                        <th className="p-2 text-right">Montant (USD)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredTransactions.map(t => (
                        <tr key={t.id} className="hover:bg-gray-50/40">
                          <td className="p-2 font-mono">
                            <span className="font-bold text-purple-700 block">{t.receiptNumber}</span>
                            <span className="text-[8px] text-gray-400">{t.date}</span>
                          </td>
                          <td className="p-2 font-semibold text-gray-700">{t.emitter}</td>
                          <td className="p-2 text-gray-500">{t.feeType}</td>
                          <td className="p-2">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono leading-none font-bold ${
                              t.type === 'RECETTE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                            }`}>
                              {t.type}
                            </span>
                          </td>
                          <td className={`p-2 text-right font-mono font-bold ${t.type === 'RECETTE' ? 'text-emerald-650' : 'text-rose-500'}`}>
                            ${t.amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Print visual details list - non scrollable for print */}
                <div className="hidden print:block border rounded-xl">
                  <table className="w-full text-[8.5px] text-left">
                    <thead>
                      <tr className="bg-gray-100 border-b text-gray-600 font-mono text-[7px] uppercase">
                        <th className="p-1.5">Référence</th>
                        <th className="p-1.5">Date</th>
                        <th className="p-1.5">Émetteur</th>
                        <th className="p-1.5">Catégorie</th>
                        <th className="p-1.5">Nature</th>
                        <th className="p-1.5 text-right">Montant</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredTransactions.slice(0, 30).map(t => (
                        <tr key={t.id}>
                          <td className="p-1.5 font-mono font-bold text-purple-700">{t.receiptNumber}</td>
                          <td className="p-1.5">{t.date}</td>
                          <td className="p-1.5 font-medium">{t.emitter}</td>
                          <td className="p-1.5 text-gray-500">{t.feeType}</td>
                          <td className="p-1.5 font-bold">{t.type}</td>
                          <td className={`p-1.5 text-right font-mono font-bold ${t.type === 'RECETTE' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            ${t.amount} USD
                          </td>
                        </tr>
                      ))}
                      {filteredTransactions.length > 30 && (
                        <tr>
                          <td colSpan={6} className="p-1.5 text-center text-gray-400 italic">Affichage restreint aux 30 premières lignes pour des raisons de mise en page.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Legal disclaimer footer for stamp validation */}
              <div className="pt-6 grid grid-cols-2 gap-8 text-[10px] text-center">
                <div className="space-y-8">
                  <span className="text-gray-450 uppercase tracking-wider block">Le Contrôleur Financier de Zone</span>
                  <div className="h-10"></div>
                  <span className="font-bold text-gray-800 border-t border-dashed pt-1">Sceau & Signature</span>
                </div>
                <div className="space-y-8">
                  <span className="text-gray-450 uppercase tracking-wider block">Le Préfet de l'Établissement {mySchool.abbreviation}</span>
                  <div className="h-10"></div>
                  <span className="font-bold text-gray-800 border-t border-dashed pt-1">Daniel MBUYI, Directeur GEMA</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {financeTab === 'validation_inscriptions' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-3xs flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <div className="space-y-1 flex-1">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Validation des Inscriptions & Paiements d'Admissions</h3>
              <p className="text-[11px] text-gray-500">Consultez l'état d'enregistrement des élèves, les frais d'inscriptions payés, et gérez la base de données du registre.</p>
            </div>
          </div>

          {/* Registrations List (if registrations are passed) */}
          {registrations && registrations.length > 0 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-mono font-bold uppercase text-amber-800">Demandes d'Inscriptions Soumises</h4>
              </div>
              <div className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-gray-150 font-mono font-bold text-[10.5px] text-gray-400 uppercase tracking-widest">
                    <tr>
                      <th className="p-3">Type</th>
                      <th className="p-3">Postulant (Élève)</th>
                      <th className="p-3">Sexe</th>
                      <th className="p-3">Classe demandée</th>
                      <th className="p-3">Parent (Téléphone)</th>
                      <th className="p-3 text-right">Statut de validation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-750">
                    {registrations.filter(r => r.schoolId === mySchool.id).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-gray-400">Aucun dossier trouvé pour cette école.</td>
                      </tr>
                    ) : (
                      registrations.filter(r => r.schoolId === mySchool.id).map(reg => (
                        <tr key={reg.id} className="hover:bg-slate-50/40">
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              reg.registrationType === 'Inscription' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                            }`}>
                              {reg.registrationType}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{reg.studentLastName} {reg.studentFirstName}</div>
                            <div className="text-[10px] text-gray-500">Né(e) le {reg.birthDate}</div>
                          </td>
                          <td className="p-3 font-mono">{reg.sex}</td>
                          <td className="p-3 font-bold text-slate-800">{reg.classLevel}</td>
                          <td className="p-3">
                            <div className="font-semibold text-gray-700">{reg.parentName}</div>
                            <div className="text-[10px] text-gray-500">{reg.parentPhone}</div>
                          </td>
                          <td className="p-3 text-right">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                              reg.status === 'VALIDE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              reg.status === 'VALIDE_SECRETAIRE' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                              reg.status === 'REJETE' ? 'bg-red-50 text-red-700 border border-red-200' :
                              'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {reg.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Global Student List Section */}
          <div className="bg-white p-5 rounded-3xl border border-gray-150 shadow-3xs space-y-4">
            <div className="border-b pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase text-blue-800 font-black">Registre Actuel des Élèves ({myStudents.length} élèves)</h3>
                <p className="text-[11px] text-gray-500">Consultez et recherchez parmi les élèves officiellement validés et inscrits au registre de l'établissement.</p>
              </div>
              
              {/* Search and filter sub-row */}
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Rechercher par nom, matricule..."
                  value={regSearchQuery}
                  onChange={(e) => setRegSearchQuery(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                />
                <select
                  value={regClassFilter}
                  onChange={(e) => setRegClassFilter(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 font-bold focus:outline-none"
                >
                  <option value="ALL">Toutes les classes</option>
                  {getSchoolClasses(mySchool).map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-gray-150 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  <tr>
                    <th className="p-3">Photo / Matricule</th>
                    <th className="p-3">Élève (Nom complet)</th>
                    <th className="p-3">Sexe</th>
                    <th className="p-3">Classe & Option</th>
                    <th className="p-3">Tuteur (Téléphone)</th>
                    <th className="p-3 text-right">Statut d'Inscription</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-750">
                  {myStudents.filter(s => {
                    const matchesSearch = `${s.lastName} ${s.firstName} ${s.matricule || ''}`.toLowerCase().includes((regSearchQuery || '').toLowerCase());
                    const matchesClass = regClassFilter === 'ALL' || s.classLevel === regClassFilter;
                    return matchesSearch && matchesClass;
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-gray-400 font-mono">Aucun élève trouvé correspondant aux critères.</td>
                    </tr>
                  ) : (
                    myStudents.filter(s => {
                      const matchesSearch = `${s.lastName} ${s.firstName} ${s.matricule || ''}`.toLowerCase().includes((regSearchQuery || '').toLowerCase());
                      const matchesClass = regClassFilter === 'ALL' || s.classLevel === regClassFilter;
                      return matchesSearch && matchesClass;
                    }).map(s => (
                      <tr key={s.id} className="hover:bg-gray-50/40">
                        <td className="p-3 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center border shrink-0">
                            {s.photoUrl ? (
                              <img src={s.photoUrl} alt="Profil" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <span className="text-[10px] font-black text-indigo-700">{s.lastName[0]}{s.firstName[0]}</span>
                            )}
                          </div>
                          <span className="font-mono text-[10px] font-bold text-indigo-800">{s.matricule}</span>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-gray-900">{s.lastName} {s.postName || ''} {s.firstName}</div>
                          <div className="text-[10px] text-gray-400">Né(e) le {s.birthDate}</div>
                        </td>
                        <td className="p-3 font-mono font-bold">{s.sex}</td>
                        <td className="p-3">
                          <div className="font-semibold text-gray-800">{s.classLevel}</div>
                          <div className="text-[10px] text-amber-600 font-bold">{s.option || 'Enseignement Général'}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-gray-850">{s.parentName || 'Non spécifié'}</div>
                          <div className="text-[10px] text-gray-450">{s.parentPhone || 'Aucun numéro'}</div>
                        </td>
                        <td className="p-3 text-right">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-black uppercase font-mono">
                            ACTIF / VALIDE
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Recettes and Operations Tab */}
      {financeTab === 'recettes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border">
            <div>
              <h3 className="text-xs font-mono font-bold text-gray-550 uppercase">Registre de Recettes & Entrées</h3>
              <p className="text-[11px] text-gray-400">Enregistrez les paiements physiques et consultez les transactions.</p>
            </div>
            {userRole === 'FINANCIER' && (
              <button
                onClick={() => setShowAddTx(!showAddTx)}
                className="flex items-center gap-1 bg-blue-600 text-white text-xs font-bold px-3 py-2 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                Saisir une Recette / Paiement
              </button>
            )}
          </div>

          {showAddTx && userRole === 'FINANCIER' && (
            <form onSubmit={handleCreateTransaction} className="bg-gray-50 border p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-4 animate-in slide-in-from-top-3 relative">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Flux financier *</label>
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as any)}
                >
                  <option value="RECETTE">Recette (Entrée d'argent)</option>
                  <option value="DEPENSE">Dépense (Sortie d'argent)</option>
                </select>
              </div>

              {txType === 'RECETTE' ? (
                <div className="space-y-1 relative">
                  <label className="text-[10px] font-mono font-bold text-gray-500 uppercase flex items-center gap-1">
                    <span>Élève payeur (Recherche intelligente) *</span>
                    <Sparkles className="w-3 h-3 text-blue-600 animate-pulse" />
                  </label>
                  <input
                    type="text"
                    required={!txStudentId}
                    placeholder="Tapez le nom, postnom ou matricule..."
                    className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                    value={studentSearch}
                    onFocus={() => setShowStudentSuggestions(true)}
                    onChange={(e) => {
                      setStudentSearch(e.target.value);
                      setShowStudentSuggestions(true);
                      
                      // Auto select if unique match is typed
                      const matched = myStudents.find(s => 
                        `${s.lastName} ${s.firstName}`.toLowerCase() === e.target.value.toLowerCase()
                      );
                      if (matched) {
                        setTxStudentId(matched.id);
                      }
                    }}
                  />
                  {showStudentSuggestions && (
                    <div className="absolute z-50 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto divide-y">
                      {myStudents
                        .filter(s =>
                          `${s.lastName} ${s.firstName} ${s.matricule || ''}`.toLowerCase().includes((studentSearch || '').toLowerCase())
                        )
                        .slice(0, 10)
                        .map(s => (
                          <div
                            key={s.id}
                            onClick={() => {
                              setTxStudentId(s.id);
                              setStudentSearch(`${s.lastName} ${s.firstName}`);
                              setShowStudentSuggestions(false);
                            }}
                            className="p-2 text-xs hover:bg-indigo-50 cursor-pointer flex justify-between items-center"
                          >
                            <div>
                              <span className="font-bold">{s.lastName} {s.firstName}</span>
                              <span className="text-[9px] text-gray-400 block font-mono">Matricule: {s.matricule || 'N/A'}</span>
                            </div>
                            <span className="bg-indigo-50 text-indigo-805 text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-100">
                              {s.classLevel}
                            </span>
                          </div>
                        ))}
                      {myStudents.filter(s =>
                        `${s.lastName} ${s.firstName} ${s.matricule || ''}`.toLowerCase().includes((studentSearch || '').toLowerCase())
                      ).length === 0 && (
                        <div className="p-2 text-xs text-gray-450 italic">Aucun élève trouvé</div>
                      )}
                    </div>
                  )}
                  {(() => {
                    const selectedStudentObj = myStudents.find(s => s.id === txStudentId);
                    if (selectedStudentObj) {
                      return (
                        <div className="mt-1.5 p-1.5 bg-blue-50 border border-blue-150 rounded-lg text-[10px] space-y-0.5 animate-in fade-in">
                          <p className="font-bold text-blue-900">Élève : {selectedStudentObj.lastName} {selectedStudentObj.firstName}</p>
                          <p className="font-semibold text-blue-700">Classe : <span className="bg-blue-100 px-1 py-0.2 rounded font-sans">{selectedStudentObj.classLevel}</span></p>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Bénéficiaire / Motif *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Facture SNEL ou Achat de craies"
                    className="w-full bg-white border p-2 text-xs rounded-lg"
                    value={txEmitter}
                    onChange={(e) => setTxEmitter(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Type de frais / Rubrique *</label>
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={txFeeType}
                  onChange={(e) => setTxFeeType(e.target.value)}
                >
                  <option value="Don">Don</option>
                  <option value="Inscription">Inscription</option>
                  <option value="Frais d'Inscription">Frais d'Inscription</option>
                  <option value="Minerval">Minerval</option>
                  <option value="Technique">Technique</option>
                  <option value="Bulletin">Bulletin</option>
                  <option value="Examen">Examen</option>
                  <option value="Solidarité">Solidarité</option>
                  <option value="Kit Uniforme">Kit Uniforme</option>
                  <option value="Riz">Riz</option>
                  <option value="TENAFEP">TENAFEP</option>
                  <option value="TENASOSP">TENASOSP</option>
                  <option value="Dissertation">Dissertation</option>
                  <option value="Examen d'Etat">Examen d'Etat</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Montant perçu en Francs Congolais (FC) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="w-full bg-white border p-2 text-xs rounded-lg"
                  value={txAmountCDF}
                  onChange={(e) => {
                    const cdfVal = e.target.value;
                    setTxAmountCDF(cdfVal);
                    const usdVal = parseFloat(cdfVal) / exchangeRate || 0;
                    setTxAmount(parseFloat(usdVal.toFixed(2)));
                  }}
                />
                <div className="bg-emerald-50 border border-emerald-150 p-1.5 rounded text-[9px] text-emerald-800 font-mono mt-1 space-y-1">
                  <div className="flex justify-between font-bold text-[10px]">
                    <span>Équivalent en Dollar (USD) :</span>
                    <span className="text-emerald-700 font-black">${txAmount.toLocaleString()} USD</span>
                  </div>
                  <div className="flex justify-between text-[8px] text-emerald-600 gap-1 items-center">
                    <span>Taux de base appliqué :</span>
                    <span className="font-bold">1 USD = {exchangeRate} FC</span>
                  </div>
                </div>
              </div>

              {txType === 'RECETTE' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Tranche de paiement *</label>
                    <select
                      className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                      value={txTranche}
                      onChange={(e) => setTxTranche(e.target.value as any)}
                    >
                      <option value="1ère">1ère Tranche</option>
                      <option value="2ème">2ème Tranche</option>
                      <option value="3ème">3ème Tranche</option>
                      <option value="Aucune">Aucune (Frais unique)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Mois éligible *</label>
                    <select
                      className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                      value={txMonth}
                      onChange={(e) => setTxMonth(e.target.value)}
                    >
                      {['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Nom du Parent / Tuteur</label>
                    <input
                      type="text"
                      placeholder="Daniel KABUNDI (Père)"
                      className="w-full bg-white border p-2 text-xs rounded-lg"
                      value={txEmitter}
                      onChange={(e) => setTxEmitter(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Statut paiement *</label>
                <select
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-bold"
                  value={txStatus}
                  onChange={(e) => setTxStatus(e.target.value as any)}
                >
                  <option value="Payé">Totalement Payé</option>
                  <option value="Acompte">Acompte versé</option>
                  <option value="En attente">Validation en attente</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Date d'opération *</label>
                <input
                  type="date"
                  required
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg font-mono font-bold text-slate-700"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Approbation du Financier *</label>
                <select
                  className={`w-full border p-2 text-xs rounded-lg font-black ${
                    txApproved ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                  value={txApproved ? 'APPROVED' : 'PENDING'}
                  onChange={(e) => setTxApproved(e.target.value === 'APPROVED')}
                >
                  <option value="APPROVED">✓ Approuvée</option>
                  <option value="PENDING">⌛ En attente</option>
                </select>
              </div>

              <div className="sm:col-span-4 flex justify-end gap-2 text-xs pt-2 border-t border-dashed mt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowAddTx(false);
                    setStudentSearch('');
                  }} 
                  className="px-3 py-1.5 border hover:bg-gray-100 rounded-lg font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button type="submit" className="px-5 py-1.5 bg-blue-620 text-white hover:bg-blue-700 font-extrabold rounded-lg shadow-sm cursor-pointer transition">
                  Enregistrer et Générer Reçu
                </button>
              </div>
            </form>
          )}

          {/* Advanced Filter Panel */}
          <div className="bg-slate-50 border p-4 rounded-2xl space-y-3 px-5">
            <div className="flex items-center gap-1.5 border-b pb-2">
              <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
              <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">Filtre de Recherche Avancé</h4>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {/* Type de frais */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono font-bold text-gray-500 uppercase">Rubrique / Frais</label>
                <select
                  className="w-full bg-white border p-1.5 text-xs rounded-lg font-bold"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="ALL">Toutes les rubriques</option>
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Période */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono font-bold text-gray-500 uppercase">Période d'Analyse</label>
                <select
                  className="w-full bg-white border p-1.5 text-xs rounded-lg font-bold"
                  value={filterPeriod}
                  onChange={(e) => setFilterPeriod(e.target.value as any)}
                >
                  <option value="ALL">Tout l'historique</option>
                  <option value="daily">Aujourd'hui</option>
                  <option value="weekly">Cette semaine</option>
                  <option value="monthly">Ce mois-ci</option>
                </select>
              </div>

              {/* Tranche */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono font-bold text-gray-500 uppercase">Tranche éligible</label>
                <select
                  className="w-full bg-white border p-1.5 text-xs rounded-lg font-bold"
                  value={filterTranche}
                  onChange={(e) => setFilterTranche(e.target.value)}
                >
                  <option value="ALL">Toutes les tranches</option>
                  <option value="1ère">1ère Tranche</option>
                  <option value="2ème">2ème Tranche</option>
                  <option value="3ème">3ème Tranche</option>
                  <option value="Aucune">Aucune (Frais unique)</option>
                </select>
              </div>

              {/* Mois éligible */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono font-bold text-gray-500 uppercase">Mois éligible</label>
                <select
                  className="w-full bg-white border p-1.5 text-xs rounded-lg font-bold"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                >
                  <option value="ALL">Tous les mois</option>
                  {['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Approbation du financier */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono font-bold text-gray-500 uppercase">Approbation Caisse</label>
                <select
                  className="w-full bg-white border p-1.5 text-xs rounded-lg font-bold"
                  value={filterApproval}
                  onChange={(e) => setFilterApproval(e.target.value)}
                >
                  <option value="ALL">Tous les statuts</option>
                  <option value="APPROVED">✓ Validé & Approuvé</option>
                  <option value="PENDING">⌛ En attente de validation</option>
                </select>
              </div>
            </div>

            {/* Clear filters trigger */}
            <div className="flex justify-end pt-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  // Select up to 4 different receipts for 4 distinct students
                  const selectedIds: string[] = [];
                  const seenStudentIds = new Set<string>();
                  for (const tx of filteredTransactions) {
                    if (tx.type === 'RECETTE' && !seenStudentIds.has(tx.studentId)) {
                      seenStudentIds.add(tx.studentId);
                      selectedIds.push(tx.id);
                      if (selectedIds.length === 4) break;
                    }
                  }
                  if (selectedIds.length === 0) {
                    alert("Aucun reçu disponible pour la sélection automatique.");
                  } else {
                    setSelectedBatchTransactions(selectedIds);
                  }
                }}
                className="text-[9px] text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 font-bold px-2.5 py-1 rounded-md border border-indigo-200 cursor-pointer transition"
              >
                Sélectionner Auto 4 Reçus (HP Deskjet A4)
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterCategory('ALL');
                  setFilterPeriod('ALL');
                  setFilterTranche('ALL');
                  setFilterMonth('ALL');
                  setFilterApproval('ALL');
                  setSelectedBatchTransactions([]);
                }}
                className="text-[9px] text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 font-bold px-2.5 py-1 rounded-md border border-red-200 cursor-pointer transition"
              >
                Réinitialiser la recherche
              </button>
            </div>
          </div>

          {selectedBatchTransactions.length > 0 && (
            <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-xs my-4 animate-in fade-in duration-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600/10 rounded-xl">
                  <Printer className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-indigo-900 uppercase tracking-wide">Planche de Reçus A4 HP Deskjet (${selectedBatchTransactions.length}/4)</h4>
                  <p className="text-[10px] text-indigo-700">Imprimez {selectedBatchTransactions.length} reçus d'élèves distincts sur une seule page A4.</p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const selectedTxs = transactions.filter(t => selectedBatchTransactions.includes(t.id));
                    const printItems = [...selectedTxs];
                    
                    const printWindow = window.open('', '_blank');
                    if (printWindow) {
                      // Custom receipt list compiler
                      const receiptsCompiled = printItems.map((tx, idx) => {
                        const txStudent = students.find(s => s.id === tx.studentId) || {
                          lastName: tx.emitter ? tx.emitter.split(' ')[0] : 'Élève',
                          firstName: tx.emitter ? tx.emitter.split(' ').slice(1).join(' ') : 'GEMA',
                          classLevel: 'S/D',
                          matricule: 'GEMA-N/A'
                        };
                        const isTxApproved = tx.approbationFinancier !== false;
                        const eqCDF = tx.amount * exchangeRate;
                        
                        return `
                          <div class="receipt-copy">
                            <div class="absolute top-[2px] right-2 text-[7px] text-gray-400 uppercase font-mono tracking-wider font-bold bg-white px-1">
                              [ ${idx + 1}/${printItems.length} ] Reçu Élève : ${txStudent.lastName}
                            </div>
                            
                            <div class="flex flex-col h-full justify-between space-y-2">
                              <!-- Header -->
                              <div class="flex items-start justify-between gap-2 border-b pb-1">
                                <div class="flex items-center gap-2">
                                  <img
                                    src="${mySchool.logoUrl || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=120'}"
                                    alt="Logo"
                                    class="w-8 h-8 object-cover rounded border bg-slate-50"
                                  />
                                  <div>
                                    <h4 class="text-[9px] font-black text-slate-900 uppercase leading-none">${mySchool.name}</h4>
                                    <p class="text-[7px] text-slate-500 font-medium leading-tight mt-0.5">${mySchool.address || 'Maniema, RDC'}</p>
                                  </div>
                                </div>
                                <div class="text-right font-mono leading-none shrink-0 text-[7px]">
                                  <span class="text-slate-400 font-bold">Réf:</span>
                                  <strong class="text-blue-700 font-black">${tx.receiptNumber}</strong>
                                </div>
                              </div>

                              <!-- Central Data -->
                              <div class="border rounded text-[7.5px] p-1.5 bg-slate-50/50">
                                <div class="grid grid-cols-2 gap-1 mb-1">
                                  <div>
                                    <span class="text-[6px] text-slate-400 block uppercase font-bold">Élève Payeur</span>
                                    <span class="font-extrabold text-slate-900 text-[8px]">${txStudent.lastName} ${txStudent.firstName}</span>
                                    <span class="text-[7px] text-blue-700 block font-mono">Classe: ${txStudent.classLevel}</span>
                                  </div>
                                  <div class="text-right font-mono">
                                    <span class="text-[6px] text-slate-400 block uppercase font-bold">Matricule</span>
                                    <span class="font-bold text-slate-700">${txStudent.matricule}</span>
                                  </div>
                                </div>

                                <div class="border-t pt-1 mt-1 flex justify-between items-center">
                                  <div>
                                    <span class="text-[6px] text-slate-400 block uppercase font-mono">Frais Payé</span>
                                    <span class="font-bold text-slate-800">${tx.feeType}</span>
                                    <span class="text-[6.5px] text-slate-500 block font-mono">${tx.tranche || 'Frais Global'} • ${tx.mois || 'S/D'}</span>
                                  </div>
                                  <div class="text-right font-mono font-black text-slate-950 text-[9px]">
                                    $${tx.amount.toFixed(2)} USD
                                  </div>
                                </div>

                                <div class="bg-emerald-50 border border-emerald-100 rounded p-1 mt-1 flex justify-between items-center text-[7px]">
                                  <span class="text-emerald-800 font-black">CONVERSION EN FRANCS CONGOLAIS (CDF)</span>
                                  <span class="font-mono font-black text-emerald-900">${eqCDF.toLocaleString()} FC</span>
                                </div>
                              </div>

                              <!-- Signatures -->
                              <div class="flex justify-between items-center pt-1 text-[7px] font-semibold border-t border-dashed">
                                <div>
                                  <span class="text-[6px] text-slate-400 block uppercase font-mono">Émetteur</span>
                                  <span class="text-slate-800 font-black">${tx.emitter || 'Le Parent'}</span>
                                </div>
                                <div class="px-1 py-0.5 rounded border uppercase font-black text-[6px] ${
                                  isTxApproved 
                                    ? 'border-emerald-400 bg-emerald-50 text-emerald-700' 
                                    : 'border-amber-300 bg-amber-50 text-amber-700'
                                }">
                                  CAISSE: ${isTxApproved ? 'APPROUVÉ' : 'ATTENTE'}
                                </div>
                              </div>
                            </div>

                          </div>
                        `;
                      }).join('');

                      printWindow.document.write(`
                        <!DOCTYPE html>
                        <html>
                          <head>
                            <title>Impression Groupée de Reçus GEMA</title>
                            <script src="https://cdn.tailwindcss.com"></script>
                            <script>
                              tailwind.config = {
                                theme: {
                                  extend: {
                                    fontFamily: {
                                      sans: ['"Times New Roman"', 'Times', 'serif'],
                                      mono: ['"Times New Roman"', 'Times', 'serif'],
                                      serif: ['"Times New Roman"', 'Times', 'serif'],
                                    }
                                  }
                                }
                              }
                            </script>
                            <style>
                              @media print {
                                @page {
                                  size: A4 portrait;
                                  margin: 6mm 6mm;
                                }
                                body {
                                  margin: 0;
                                  padding: 0;
                                  background-color: #ffffff !important;
                                  -webkit-print-color-adjust: exact !important;
                                  print-color-adjust: exact !important;
                                }
                              }
                              body {
                                font-family: "Times New Roman", Times, serif !important;
                                background-color: #ffffff;
                              }
                              * {
                                font-family: "Times New Roman", Times, serif !important;
                              }
                              .receipt-copy {
                                border: 2.5px dashed #94a3b8 !important;
                                border-radius: 12px !important;
                                padding: 12px !important;
                                box-sizing: border-box;
                                height: 135mm !important;
                                width: 95mm !important;
                                display: inline-block;
                                background-color: #ffffff !important;
                                position: relative;
                              }
                            </style>
                          </head>
                          <body class="bg-white p-0 m-0">
                            <div class="grid grid-cols-2 gap-[4mm] w-[194mm] mx-auto pt-2" style="box-sizing: border-box; grid-template-rows: repeat(2, 135mm);">
                              ${receiptsCompiled}
                            </div>
                            <script type="text/javascript">
                              window.onload = function() {
                                window.print();
                                setTimeout(function() { window.close(); }, 500);
                              }
                            </script>
                          </body>
                        </html>
                      `);
                      printWindow.document.close();
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-sm cursor-pointer flex items-center gap-1.5 transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Lancer l'Impression de la Planche A4</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBatchTransactions([])}
                  className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b">
                <tr>
                  <th className="p-3 w-12 text-center">Choix</th>
                  <th className="p-3">Bon/Reçu No</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Détails des frais</th>
                  <th className="p-3">Tranche / Mois</th>
                  <th className="p-3">Nom Émetteur</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Montant (USD)</th>
                  <th className="p-3 text-center">Approbation</th>
                  <th className="p-3 text-right">Opérations</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-gray-400 font-medium font-sans">
                      {myTransactions.length === 0 ? (
                        "Aucune transaction financière n'a été enregistrée récemment."
                      ) : (
                        <div className="space-y-1 py-4">
                          <p className="text-gray-500 font-bold">Aucun flux financier correspondant aux filtres.</p>
                          <p className="text-[11px] text-gray-400">Essayez de changer de période d'analyse ou de réinitialiser la catégorie de frais.</p>
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map(tx => {
                    const isChecked = selectedBatchTransactions.includes(tx.id);
                    return (
                      <tr key={tx.id} className={`hover:bg-gray-50/40 transition ${isChecked ? 'bg-indigo-50/25' : ''}`}>
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                if (selectedBatchTransactions.length >= 4) {
                                  alert("Vous ne pouvez sélectionner que 4 reçus au maximum pour une page A4.");
                                  return;
                                }
                                setSelectedBatchTransactions([...selectedBatchTransactions, tx.id]);
                              } else {
                                setSelectedBatchTransactions(selectedBatchTransactions.filter(id => id !== tx.id));
                              }
                            }}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                          />
                        </td>
                        <td className="p-3 font-mono font-bold text-purple-700">{tx.receiptNumber}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.type === 'RECETTE' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-gray-900">{tx.feeType}</td>
                      <td className="p-3 text-gray-650 font-mono text-[11px]">
                        {tx.type === 'RECETTE' ? `${tx.tranche || 'Général'} - ${tx.mois || 'S/D'}` : 'N/A'}
                      </td>
                      <td className="p-3 text-gray-650">{tx.emitter}</td>
                      <td className="p-3 font-mono text-gray-500">{tx.date}</td>
                      <td className="p-3 text-right font-mono font-bold text-gray-900">${tx.amount}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                          tx.approbationFinancier !== false 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {tx.approbationFinancier !== false ? '✓ APPROUVÉ' : '⌛ EN ATTENTE'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedReceipt(tx)}
                            className="p-1 px-2.5 bg-blue-50 text-blue-705 text-xs font-bold rounded-md hover:bg-blue-105 border border-blue-100 cursor-pointer"
                            title="Visualiser le reçu de caisse en ligne"
                          >
                            Reçu
                          </button>
                          {userRole === 'FINANCIER' && (
                            <button
                              onClick={() => handleDeleteTx(tx.id)}
                              className="text-red-500 hover:text-red-700 font-bold p-1 cursor-pointer hover:bg-red-50 rounded"
                              title="Supprimer (Envoyer à la corbeille)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )})
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Types of school fees configuration Tab */}
      {financeTab === 'frais' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border">
            <div>
              <h3 className="text-xs font-mono font-bold text-gray-550 uppercase">Structures des Frais Autorisés</h3>
              <p className="text-[11px] text-gray-400">Paramétrez les maximums forfaitaires de scolarité approuvés.</p>
            </div>
            {userRole === 'FINANCIER' && (
              <button
                onClick={() => setShowAddConfig(!showAddConfig)}
                className="flex items-center gap-1.5 bg-blue-600 text-white font-bold text-xs px-3.5 py-2 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                Configurer un Frais
              </button>
            )}
          </div>

          {showAddConfig && userRole === 'FINANCIER' && (
            <form onSubmit={handleCreateConfig} className="bg-gray-50 border p-4 rounded-xl flex flex-col sm:flex-row gap-4 items-end animate-in fade-in duration-150">
              <div className="space-y-1 flex-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Type de frais approuvé *</label>
                <select
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={confType}
                  onChange={(e) => setConfType(e.target.value)}
                >
                  <option value="Don">Don</option>
                  <option value="Inscription">Inscription</option>
                  <option value="Minerval">Minerval</option>
                  <option value="Technique">Technique</option>
                  <option value="Bulletin">Bulletin</option>
                  <option value="Examen">Examen</option>
                  <option value="Solidarité">Solidarité</option>
                  <option value="Kit Uniforme">Kit Uniforme</option>
                  <option value="Riz">Riz</option>
                  <option value="TENAFEP">TENAFEP</option>
                  <option value="TENASOSP">TENASOSP</option>
                  <option value="Dissertation">Dissertation</option>
                  <option value="Examen d'Etat">Examen d'Etat</option>
                </select>
              </div>

              <div className="space-y-1 flex-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Montant Forfaitaire annuel en Francs Congolais (FC) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="w-full bg-white border p-2 text-xs rounded-lg"
                  value={confAmountCDF}
                  onChange={(e) => {
                    const cdfVal = e.target.value;
                    setConfAmountCDF(cdfVal);
                    const usdVal = parseFloat(cdfVal) / exchangeRate || 0;
                    setConfAmount(parseFloat(usdVal.toFixed(2)));
                  }}
                />
                <span className="text-[9px] text-emerald-700 font-mono block mt-1">
                  Équivalent en Dollar (USD) : <strong>${confAmount.toLocaleString()} USD</strong>
                </span>
              </div>

              <div className="flex gap-1.5">
                <button type="button" onClick={() => setShowAddConfig(false)} className="px-3 py-2 border rounded bg-white text-xs">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded">Enregistrer</button>
              </div>
            </form>
          )}

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b">
                <tr>
                  <th className="p-3">Type de frais structurel</th>
                  <th className="p-3 text-right">Montant Exigé (USD)</th>
                  <th className="p-3 text-right">Scolarité concernée</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-750">
                {myConfigs.map(c => (
                  <tr key={c.id}>
                    <td className="p-3 font-bold text-gray-900">{c.type}</td>
                    <td className="p-3 text-right font-mono font-extrabold text-blue-700">${c.amount} USD</td>
                    <td className="p-3 text-right text-gray-400">Tous les élèves inscrits</td>
                    <td className="p-3 text-right">
                      {userRole === 'FINANCIER' && (
                        <button
                          onClick={() => handleDeleteConfig(c.id)}
                          className="text-red-500 hover:text-red-700 p-1 font-bold inline-block"
                        >
                          Retirer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Saisir les Dépenses (Expenses Management) Tab */}
      {financeTab === 'depenses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border">
            <div>
              <h3 className="text-xs font-mono font-bold text-gray-550 uppercase">Registre des Dépenses & Sorties</h3>
              <p className="text-[11px] text-gray-400">Enregistrez les charges salariales, d'entretien, de fonctionnement ou de divers et suivez les déboursements.</p>
            </div>
            {userRole === 'FINANCIER' && (
              <button
                id="btn-toggle-add-expense"
                onClick={() => {
                  setTxType('DEPENSE');
                  setTxFeeType('Fonctionnement');
                  setTxEmitter('');
                  setTxAmount(50);
                  setTxAmountCDF((50 * exchangeRate).toString());
                  setShowAddTx(!showAddTx);
                }}
                className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition shadow-xs"
              >
                <Plus className="w-4 h-4" />
                Saisir une Dépense / Sortie
              </button>
            )}
          </div>

          {showAddTx && userRole === 'FINANCIER' && txType === 'DEPENSE' && (
            <form onSubmit={handleCreateTransaction} className="bg-gray-50 border p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-4 animate-in slide-in-from-top-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Flux financier (Verrouillé)</label>
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-2 text-xs rounded-lg font-bold">
                  EXPENSE / DÉPENSE (-)
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Bénéficiaire ou Motif *</label>
                <input
                  id="input-expense-emitter"
                  type="text"
                  required
                  placeholder="Ex: Facture SNEL, Achat de pupitres, Salaire M. Jean"
                  className="w-full bg-white border p-2 text-xs rounded-lg focus:ring-1 focus:ring-rose-500"
                  value={txEmitter}
                  onChange={(e) => setTxEmitter(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Catégorie de charge *</label>
                <select
                  id="select-expense-fee-type"
                  className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                  value={txFeeType}
                  onChange={(e) => setTxFeeType(e.target.value as any)}
                >
                  <option value="Fonctionnement">Fonctionnement courant</option>
                  <option value="Salaire">Charges Salariales</option>
                  <option value="Transport">Bus / Transport scolaire</option>
                  <option value="Cantine">Cantine scolaire</option>
                  <option value="Uniforme">Uniforme & Fournitures</option>
                  <option value="Examen">Logistique d'Examen</option>
                  <option value="Autre">Autres / Imprévus</option>
                </select>
              </div>

               <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Montant payé en Francs Congolais (FC) *</label>
                <input
                  id="input-expense-amount"
                  type="number"
                  required
                  min={1}
                  className="w-full bg-white border p-2 text-xs rounded-lg focus:ring-1 focus:ring-rose-500"
                  value={txAmountCDF}
                  onChange={(e) => {
                    const cdfVal = e.target.value;
                    setTxAmountCDF(cdfVal);
                    const usdVal = parseFloat(cdfVal) / exchangeRate || 0;
                    setTxAmount(parseFloat(usdVal.toFixed(2)));
                  }}
                />
                <div className="bg-emerald-50 border border-emerald-150 p-1.5 rounded text-[9px] text-emerald-850 font-mono mt-1 space-y-1">
                  <div className="flex justify-between font-bold text-[10px]">
                    <span>Équivalent en Dollar (USD) :</span>
                    <span className="text-emerald-700 font-black">${txAmount.toLocaleString()} USD</span>
                  </div>
                  <div className="flex justify-between text-[8px] text-emerald-600 gap-1 items-center">
                    <span>Taux de base appliqué :</span>
                    <span className="font-bold">1 USD = {exchangeRate} FC</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Statut décaissement *</label>
                <select
                  id="select-expense-status"
                  className="w-full bg-white border p-2 text-xs rounded-lg"
                  value={txStatus}
                  onChange={(e) => setTxStatus(e.target.value as any)}
                >
                  <option value="Payé">Totalement Décaissé</option>
                  <option value="Acompte">Acompte / Avance versée</option>
                  <option value="En attente">Validation comptable en suspens</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-550 uppercase">Date d'opération *</label>
                <input
                  id="input-expense-date"
                  type="date"
                  required
                  className="w-full bg-white border p-2 text-xs rounded-lg"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                />
              </div>

              <div className="sm:col-span-4 flex justify-end gap-2 text-xs pt-2 border-t border-gray-150">
                <button type="button" onClick={() => setShowAddTx(false)} className="px-3 py-1.5 border hover:bg-gray-100 rounded-lg">Annuler</button>
                <button type="submit" className="px-5 py-1.5 bg-rose-600 text-white hover:bg-rose-700 font-bold rounded-lg transition">Valider et Émettre le Bon financier</button>
              </div>
            </form>
          )}

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest border-b">
                <tr>
                  <th className="p-3">Bon de Sortie No</th>
                  <th className="p-3">Détails des Charges (Motif)</th>
                  <th className="p-3">Catégorie</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Montant (USD)</th>
                  <th className="p-3 text-right">Statut</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-750">
                {(() => {
                  const expenseTransactions = filteredTransactions.filter(t => t.type === 'DEPENSE');
                  if (expenseTransactions.length === 0) {
                    return (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-400 font-medium font-sans">
                          {myTransactions.filter(t => t.type === 'DEPENSE').length === 0 ? (
                            "Aucun bon de décaissement enregistré récemment."
                          ) : (
                            <div className="space-y-1 py-4">
                              <p className="text-gray-500 font-bold">Aucune dépense ne correspond aux filtres actifs.</p>
                              <p className="text-[11px] text-gray-400">Réinitialisez la catégorie de frais ou choisissez une période plus large.</p>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  }
                  return expenseTransactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-gray-50/40">
                      <td className="p-3 font-mono font-bold text-rose-700">{tx.receiptNumber}</td>
                      <td className="p-3 font-bold text-gray-900">{tx.emitter}</td>
                      <td className="p-3 text-gray-650">{tx.feeType}</td>
                      <td className="p-3 font-mono text-gray-550">{tx.date}</td>
                      <td className="p-3 text-right font-mono font-black text-rose-700">-${tx.amount}</td>
                      <td className="p-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          tx.status === 'Payé' ? 'bg-emerald-50 text-emerald-805 border border-emerald-120' : 'bg-amber-50 text-amber-805 border border-amber-120'
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {userRole === 'FINANCIER' && (
                          <button
                            onClick={() => handleDeleteTx(tx.id)}
                            className="text-red-500 hover:text-red-700 font-bold p-1 cursor-pointer hover:bg-red-50 rounded"
                            title="Supprimer (Envoyer à la corbeille)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Debitors Registry management Tab */}
      {financeTab === 'debiteurs' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border flex flex-col justify-between items-start space-y-2">
            <h3 className="text-xs font-mono font-bold text-gray-550 uppercase">Registre de Retards ou Dettes des familles</h3>
            <p className="text-xs text-gray-400">
              Liste triée des élèves n'ayant pas soldé le Minerval annuel obligatoire fixé à <strong>${minervalConfig} USD</strong>.
            </p>
          </div>

          <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                <tr>
                  <th className="p-3">Matricule</th>
                  <th className="p-3">Élève en Retard</th>
                  <th className="p-3">Classe Level</th>
                  <th className="p-3 text-right">Montant Déjà Versé</th>
                  <th className="p-3 text-right">Solde Dû (Reste)</th>
                  <th className="p-3 text-right">Statut Financier</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-700">
                {debtorStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-emerald-700 font-bold">Tous vos élèves inscrits sont en ordre de paiement !</td>
                  </tr>
                ) : (
                  debtorStudents.map(item => (
                    <tr key={item.student.id}>
                      <td className="p-3 font-mono font-bold text-blue-700">{item.student.matricule}</td>
                      <td className="p-3 font-bold">{item.student.lastName} {item.student.firstName}</td>
                      <td className="p-3 font-mono font-medium">{item.student.classLevel}</td>
                      <td className="p-3 text-right font-mono font-bold text-emerald-750">${item.paidMinerval} USD</td>
                      <td className="p-3 text-right font-mono font-black text-rose-700">${item.resteDeDu} USD</td>
                      <td className="p-3 text-right">
                        <span className="bg-rose-50 text-rose-850 font-bold text-[10px] px-2 py-0.5 rounded border border-rose-220 uppercase tracking-wider font-mono">
                          Dettes Actives
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Suivi complet des Elèves en Règle de Paiement */}
      {financeTab === 'suivi_eleves' && (() => {
        const schoolStudents = students.filter(s => s.schoolId === mySchool.id);
        const schoolReceipts = transactions.filter(t => t.schoolId === mySchool.id && t.type === 'RECETTE');

        // Dynamic classes registered by admin/directors (from school courses and students)
        const schoolCoursesClasses = courses.filter(c => c.schoolId === mySchool.id).map(c => c.classLevel);
        const schoolStudentsClasses = schoolStudents.map(s => s.classLevel);
        const uniqueClasses = Array.from(new Set([
          ...getSchoolClasses(mySchool),
          ...schoolCoursesClasses,
          ...schoolStudentsClasses
        ])).filter(Boolean).sort();

        const defaultMixteOptions = mySchool.category === 'Mixte'
          ? ['Sciences', 'Pédagogie Générale', 'Commerciale et Gestion', 'Littéraire', 'Générale', 'Enseignement Général']
          : [];
        const uniqueOptions = Array.from(new Set([
          ...defaultMixteOptions,
          ...(mySchool.options || []),
          ...schoolStudents.map(s => s.option).filter(Boolean)
        ])).sort();

        const uniqueFeeTypes = [
          'Don', 'Inscription', 'Minerval', 'Technique', 'Bulletin', 'Examen', 'Solidarité', 'Kit Uniforme', 'Riz', 'TENAFEP', 'TENASOSP', 'Dissertation', "Examen d'Etat"
        ];

        const monthsList = ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août'];

        // Filter students of the school who haven't paid anything
        const unpaidStudents = schoolStudents.filter(student => {
          const hasPayments = schoolReceipts.some(r => r.studentId === student.id && r.approbationFinancier !== false);
          return !hasPayments;
        });

        const filteredUnpaidStudents = unpaidStudents.filter(student => {
          // Match student name or matricule if search query is set
          if (supSearchQuery.trim() !== '') {
            const fullName = `${student.lastName} ${student.postName || ''} ${student.firstName}`.toLowerCase();
            const matricMatch = student.matricule.toLowerCase().includes(supSearchQuery.toLowerCase());
            const nameMatch = fullName.includes(supSearchQuery.toLowerCase());
            if (!matricMatch && !nameMatch) return false;
          }

          // Match Class Level
          if (supClassFilter !== 'ALL' && student.classLevel !== supClassFilter) return false;

          // Match Option
          if (supOptionFilter !== 'ALL' && student.option !== supOptionFilter) return false;

          return true;
        });

        const virtualUnpaidReceipts = filteredUnpaidStudents.map(student => ({
          id: `unpaid-${student.id}`,
          schoolId: mySchool.id,
          studentId: student.id,
          type: 'RECETTE' as const,
          feeType: 'Aucun paiement (Impayé)',
          amount: 0,
          date: '—',
          timestamp: '—',
          emitter: `${student.lastName} ${student.firstName}`,
          receiver: 'N/A',
          receiptNumber: 'N/A',
          status: 'Non payé',
          tranche: '—',
          mois: '—',
          approbationFinancier: false,
          isUnpaidPlaceholder: true
        }));

        // Perform Advanced Filtering
        const filteredSupReceipts = supPaidStatusFilter === 'NOT_PAID'
          ? virtualUnpaidReceipts
          : schoolReceipts.filter(t => {
              const student = schoolStudents.find(s => s.id === t.studentId);
              
              // Match student name or matricule if search query is set
              if (supSearchQuery.trim() !== '') {
                if (!student) return false;
                const fullName = `${student.lastName} ${student.postName || ''} ${student.firstName}`.toLowerCase();
                const matricMatch = student.matricule.toLowerCase().includes(supSearchQuery.toLowerCase());
                const nameMatch = fullName.includes(supSearchQuery.toLowerCase());
                if (!matricMatch && !nameMatch) return false;
              }

              // Match Class Level
              if (supClassFilter !== 'ALL') {
                if (!student || student.classLevel !== supClassFilter) return false;
              }

              // Match Option
              if (supOptionFilter !== 'ALL') {
                if (!student || student.option !== supOptionFilter) return false;
              }

              // Match Fee Type
              if (supFeeTypeFilter !== 'ALL') {
                if (t.feeType !== supFeeTypeFilter) return false;
              }

              // Match Tranche
              if (supTrancheFilter !== 'ALL') {
                if (t.tranche !== supTrancheFilter) return false;
              }

              // Match Mois (Month)
              if (supMonthFilter !== 'ALL') {
                if (t.mois !== supMonthFilter) return false;
              }

              // Match Date (Date Exact)
              if (supDateFilter !== '') {
                if (t.date !== supDateFilter) return false;
              }

              return true;
            });

        const totalFilteredSum = filteredSupReceipts.reduce((sum, t) => sum + t.amount, 0);

        const handleExportExcelSup = () => {
          // Define columns
          const headers = ["ID Recette", "Date", "Matricule", "Élève (Nom & Prénom)", "Classe", "Type de Frais", "Tranche", "Mois / Période", "Montant (USD)", "Émetteur", "Validé par", "Statut"];
          
          const csvRows = [
            headers.join(";"),
            ...filteredSupReceipts.map(t => {
              const student = schoolStudents.find(s => s.id === t.studentId);
              const name = student ? `${student.lastName} ${student.firstName}` : t.emitter || "N/A";
              const group = student ? student.classLevel : "S/D";
              const code = student ? student.matricule : "N/A";
              const statusText = t.approbationFinancier !== false ? "VALIDE" : "EN ATTENTE";
              
              return [
                `"TX-${t.id.substring(0, 6).toUpperCase()}"`,
                `"${t.date || ''}"`,
                `"${code}"`,
                `"${name.replace(/"/g, '""')}"`,
                `"${group}"`,
                `"${t.feeType}"`,
                `"${t.tranche || 'Général'}"`,
                `"${t.mois || 'S/D'}"`,
                `"${t.amount}"`,
                `"${(t.emitter || '').replace(/"/g, '""')}"`,
                `"${(t.receiver || '').replace(/"/g, '""')}"`,
                `"${statusText}"`
              ].join(";");
            })
          ];
          
          const csvContent = "\uFEFF" + csvRows.join("\n");
          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.setAttribute("href", url);
          link.setAttribute("download", `Suivi_Paiements_Eleves_${mySchool.name.replace(/\s+/g, '_')}.csv`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        };

        const handlePrintPDFSup = (filteredList: any[]) => {
          const printWindow = window.open('', '_blank');
          if (!printWindow) {
            window.print();
            return;
          }
          
          const tableRows = filteredList.map((t, index) => {
            const student = schoolStudents.find(s => s.id === t.studentId);
            const studentName = student ? `${student.lastName} ${student.firstName}` : t.emitter || "N/A";
            const studentClass = student ? student.classLevel : "S/D";
            const studentMatricule = student ? student.matricule : "N/A";
            const statusText = t.approbationFinancier !== false ? "✓ VALIDÉ" : "⌛ EN ATTENTE";
            
            return `
              <tr class="${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} border-b">
                <td class="p-2 border font-mono text-[10px]" style="padding: 6px; border: 1px solid #ddd;">TX-${t.id.substring(0, 6).toUpperCase()}</td>
                <td class="p-2 border font-mono text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${t.date}</td>
                <td class="p-2 border font-semibold" style="padding: 6px; border: 1px solid #ddd; font-weight: bold;">${studentName}</td>
                <td class="p-2 border font-mono text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${studentMatricule}</td>
                <td class="p-2 border" style="padding: 6px; border: 1px solid #ddd;">${studentClass}</td>
                <td class="p-2 border font-bold" style="padding: 6px; border: 1px solid #ddd; font-weight: bold; color: #1e3a8a;">${t.feeType}</td>
                <td class="p-2 border text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${t.tranche || 'Général'} - ${t.mois || 'S/D'}</td>
                <td class="p-2 border font-mono font-bold text-emerald-700 text-right" style="padding: 6px; border: 1px solid #ddd; text-align: right; color: #047857; font-weight: bold;">$${t.amount} USD</td>
                <td class="p-2 border text-[10px]" style="padding: 6px; border: 1px solid #ddd;">${statusText}</td>
              </tr>
            `;
          }).join("");

          const totalSumUSD = filteredList.reduce((sum, t) => sum + t.amount, 0);

          printWindow.document.write(`
            <html>
              <head>
                <title>Suivi des Élèves Payés - ${mySchool.name}</title>
                <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                <style>
                  body { font-family: system-ui, -apple-system, sans-serif; padding: 25px; color: #1e293b; }
                  table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                  th { background-color: #1e3a8a; color: white; padding: 8px; text-align: left; font-size: 11px; }
                  td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
                </style>
              </head>
              <body>
                <div class="max-w-6xl mx-auto space-y-6">
                  <div class="flex justify-between items-center border-b pb-4" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px;">
                    <div>
                      <h2 class="text-xl font-bold uppercase" style="font-size: 20px; font-weight: 800; color: #1e3a8a; margin: 0;">${mySchool.name}</h2>
                      <p class="text-xs text-gray-550" style="font-size: 12px; color: #475569; margin: 2px 0 0 0;">Service de Gestion Financière de l'Établissement • ${mySchool.address || 'Kinshasa, RDC'}</p>
                      <h3 class="text-sm font-black text-blue-700 mt-2" style="font-size: 13px; font-weight: 950; color: #2563eb; margin-top: 10px;">REGISTRE DES ÉLÈVES EN RÈGLE DE PAIEMENT SÉLECTIONNÉS</h3>
                    </div>
                    <div style="text-align: right;">
                      <p class="text-[10px] font-mono text-gray-400 font-bold" style="font-size: 10px; color: #94a3b8; font-family: monospace; margin: 0;">Rapport GEMA • Exporté le ${new Date().toLocaleDateString('fr-FR')}</p>
                      <p class="text-xs text-gray-550 font-semibold" style="font-size: 11px; color: #64748b; font-weight: 600; margin-top: 3px;">Total : ${filteredList.length} paiements listés</p>
                    </div>
                  </div>
                  
                  <div class="bg-gray-100 p-4 rounded-xl flex justify-between items-center text-xs font-bold font-sans" style="background-color: #f1f5f9; padding: 12px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; margin-top: 15px;">
                    <span class="text-gray-700 font-bold" style="font-size: 12px; color: #334155;">Somme cumulée des écritures imprimées :</span>
                    <span class="text-sm font-mono text-emerald-800 font-black" style="font-size: 14px; color: #065f46; font-weight: 900; font-family: monospace;">$${totalSumUSD} USD</span>
                  </div>

                  <table class="w-full text-left text-xs border border-collapse" style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <thead>
                      <tr class="bg-indigo-900 text-white font-semibold">
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Réf</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Date</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Élève</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Matricule</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Classe</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Frais</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Tranche/Mois</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase; text-align: right;">Montant</th>
                        <th style="background-color: #1e3a8a; color: white; padding: 8px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${tableRows}
                    </tbody>
                  </table>

                  <div class="flex justify-between items-center text-[10px] text-gray-400 font-mono mt-8 border-t pt-4" style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; margin-top: 40px; padding-top: 10px; font-size: 10px; color: #94a3b8; font-family: monospace;">
                    <span>Signature du gestionnaire</span>
                    <span>Document de caisse officiel GEMA</span>
                  </div>
                </div>
                <script>
                  window.onload = function() { window.print(); setTimeout(function(){ window.close(); }, 750); }
                </script>
              </body>
            </html>
          `);
          printWindow.document.close();
        };

        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Header info */}
            <div className="bg-white p-5 rounded-2xl border border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Suivi des Élèves en Règle
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Visualisez, filtrez, exportez ou imprimez la liste complète des versements de scolarité approuvés ou en attente.
                </p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handlePrintPDFSup(filteredSupReceipts)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-4.5 h-4.5 text-gray-500" />
                  Imprimer en PDF
                </button>
                <button
                  type="button"
                  onClick={handleExportExcelSup}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  <Download className="w-4.5 h-4.5 text-emerald-650" />
                  Exporter Excel
                </button>
              </div>
            </div>

            {/* Advanced Multi-Filter Panel */}
            <div className="bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
              <div className="flex items-center gap-1.5 pb-2 border-b text-xs font-bold text-slate-700">
                <Filter className="w-4 h-4 text-indigo-650" />
                <span>Paramètres des Filtres Avancés</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3.5">
                {/* Search Text input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Élève ou Matricule</label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Nom, matricule..."
                      value={supSearchQuery}
                      onChange={(e) => setSupSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl pl-8 pr-2.5 py-2 font-medium focus:bg-white focus:outline-none transition"
                    />
                  </div>
                </div>

                {/* Class selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Classe Scolaire</label>
                  <select
                    value={supClassFilter}
                    onChange={(e) => setSupClassFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                  >
                    <option value="ALL">Toutes les classes de l'établissement.</option>
                    {uniqueClasses.map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>

                {/* Option selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Option d'étude</label>
                  <select
                    value={supOptionFilter}
                    onChange={(e) => setSupOptionFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                  >
                    <option value="ALL">Toutes les options de l'établissement</option>
                    {uniqueOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {/* Fee type selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Type de Frais</label>
                  <select
                    value={supFeeTypeFilter}
                    onChange={(e) => setSupFeeTypeFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                  >
                    <option value="ALL">Tous les frais</option>
                    {uniqueFeeTypes.map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                {/* Tranche selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Tranche</label>
                  <select
                    value={supTrancheFilter}
                    onChange={(e) => setSupTrancheFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                  >
                    <option value="ALL">Toutes les tranches</option>
                    <option value="1ère">1ère Tranche</option>
                    <option value="2ème">2ème Tranche</option>
                    <option value="3ème">3ème Tranche</option>
                    <option value="Aucune">Aucune Tranche</option>
                  </select>
                </div>

                {/* Month selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Mois de scolarité</label>
                  <select
                    value={supMonthFilter}
                    onChange={(e) => setSupMonthFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                  >
                    <option value="ALL">Tous les mois</option>
                    {monthsList.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                {/* Paid Status selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Statut Élève</label>
                  <select
                    value={supPaidStatusFilter}
                    onChange={(e) => setSupPaidStatusFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-semibold text-slate-750 focus:bg-white focus:outline-none transition cursor-pointer"
                  >
                    <option value="ALL">Tous les élèves</option>
                    <option value="NOT_PAID">Élèves non-payés</option>
                  </select>
                </div>

                {/* Date accurate selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Date précise</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={supDateFilter}
                      onChange={(e) => setSupDateFilter(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 focus:bg-white focus:outline-none transition cursor-pointer"
                    />
                    {supDateFilter && (
                      <button 
                        type="button"
                        onClick={() => setSupDateFilter('')}
                        className="absolute right-2.5 top-2 text-rose-600 font-bold hover:scale-115 transition text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Filtering summary and reset */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2 border-t text-xs">
                <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-600">
                  <span>Résultats filtrés :</span>
                  <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-850 rounded-lg font-mono text-[10px] font-bold">
                    {filteredSupReceipts.length} ligne(s)
                  </span>
                  <span>pour un volume total de :</span>
                  <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-850 rounded-lg font-mono text-[10px] font-bold">
                    ${totalFilteredSum} USD
                  </span>
                </div>

                {(supSearchQuery || supClassFilter !== 'ALL' || supFeeTypeFilter !== 'ALL' || supTrancheFilter !== 'ALL' || supDateFilter || supPaidStatusFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSupSearchQuery('');
                      setSupClassFilter('ALL');
                      setSupFeeTypeFilter('ALL');
                      setSupTrancheFilter('ALL');
                      setSupDateFilter('');
                      setSupPaidStatusFilter('ALL');
                    }}
                    className="text-xs text-rose-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Réinitialiser tous les filtres
                  </button>
                )}
              </div>
            </div>

            {/* List Table Grid representation */}
            <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-55 border-b text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                    <tr>
                      <th className="p-3">Référence</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Nom complet de l'élève</th>
                      <th className="p-3">Matricule</th>
                      <th className="p-3">Classe</th>
                      <th className="p-3">Type de Frais</th>
                      <th className="p-3">Tranche / Mois</th>
                      <th className="p-3 text-right">Montant Réglé</th>
                      <th className="p-3 text-center">Contrôle / Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSupReceipts.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-400 italic font-medium">
                          Aucun élève trouvé avec les critères de filtres actifs. Modifiez vos paramètres ci-dessus.
                        </td>
                      </tr>
                    ) : (
                      filteredSupReceipts.map(tx => {
                        const student = schoolStudents.find(s => s.id === tx.studentId);
                        const isApproved = tx.approbationFinancier !== false;
                        const isUnpaid = (tx as any).isUnpaidPlaceholder;

                        return (
                          <tr key={tx.id} className={`hover:bg-slate-50 font-medium ${isUnpaid ? 'bg-rose-50/40' : ''}`}>
                            <td className="p-3 font-mono text-[10px] text-gray-400">
                              {isUnpaid ? 'IMP-NON' : `TX-${tx.id.substring(0, 6).toUpperCase()}`}
                            </td>
                            <td className="p-3 font-mono text-[10px] text-gray-500">{tx.date}</td>
                            <td className="p-3">
                              <span className="font-bold text-slate-900 block">
                                {student ? `${student.lastName} ${student.postName || ''} ${student.firstName}` : tx.emitter || 'N/A'}
                              </span>
                            </td>
                            <td className="p-3 font-mono font-bold text-blue-700">{student ? student.matricule : 'N/A'}</td>
                            <td className="p-3 text-slate-600 font-semibold">{student ? student.classLevel : 'S/D'}</td>
                            <td className="p-3">
                              {isUnpaid ? (
                                <span className="text-rose-700 italic font-medium">{tx.feeType}</span>
                              ) : (
                                <span className="font-bold text-slate-800">{tx.feeType}</span>
                              )}
                            </td>
                            <td className="p-3 font-mono text-[10px] text-slate-540 uppercase font-semibold">
                              {isUnpaid ? 'Aucune' : `${tx.tranche || 'Général'} - ${tx.mois || 'S/D'}`}
                            </td>
                            <td className="p-3 text-right font-mono font-black text-slate-700">
                              {isUnpaid ? (
                                <span className="text-rose-600">$0 USD</span>
                              ) : (
                                <span className="text-emerald-700">${tx.amount} USD</span>
                              )}
                            </td>
                            <td className="p-3 text-center whitespace-nowrap">
                              {isUnpaid ? (
                                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200">
                                  ❌ NON PAYÉ
                                </span>
                              ) : (
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                  isApproved 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' 
                                    : 'bg-amber-50 text-amber-700 border border-amber-150'
                                }`}>
                                  {isApproved ? '✓ Validé' : '⌛ En attente'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {financeTab === 'salaires' && (() => {
        const netSalary = (payBase + paySupp + payGratif + payAdvantage) - (payQpo + payIpr + payAdvance);
        const mySchoolPayments = salaryPayments.filter(p => p.schoolId === mySchool.id);

        const handleCategoryChangeLocal = (cat: string) => {
          setPayCategory(cat);
          const cfg = salaryConfigs.find(c => c.category === cat);
          const baseAmt = cfg ? cfg.amount : (cat === 'Etranger' ? 800 : cat === 'Licencié' ? 500 : 350);
          setPayBase(baseAmt);
          setPayBaseCDF((baseAmt * exchangeRate).toString());
          const qpoAmt = Math.round(baseAmt * 0.06);
          setPayQpo(qpoAmt);
          setPayQpoCDF((qpoAmt * exchangeRate).toString());
        };

        const handlePaySalarySubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (!payPersonnelId) {
            alert("Veuillez sélectionner un membre du personnel.");
            return;
          }
          const staff = personnel.find(p => p.id === payPersonnelId);
          if (!staff) return;

          const newPayment: SalaryPayment = {
            id: 'sp-' + Date.now(),
            schoolId: mySchool.id,
            personnelId: payPersonnelId,
            personnelName: staff.fullName,
            category: payCategory,
            baseSalary: payBase,
            supplementaryHours: paySupp,
            gratification: payGratif,
            advantages: payAdvantage,
            qpo: payQpo,
            ipr: payIpr,
            advance: payAdvance,
            netToPay: netSalary,
            date: new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
            employerSignature: payEmployerSig,
            employeeSignature: payEmployeeSig || staff.fullName
          };

          onUpdateSalaryPayments([newPayment, ...salaryPayments]);

          // Deduct from Treasury register
          const newTx: FinancialTransaction = {
            id: 'tx-' + Date.now(),
            schoolId: mySchool.id,
            type: 'DEPENSE',
            feeType: 'Technique',
            amount: netSalary,
            date: new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
            emitter: 'CMSM - Service de Paie',
            receiver: staff.fullName,
            receiptNumber: 'PAI-' + Date.now().toString().slice(-6),
            status: 'Payé',
            description: `Règlement Salaire Catégorie ${payCategory} - Net perçu`
          };
          onUpdateTransactions([newTx, ...transactions]);

          alert(`Le versement de salaire de $${netSalary} USD pour ${staff.fullName} a été enregistré avec succès !`);
          
          setPayPersonnelId('');
          setPaySupp(0);
          setPayGratif(0);
          setPayAdvantage(0);
          setPayAdvance(0);
          setPayEmployeeSig('');
        };

        const handleSaveSalaryConfigsLocal = (e: React.FormEvent) => {
          e.preventDefault();
          const updatedConfigs = [
            { id: 'sal-1', schoolId: mySchool.id, category: 'Etranger', amount: editCategorySalaries.Etranger },
            { id: 'sal-2', schoolId: mySchool.id, category: 'Gradué', amount: editCategorySalaries.Gradué },
            { id: 'sal-3', schoolId: mySchool.id, category: 'Licencié', amount: editCategorySalaries.Licencié }
          ];
          onUpdateSalaryConfigs(updatedConfigs);
          alert("Grille salariale par catégorie mise à jour avec succès !");
        };

        const handlePrintPayslip = (p: SalaryPayment) => {
          const printWindow = window.open('', '_blank');
          if (!printWindow) {
            window.print();
            return;
          }
          
          const exchangeRateApplied = exchangeRate;
          const baseSalaryCDF = Math.round(p.baseSalary * exchangeRateApplied);
          const supplementaryHoursCDF = Math.round(p.supplementaryHours * exchangeRateApplied);
          const gratificationCDF = Math.round(p.gratification * exchangeRateApplied);
          const advantagesCDF = Math.round(p.advantages * exchangeRateApplied);
          const qpoCDF = Math.round(p.qpo * exchangeRateApplied);
          const iprCDF = Math.round(p.ipr * exchangeRateApplied);
          const advanceCDF = Math.round(p.advance * exchangeRateApplied);
          
          const totalGainsUSD = p.baseSalary + p.supplementaryHours + p.gratification + p.advantages;
          const totalGainsCDF = Math.round(totalGainsUSD * exchangeRateApplied);
          const totalLossUSD = p.qpo + p.ipr + p.advance;
          const totalLossCDF = Math.round(totalLossUSD * exchangeRateApplied);
          const netToPayCDF = Math.round(p.netToPay * exchangeRateApplied);

          printWindow.document.write(`
            <html>
              <head>
                <title>Bulletin de Paie / Payslip - ${p.personnelName}</title>
                <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                <style>
                  @media print {
                    @page {
                      size: A4 portrait;
                      margin: 8mm 10mm 8mm 10mm;
                    }
                    body {
                      -webkit-print-color-adjust: exact !important;
                      print-color-adjust: exact !important;
                      background-color: #fff !important;
                      color: #000 !important;
                      padding: 0 !important;
                    }
                    .print-container {
                      border-width: 2px !important;
                      padding: 12px !important;
                      margin: 0 !important;
                      box-shadow: none !important;
                      max-width: 100% !important;
                      border-radius: 4px !important;
                    }
                    .print-spacing {
                      margin-top: 8px !important;
                      margin-bottom: 8px !important;
                      gap: 8px !important;
                    }
                    .print-table th, .print-table td {
                      padding: 5px 8px !important;
                      font-size: 10px !important;
                    }
                    .signature-box {
                      margin-top: 15px !important;
                    }
                    .signature-line {
                      height: 45px !important;
                    }
                  }
                  body {
                    font-family: system-ui, -apple-system, sans-serif;
                    padding: 30px;
                    color: #1e293b;
                    background-color: #f1f5f9;
                  }
                  .print-container {
                    background-color: #fff;
                    max-width: 190mm;
                    margin: 0 auto;
                    border: 4px solid #0f172a;
                    padding: 24px;
                    border-radius: 12px;
                    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                  }
                </style>
              </head>
              <body>
                <div class="print-container space-y-4">
                  <!-- Header -->
                  <div class="flex justify-between items-start border-b pb-3 print-spacing">
                    <div>
                      <h1 class="text-lg font-black text-indigo-900 uppercase leading-none">${mySchool.name}</h1>
                      <p class="text-[10px] text-slate-500 mt-1">${mySchool.address || 'Kindu, Maniema, RDC'}</p>
                      <p class="text-[9px] font-mono text-slate-400">ID Établissement: ${mySchool.id}</p>
                    </div>
                    <div class="text-right flex flex-col items-end">
                      <span class="px-2.5 py-0.5 bg-indigo-900 text-white font-mono text-[9px] font-bold uppercase tracking-wider rounded">BULLETIN DE PAIE</span>
                      <p class="text-[9px] text-slate-400 font-mono mt-1">Généré le ${p.date}</p>
                      <p class="text-[9px] text-indigo-700 font-black font-mono mt-0.5">Taux : 1 USD = ${exchangeRateApplied} FC</p>
                    </div>
                  </div>

                  <!-- Employee details -->
                  <div class="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border print-spacing">
                    <div>
                      <h3 class="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Informations de l'Employé</h3>
                      <p class="text-xs font-black text-slate-900 mt-0.5">${p.personnelName}</p>
                      <p class="text-[10px] text-slate-600">Catégorie : <span class="font-bold text-indigo-700">${p.category}</span></p>
                    </div>
                    <div>
                      <h3 class="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Période & Trésorerie</h3>
                      <p class="text-xs font-semibold text-slate-900 mt-0.5">Date : ${p.date}</p>
                      <p class="text-[10px] text-slate-600">Réf : SL-${p.id.substring(3,9).toUpperCase()}</p>
                    </div>
                  </div>

                  <!-- Details Table -->
                  <table class="w-full text-[11px] text-left border print-table">
                    <thead>
                      <tr class="bg-indigo-900 text-white font-bold uppercase">
                        <th class="p-2 border">Rubrique du Salaire</th>
                        <th class="p-2 border text-right">Gains (FC / USD)</th>
                        <th class="p-2 border text-right">Retenues (FC / USD)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="border-b">
                        <td class="p-2 font-semibold border text-slate-700">Salaire de Base Catégoriel</td>
                        <td class="p-2 text-right border text-slate-800">
                          <div class="font-bold">${baseSalaryCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-slate-400 font-mono">$${p.baseSalary.toFixed(2)}</div>
                        </td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                      </tr>
                      <tr class="border-b">
                        <td class="p-2 font-semibold border text-slate-700">Heures Supplémentaires / Prime</td>
                        <td class="p-2 text-right border text-indigo-600">
                          <div class="font-bold">+${supplementaryHoursCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-slate-400 font-mono">+$${p.supplementaryHours.toFixed(2)}</div>
                        </td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                      </tr>
                      <tr class="border-b">
                        <td class="p-2 font-semibold border text-slate-700">Gratification Exceptionnelle / Prime de Rendement</td>
                        <td class="p-2 text-right border text-indigo-600">
                          <div class="font-bold">+${gratificationCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-slate-400 font-mono">+$${p.gratification.toFixed(2)}</div>
                        </td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                      </tr>
                      <tr class="border-b">
                        <td class="p-2 font-semibold border text-slate-700">Indemnités & Allocations</td>
                        <td class="p-2 text-right border text-indigo-600">
                          <div class="font-bold">+${advantagesCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-slate-400 font-mono">+$${p.advantages.toFixed(2)}</div>
                        </td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                      </tr>
                      <tr class="border-b bg-red-50/20">
                        <td class="p-2 font-semibold border text-red-800">Retenue QPO (6%)</td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                        <td class="p-2 text-right border text-red-600">
                          <div class="font-bold">-${qpoCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-red-400 font-mono">-$${p.qpo.toFixed(2)}</div>
                        </td>
                      </tr>
                      <tr class="border-b bg-red-50/20">
                        <td class="p-2 font-semibold border text-red-800">Retenue Impôt sur le Revenu (IPR)</td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                        <td class="p-2 text-right border text-red-600">
                          <div class="font-bold">-${iprCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-red-400 font-mono">-$${p.ipr.toFixed(2)}</div>
                        </td>
                      </tr>
                      <tr class="border-b bg-red-50/20">
                        <td class="p-2 font-semibold border text-red-800">Retenue Avance sur Salaire / acomptes</td>
                        <td class="p-2 text-right font-mono border text-slate-400">-</td>
                        <td class="p-2 text-right border text-red-600">
                          <div class="font-bold">-${advanceCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-red-400 font-mono">-$${p.advance.toFixed(2)}</div>
                        </td>
                      </tr>
                      <tr class="border-b font-bold bg-slate-50">
                        <td class="p-2 border text-slate-700">Sous-Totaux</td>
                        <td class="p-2 text-right border text-slate-800">
                          <div class="font-bold">+${totalGainsCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-slate-400 font-mono">$${totalGainsUSD.toFixed(2)}</div>
                        </td>
                        <td class="p-2 text-right border text-red-600">
                          <div class="font-bold">-${totalLossCDF.toLocaleString()} FC</div>
                          <div class="text-[9px] text-red-400 font-mono">-$${totalLossUSD.toFixed(2)}</div>
                        </td>
                      </tr>
                      <tr class="bg-indigo-50 border-t-2 border-indigo-900 font-black">
                        <td class="p-2 border text-indigo-900 text-[11px] font-black uppercase">MONTANT NET PAYÉ</td>
                        <td colspan="2" class="p-2 text-right border text-indigo-950 font-black text-xs">
                          <div class="text-sm text-indigo-950 font-black">${netToPayCDF.toLocaleString()} FC</div>
                          <div class="text-[10px] text-indigo-750 font-bold">$${p.netToPay.toFixed(2)} USD</div>
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <!-- Signatures -->
                  <div class="grid grid-cols-2 gap-4 pt-4 text-center text-[10px] signature-box">
                    <div class="space-y-2">
                      <p class="font-bold text-slate-600 uppercase border-b pb-0.5">Signature du Bénéficiaire (Employé)</p>
                      <div class="h-10 flex items-center justify-center italic text-slate-400 text-[9px] signature-line">
                        ${p.employeeSignature}
                      </div>
                    </div>
                    <div class="space-y-2">
                      <p class="font-bold text-slate-600 uppercase border-b pb-0.5">Signature autorisée (Employeur)</p>
                      <div class="h-10 flex items-center justify-center italic text-slate-400 text-[9px] signature-line">
                        ${p.employerSignature}
                      </div>
                    </div>
                  </div>
                </div>
                <script>
                  window.onload = function() { window.print(); setTimeout(function(){ window.close(); }, 750); }
                </script>
              </body>
            </html>
          `);
          printWindow.document.close();
        };

        const handlePrintPayrollList = () => {
          const printWindow = window.open('', '_blank');
          if (!printWindow) {
            window.print();
            return;
          }

          const paymentsToPrint = mySchoolPayments;
          const tableRows = paymentsToPrint.map((p, index) => {
            const baseSalaryCDF = Math.round(p.baseSalary * exchangeRate);
            const totalGainsUSD = p.supplementaryHours + p.gratification + p.advantages;
            const totalGainsCDF = Math.round(totalGainsUSD * exchangeRate);
            const totalLossUSD = p.qpo + p.ipr + p.advance;
            const totalLossCDF = Math.round(totalLossUSD * exchangeRate);
            const netSalaryUSD = p.netToPay;
            const netSalaryCDF = Math.round(netSalaryUSD * exchangeRate);

            return `
              <tr class="${index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'} border-b border-slate-200">
                <td class="p-2.5 font-mono text-[10px] text-slate-500 text-center border-r border-slate-200" style="padding: 10px; border: 1px solid #e2e8f0; text-align: center; font-family: monospace;">${p.date}</td>
                <td class="p-2.5 font-bold text-slate-900 border-r border-slate-200" style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; color: #0f172a;">${p.personnelName}</td>
                <td class="p-2.5 font-semibold text-center border-r border-slate-200" style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">
                  <span class="px-2 py-0.5 bg-indigo-50 text-indigo-750 rounded text-[9px] font-bold" style="background-color: #f0fdf4; color: #166534; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">${p.category}</span>
                </td>
                <td class="p-2.5 text-right border-r border-slate-200" style="padding: 10px; border: 1px solid #e2e8f0; text-align: right;">
                  <div class="font-mono text-xs font-semibold text-slate-800" style="font-family: monospace; font-size: 11px; font-weight: 600; color: #1e293b;">$${p.baseSalary.toFixed(2)}</div>
                  <div class="text-[9px] text-slate-400 font-mono" style="font-family: monospace; font-size: 9px; color: #94a3b8;">${baseSalaryCDF.toLocaleString()} FC</div>
                </td>
                <td class="p-2.5 text-right border-r border-slate-200" style="padding: 10px; border: 1px solid #e2e8f0; text-align: right;">
                  <div class="font-mono text-xs font-semibold text-emerald-700" style="font-family: monospace; font-size: 11px; font-weight: 600; color: #047857;">+$${totalGainsUSD.toFixed(2)}</div>
                  <div class="text-[9px] text-emerald-500 font-mono" style="font-family: monospace; font-size: 9px; color: #10b981;">+${totalGainsCDF.toLocaleString()} FC</div>
                </td>
                <td class="p-2.5 text-right border-r border-slate-200" style="padding: 10px; border: 1px solid #e2e8f0; text-align: right;">
                  <div class="font-mono text-xs font-semibold text-red-650" style="font-family: monospace; font-size: 11px; font-weight: 600; color: #b91c1c;">-$${totalLossUSD.toFixed(2)}</div>
                  <div class="text-[9px] text-red-400 font-mono" style="font-family: monospace; font-size: 9px; color: #f87171;">-${totalLossCDF.toLocaleString()} FC</div>
                </td>
                <td class="p-2.5 text-right font-bold bg-indigo-50/20" style="padding: 10px; border: 1px solid #e2e8f0; text-align: right; background-color: #f8fafc; font-weight: bold;">
                  <div class="font-mono text-xs text-indigo-950 font-black" style="font-family: monospace; font-size: 11px; font-weight: 900; color: #1e1b4b;">$${netSalaryUSD.toFixed(2)} USD</div>
                  <div class="text-[10px] text-indigo-700 font-black font-mono" style="font-family: monospace; font-size: 10px; font-weight: 900; color: #4338ca;">${netSalaryCDF.toLocaleString()} FC</div>
                </td>
              </tr>
            `;
          }).join("");

          const totalBaseUSD = paymentsToPrint.reduce((sum, p) => sum + p.baseSalary, 0);
          const totalBaseCDF = Math.round(totalBaseUSD * exchangeRate);
          const totalGainsUSD = paymentsToPrint.reduce((sum, p) => sum + (p.supplementaryHours + p.gratification + p.advantages), 0);
          const totalGainsCDF = Math.round(totalGainsUSD * exchangeRate);
          const totalLossUSD = paymentsToPrint.reduce((sum, p) => sum + (p.qpo + p.ipr + p.advance), 0);
          const totalLossCDF = Math.round(totalLossUSD * exchangeRate);
          const totalNetUSD = paymentsToPrint.reduce((sum, p) => sum + p.netToPay, 0);
          const totalNetCDF = Math.round(totalNetUSD * exchangeRate);

          printWindow.document.write(`
            <html>
              <head>
                <title>Livre de Paie - A4 Landscape - ${mySchool.name}</title>
                <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                <style>
                  @media print {
                    @page {
                      size: A4 landscape;
                      margin: 10mm;
                    }
                    body {
                      -webkit-print-color-adjust: exact !important;
                      print-color-adjust: exact !important;
                      background-color: #fff !important;
                      color: #000 !important;
                      padding: 0 !important;
                    }
                    .no-print {
                      display: none !important;
                    }
                    .page-container {
                      box-shadow: none !important;
                      border: none !important;
                      padding: 0 !important;
                      max-width: 100% !important;
                      min-height: auto !important;
                    }
                  }
                  body {
                    font-family: system-ui, -apple-system, sans-serif;
                    color: #1e293b;
                    background-color: #f1f5f9;
                    padding: 25px;
                  }
                  .page-container {
                    background-color: #fff;
                    max-width: 297mm;
                    margin: 0 auto;
                    padding: 15mm;
                    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                    border-radius: 12px;
                    border: 1px solid #cbd5e1;
                  }
                </style>
              </head>
              <body>
                <div class="page-container space-y-6">
                  <!-- Official Header -->
                  <div class="flex justify-between items-start border-b-2 border-slate-800 pb-4">
                    <div>
                      <h1 class="text-xl font-black text-indigo-900 uppercase" style="font-size: 18px; font-weight: 900; color: #1e3a8a; margin: 0; text-transform: uppercase;">REPUBLIQUE DEMOCRATIQUE DU CONGO</h1>
                      <p class="text-xs text-slate-500 font-bold uppercase tracking-wider" style="font-size: 10px; color: #475569; margin: 2px 0 0 0;">PROVINCE DU MANIEMA • DIVISION PROVINCIALE DE L'EPST</p>
                      <h2 class="text-lg font-extrabold text-slate-850 mt-1" style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 5px;">${mySchool.name}</h2>
                      <p class="text-[10px] text-slate-500" style="font-size: 9px; color: #64748b;">${mySchool.address || 'Kindu, Maniema, RDC'}</p>
                    </div>
                    <div class="text-right">
                      <div class="inline-block px-3 py-1 bg-indigo-900 text-white font-mono text-[10px] font-bold uppercase tracking-widest rounded mb-2" style="background-color: #1e3a8a; color: white; padding: 4px 10px; border-radius: 4px; font-weight: bold; font-family: monospace; font-size: 10px;">LIVRE DE PAIE DES AGENTS (A4)</div>
                      <p class="text-[10px] text-slate-400 font-mono" style="font-size: 9px; color: #94a3b8; font-family: monospace; margin: 0;">Date d'exportation : ${new Date().toLocaleDateString('fr-FR')}</p>
                      <p class="text-xs text-indigo-700 font-black font-mono mt-1" style="font-size: 11px; font-weight: 900; color: #2563eb; font-family: monospace;">Taux appliqué : 1 USD = ${exchangeRate} FC</p>
                    </div>
                  </div>

                  <!-- Statistics Overview Tiles -->
                  <div class="grid grid-cols-4 gap-4" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px;">
                    <div class="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center" style="background-color: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; text-align: center;">
                      <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider" style="font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase;">Agents Rémunérés</span>
                      <p class="text-lg font-black text-slate-850 mt-1" style="font-size: 18px; font-weight: 900; color: #0f172a; margin: 4px 0 0 0;">${paymentsToPrint.length}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center" style="background-color: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; text-align: center;">
                      <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider" style="font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase;">Masse Salariale Base</span>
                      <p class="text-lg font-mono font-black text-indigo-900 mt-1" style="font-size: 16px; font-weight: 950; color: #1e3a8a; font-family: monospace; margin: 4px 0 0 0;">$${totalBaseUSD.toFixed(2)} USD</p>
                      <p class="text-[10px] text-slate-500 font-mono" style="font-size: 9px; color: #64748b; font-family: monospace; margin: 0;">${totalBaseCDF.toLocaleString()} FC</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center" style="background-color: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; text-align: center;">
                      <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider" style="font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase;">Total Retenues Légales</span>
                      <p class="text-lg font-mono font-black text-red-600 mt-1" style="font-size: 16px; font-weight: 950; color: #dc2626; font-family: monospace; margin: 4px 0 0 0;">-$${totalLossUSD.toFixed(2)} USD</p>
                      <p class="text-[10px] text-red-400 font-mono" style="font-size: 9px; color: #f87171; font-family: monospace; margin: 0;">-${totalLossCDF.toLocaleString()} FC</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center" style="background-color: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; text-align: center;">
                      <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider" style="font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase;">Total Net Décaissé</span>
                      <p class="text-lg font-mono font-black text-emerald-800 mt-1" style="font-size: 18px; font-weight: 950; color: #065f46; font-family: monospace; margin: 4px 0 0 0;">$${totalNetUSD.toFixed(2)} USD</p>
                      <p class="text-[10px] text-emerald-600 font-mono font-bold" style="font-size: 10px; color: #047857; font-weight: 700; font-family: monospace; margin: 0;">${totalNetCDF.toLocaleString()} FC</p>
                    </div>
                  </div>

                  <!-- Book list Table -->
                  <table class="w-full text-left text-xs border border-collapse" style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <thead>
                      <tr class="bg-indigo-900 text-white font-bold" style="background-color: #1e3a8a; color: white;">
                        <th class="p-2.5 border" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: center; width: 100px;">Date</th>
                        <th class="p-2.5 border" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: left;">Nom & Prénom de l'Agent</th>
                        <th class="p-2.5 border" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: center; width: 120px;">Catégorie</th>
                        <th class="p-2.5 border text-right" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: right; width: 150px;">Salaire de Base</th>
                        <th class="p-2.5 border text-right" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: right; width: 150px;">Primes & Alloc.</th>
                        <th class="p-2.5 border text-right" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: right; width: 150px;">Total Retenues</th>
                        <th class="p-2.5 border text-right" style="padding: 10px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; text-align: right; width: 180px;">Montant Net Payé</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${paymentsToPrint.length === 0 ? `
                        <tr>
                          <td colspan="7" class="p-8 text-center text-slate-400 italic" style="padding: 40px; text-align: center; color: #94a3b8; font-style: italic;">
                            Aucune écriture de paie n'a été saisie pour l'instant.
                          </td>
                        </tr>
                      ` : `
                        ${tableRows}
                        <!-- Total Sum Row -->
                        <tr class="bg-indigo-50/40 font-black border-t-2 border-indigo-900" style="background-color: #f1f5f9; font-weight: 900; border-top: 2px solid #1e3a8a;">
                          <td colspan="3" class="p-3 border text-indigo-950 font-bold uppercase text-right" style="padding: 12px; border: 1px solid #cbd5e1; text-align: right; color: #1e1b4b; font-size: 11px;">TOTAUX GÉNÉRAUX DÉCAISSÉS</td>
                          <td class="p-3 border text-right font-mono" style="padding: 12px; border: 1px solid #cbd5e1; text-align: right; font-family: monospace;">
                            <div style="font-size: 12px; color: #0f172a;">$${totalBaseUSD.toFixed(2)}</div>
                            <div style="font-size: 9px; color: #64748b; font-weight: normal;">${totalBaseCDF.toLocaleString()} FC</div>
                          </td>
                          <td class="p-3 border text-right font-mono text-emerald-800" style="padding: 12px; border: 1px solid #cbd5e1; text-align: right; font-family: monospace; color: #065f46;">
                            <div style="font-size: 12px;">+$${totalGainsUSD.toFixed(2)}</div>
                            <div style="font-size: 9px; color: #10b981; font-weight: normal;">+${totalGainsCDF.toLocaleString()} FC</div>
                          </td>
                          <td class="p-3 border text-right font-mono text-red-700" style="padding: 12px; border: 1px solid #cbd5e1; text-align: right; font-family: monospace; color: #b91c1c;">
                            <div style="font-size: 12px;">-$${totalLossUSD.toFixed(2)}</div>
                            <div style="font-size: 9px; color: #f87171; font-weight: normal;">-${totalLossCDF.toLocaleString()} FC</div>
                          </td>
                          <td class="p-3 border text-right font-mono text-indigo-950 bg-indigo-50" style="padding: 12px; border: 1px solid #cbd5e1; text-align: right; font-family: monospace; background-color: #e0e7ff; color: #1e1b4b;">
                            <div style="font-size: 13px; font-weight: 900;">$${totalNetUSD.toFixed(2)} USD</div>
                            <div style="font-size: 11px; font-weight: 900; color: #4338ca;">${totalNetCDF.toLocaleString()} FC</div>
                          </td>
                        </tr>
                      `}
                    </tbody>
                  </table>

                  <!-- Signatures block styled for standard A4 document layout -->
                  <div class="grid grid-cols-3 gap-6 pt-10 text-center text-xs" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin-top: 40px; text-align: center; font-size: 12px;">
                    <div class="space-y-4">
                      <p class="font-bold text-slate-700 uppercase border-b pb-1" style="font-weight: 700; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; color: #334155;">Établi par le Comptable</p>
                      <div class="h-20 flex flex-col justify-end italic text-slate-400 text-[10px]" style="height: 80px; display: flex; flex-direction: column; justify-content: flex-end; color: #94a3b8; font-size: 10px; font-style: italic;">
                        <span>Signature & Date</span>
                      </div>
                    </div>
                    <div class="space-y-4">
                      <p class="font-bold text-slate-700 uppercase border-b pb-1" style="font-weight: 700; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; color: #334155;">Vérifié par l'Auditeur Interne</p>
                      <div class="h-20 flex flex-col justify-end italic text-slate-400 text-[10px]" style="height: 80px; display: flex; flex-direction: column; justify-content: flex-end; color: #94a3b8; font-size: 10px; font-style: italic;">
                        <span>Visa & Date</span>
                      </div>
                    </div>
                    <div class="space-y-4">
                      <p class="font-bold text-slate-700 uppercase border-b pb-1" style="font-weight: 700; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; color: #334155;">Approuvé par le Directeur</p>
                      <div class="h-20 flex flex-col justify-end italic text-slate-400 text-[10px]" style="height: 80px; display: flex; flex-direction: column; justify-content: flex-end; color: #94a3b8; font-size: 10px; font-style: italic;">
                        <span>Signature, Sceau & Date</span>
                      </div>
                    </div>
                  </div>

                  <div class="flex justify-between items-center text-[9px] text-gray-400 font-mono mt-12 border-t pt-4" style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e2e8f0; margin-top: 48px; padding-top: 16px; font-size: 9px; color: #94a3b8; font-family: monospace;">
                    <span>Document de Comptabilité Publique - Réf: GEMA/LIVRE-PAIE/${mySchool.id}</span>
                    <span>Page 1 / 1 (A4 paysage)</span>
                  </div>
                </div>

                <script>
                  window.onload = function() {
                    window.print();
                    setTimeout(function(){ window.close(); }, 750);
                  }
                </script>
              </body>
            </html>
          `);
          printWindow.document.close();
        };

        const schoolPersonnel = personnel.filter(p => p.schoolId === mySchool.id);

        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Payroll Header */}
            <div className="bg-white p-5 rounded-2xl border border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  Paiement des Salaires & Fiches de Paie
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Gérez la rémunération mensuelle des enseignants et agents du Complexe Scolaire Mapon selon les diplômes et retenues légales.
                </p>
              </div>
              {userRole === 'FINANCIER' && (
                <button
                  type="button"
                  onClick={() => setShowSalaryConfigModal(true)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs cursor-pointer transition font-mono uppercase tracking-wider shrink-0"
                >
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  Grille des Salaires
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pay Salary Column */}
              <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
                <div className="flex items-center gap-1.5 pb-2 border-b text-xs font-bold text-slate-700">
                  <Plus className="w-4 h-4 text-emerald-650" />
                  <span>Enregistrer un Nouveau Paiement de Salaire</span>
                </div>

                {userRole !== 'FINANCIER' ? (
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-center space-y-2">
                    <Lock className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">Lecture Seule (Mode Surveillance)</p>
                    <p className="text-[11px] text-slate-500">Seul le Comptable Financier de l'établissement est autorisé à saisir et valider de nouvelles fiches de paie dans la trésorerie de l'école.</p>
                  </div>
                ) : (
                  <form onSubmit={handlePaySalarySubmit} className="space-y-4">
                    <div className="space-y-4">
                      {/* Search and Select Agent */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-gray-500 uppercase block">Rechercher & Sélectionner l'Agent Bénéficiaire *</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Tapez pour filtrer par nom..."
                              value={agentSearchQuery}
                              onChange={(e) => setAgentSearchQuery(e.target.value)}
                              className="w-full bg-white border p-2 text-xs rounded-lg pl-8 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                            {agentSearchQuery && (
                              <button
                                type="button"
                                onClick={() => setAgentSearchQuery('')}
                                className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600 font-bold text-xs"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                          <select
                            required
                            value={payPersonnelId}
                            onChange={(e) => setPayPersonnelId(e.target.value)}
                            className="w-full bg-white border p-2 text-xs rounded-lg font-bold"
                          >
                            <option value="">
                              -- Choisir l'agent ({
                                schoolPersonnel.filter(p => {
                                  if (!agentSearchQuery.trim()) return true;
                                  return p.fullName.toLowerCase().includes(agentSearchQuery.toLowerCase()) || 
                                         p.role.toLowerCase().includes(agentSearchQuery.toLowerCase());
                                }).length
                              } trouvé(s)) --
                            </option>
                            {schoolPersonnel.filter(p => {
                              if (!agentSearchQuery.trim()) return true;
                              return p.fullName.toLowerCase().includes(agentSearchQuery.toLowerCase()) || 
                                     p.role.toLowerCase().includes(agentSearchQuery.toLowerCase());
                            }).map(p => (
                              <option key={p.id} value={p.id}>{p.fullName} ({p.role})</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Select Category */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Catégorie de Diplôme *</label>
                        <select
                          value={payCategory}
                          onChange={(e) => handleCategoryChangeLocal(e.target.value)}
                          className="w-full bg-white border p-2 text-xs rounded-lg font-bold text-indigo-750"
                        >
                          <option value="Gradué">Gradué (FC Base)</option>
                          <option value="Licencié">Licencié (FC Base)</option>
                          <option value="Etranger">Etranger (FC Base)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border">
                      {/* Base Salary */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-550 uppercase">Salaire de base (FC)</label>
                        <input
                          type="number"
                          required
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={payBaseCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPayBaseCDF(val);
                            setPayBase(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-gray-400 font-mono block mt-0.5">Équiv: ${payBase}</span>
                      </div>

                      {/* Supplementary Hours */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-550 uppercase">Heures supp / Prime (FC)</label>
                        <input
                          type="number"
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={paySuppCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaySuppCDF(val);
                            setPaySupp(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-gray-400 font-mono block mt-0.5">Équiv: ${paySupp}</span>
                      </div>

                      {/* Gratification */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-550 uppercase">Gratification (FC)</label>
                        <input
                          type="number"
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={payGratifCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPayGratifCDF(val);
                            setPayGratif(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-gray-400 font-mono block mt-0.5">Équiv: ${payGratif}</span>
                      </div>

                      {/* Advantages */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-550 uppercase">Indemnités (FC)</label>
                        <input
                          type="number"
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={payAdvantageCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPayAdvantageCDF(val);
                            setPayAdvantage(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-gray-400 font-mono block mt-0.5">Équiv: ${payAdvantage}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-red-50/10 p-3 rounded-xl border border-red-100">
                      {/* QPO */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-red-800 uppercase">Retenue QPO (FC)</label>
                        <input
                          type="number"
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={payQpoCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPayQpoCDF(val);
                            setPayQpo(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-red-600 font-mono block mt-0.5">Équiv: ${payQpo}</span>
                      </div>

                      {/* IPR */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-red-800 uppercase">Retenue IPR (FC)</label>
                        <input
                          type="number"
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={payIprCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPayIprCDF(val);
                            setPayIpr(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-red-600 font-mono block mt-0.5">Équiv: ${payIpr}</span>
                      </div>

                      {/* Advance */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-red-800 uppercase">Avance Salaire (FC)</label>
                        <input
                          type="number"
                          className="w-full bg-white border p-1.5 text-xs rounded-md"
                          value={payAdvanceCDF}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPayAdvanceCDF(val);
                            setPayAdvance(parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0);
                          }}
                        />
                        <span className="text-[8px] text-red-600 font-mono block mt-0.5">Équiv: ${payAdvance}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Employer Sig */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Signature Employeur *</label>
                        <input
                          type="text"
                          required
                          className="w-full bg-white border p-2 text-xs rounded-lg"
                          value={payEmployerSig}
                          onChange={(e) => setPayEmployerSig(e.target.value)}
                        />
                      </div>

                      {/* Employee Sig */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">Signature Employé (Acomptes) *</label>
                        <input
                          type="text"
                          required
                          placeholder="Nom ou mention de signature"
                          className="w-full bg-white border p-2 text-xs rounded-lg"
                          value={payEmployeeSig}
                          onChange={(e) => setPayEmployeeSig(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                      <div>
                        <span className="text-[10px] font-bold text-indigo-850 uppercase tracking-wide">Net à percevoir calculé :</span>
                        <p className="text-2xl font-black text-indigo-950 mt-1 font-mono">${netSalary} USD</p>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-3 bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs rounded-xl cursor-pointer transition flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        Valider & Payer
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Salary Configuration Category Column */}
              <div className="bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
                <div className="flex items-center gap-1.5 pb-2 border-b text-xs font-bold text-slate-700">
                  <CreditCard className="w-4 h-4 text-indigo-650" />
                  <span>Grille de Base par Diplôme</span>
                </div>

                <form onSubmit={handleSaveSalaryConfigsLocal} className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-600">Etranger :</span>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            disabled={userRole !== 'FINANCIER'}
                            className="w-32 bg-slate-50 border p-1 text-right rounded font-mono font-bold focus:ring-1 focus:ring-indigo-500"
                            value={editCategorySalariesCDF.Etranger}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCategorySalariesCDF(prev => ({ ...prev, Etranger: val }));
                              setEditCategorySalaries(prev => ({ ...prev, Etranger: parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0 }));
                            }}
                          />
                          <span className="text-[10px] text-gray-400 font-mono">FC</span>
                        </div>
                        <span className="text-[9px] text-indigo-600 font-mono">Équiv: ${editCategorySalaries.Etranger}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-600">Licencié (BAC+5) :</span>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            disabled={userRole !== 'FINANCIER'}
                            className="w-32 bg-slate-50 border p-1 text-right rounded font-mono font-bold focus:ring-1 focus:ring-indigo-500"
                            value={editCategorySalariesCDF.Licencié}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCategorySalariesCDF(prev => ({ ...prev, Licencié: val }));
                              setEditCategorySalaries(prev => ({ ...prev, Licencié: parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0 }));
                            }}
                          />
                          <span className="text-[10px] text-gray-400 font-mono">FC</span>
                        </div>
                        <span className="text-[9px] text-indigo-600 font-mono">Équiv: ${editCategorySalaries.Licencié}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-600">Gradué (BAC+3) :</span>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            disabled={userRole !== 'FINANCIER'}
                            className="w-32 bg-slate-50 border p-1 text-right rounded font-mono font-bold focus:ring-1 focus:ring-indigo-500"
                            value={editCategorySalariesCDF.Gradué}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCategorySalariesCDF(prev => ({ ...prev, Gradué: val }));
                              setEditCategorySalaries(prev => ({ ...prev, Gradué: parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0 }));
                            }}
                          />
                          <span className="text-[10px] text-gray-400 font-mono">FC</span>
                        </div>
                        <span className="text-[9px] text-indigo-600 font-mono">Équiv: ${editCategorySalaries.Gradué}</span>
                      </div>
                    </div>
                  </div>

                  {userRole === 'FINANCIER' && (
                    <button
                      type="submit"
                      className="w-full px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-[11px] rounded-lg transition"
                    >
                      Enregistrer la Grille
                    </button>
                  )}
                </form>

                <div className="bg-amber-50/50 border border-amber-150 p-3 rounded-xl space-y-1.5">
                  <span className="text-[9px] font-bold text-amber-850 uppercase tracking-wide flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Informations du Maniema
                  </span>
                  <p className="text-[10px] text-amber-700 leading-relaxed">
                    Les barèmes sont modifiables par le Financier et approuvés par le Directeur principal. Toutes les transactions de paie impactent directement la comptabilité du site.
                  </p>
                </div>
              </div>
            </div>

            {/* Salary Payments Log */}
            <div className="bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-4.5 h-4.5 text-indigo-650" />
                  Registre Historique des Versements de Salaires
                </span>
                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-start">
                  <span className="px-2 py-0.5 bg-slate-100 border text-slate-700 rounded-lg text-[10px] font-mono font-bold">
                    {mySchoolPayments.length} versements enregistrés
                  </span>
                  {mySchoolPayments.length > 0 && (
                    <button
                      type="button"
                      id="btn-print-payroll-list"
                      onClick={handlePrintPayrollList}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer select-none transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Imprimer Liste de Paie (A4 Paysage)
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold">
                      <th className="p-3 border">Date</th>
                      <th className="p-3 border">Nom de l'Agent</th>
                      <th className="p-3 border">Diplôme / Catégorie</th>
                      <th className="p-3 border text-right">Salaire Base</th>
                      <th className="p-3 border text-right">Primes/Gains</th>
                      <th className="p-3 border text-right">Retenues (IPR/QPO)</th>
                      <th className="p-3 border text-right">Net à payer</th>
                      <th className="p-3 border text-center">Fiche A4</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mySchoolPayments.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-gray-400 italic">
                          Aucun versement de salaire n'a été effectué pour l'instant.
                        </td>
                      </tr>
                    ) : (
                      mySchoolPayments.map(p => {
                        const totalGains = p.supplementaryHours + p.gratification + p.advantages;
                        const totalLoss = p.qpo + p.ipr + p.advance;
                        return (
                          <tr key={p.id} className="hover:bg-slate-50 border-b">
                            <td className="p-3 border font-mono text-[10px]">{p.date}</td>
                            <td className="p-3 border font-bold text-slate-900">{p.personnelName}</td>
                            <td className="p-3 border font-semibold text-slate-650">
                              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-750 rounded text-[10px] font-bold">
                                {p.category}
                              </span>
                            </td>
                            <td className="p-3 border text-right font-mono text-slate-600">${p.baseSalary}</td>
                            <td className="p-3 border text-right font-mono text-emerald-750 font-medium">+${totalGains}</td>
                            <td className="p-3 border text-right font-mono text-rose-650">-${totalLoss}</td>
                            <td className="p-3 border text-right font-mono font-black text-indigo-900">${p.netToPay}</td>
                            <td className="p-3 border text-center">
                              <button
                                type="button"
                                onClick={() => handlePrintPayslip(p)}
                                className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border text-slate-700 text-[10px] font-bold rounded-lg cursor-pointer"
                              >
                                Fiche
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Salary Category Configuration Modal Overlay */}
            {showSalaryConfigModal && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200 font-sans">
                  <div className="flex justify-between items-start border-b pb-3">
                    <div>
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-wide flex items-center gap-1.5">
                        <CreditCard className="w-5 h-5 text-indigo-650" />
                        Configuration des Salaires par Catégorie
                      </h3>
                      <p className="text-[11px] text-gray-400 mt-0.5">Ajustez le salaire de base mensuel en USD pour chaque catégorie de diplôme.</p>
                    </div>
                    <button 
                      onClick={() => setShowSalaryConfigModal(false)}
                      className="text-slate-400 hover:text-slate-600 text-sm font-bold bg-slate-50 hover:bg-slate-100 p-1.5 rounded-lg transition"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={(e) => {
                    handleSaveSalaryConfigsLocal(e);
                    setShowSalaryConfigModal(false);
                  }} className="space-y-4">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold text-slate-600 uppercase font-mono tracking-wider">Expert / Étranger (Diplôme Provincial)</label>
                          <span className="text-[10px] text-indigo-600 font-mono font-bold">Équiv: ${editCategorySalaries.Etranger} USD</span>
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            required
                            className="w-full bg-slate-50 border border-slate-200 p-2.5 pr-8 text-xs font-mono font-bold rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editCategorySalariesCDF.Etranger || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCategorySalariesCDF(prev => ({ ...prev, Etranger: val }));
                              setEditCategorySalaries(prev => ({ ...prev, Etranger: parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0 }));
                            }}
                          />
                          <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400 font-mono">FC</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold text-slate-600 uppercase font-mono tracking-wider">Licencié (BAC+5)</label>
                          <span className="text-[10px] text-indigo-600 font-mono font-bold">Équiv: ${editCategorySalaries.Licencié} USD</span>
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            required
                            className="w-full bg-slate-50 border border-slate-200 p-2.5 pr-8 text-xs font-mono font-bold rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editCategorySalariesCDF.Licencié || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCategorySalariesCDF(prev => ({ ...prev, Licencié: val }));
                              setEditCategorySalaries(prev => ({ ...prev, Licencié: parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0 }));
                            }}
                          />
                          <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400 font-mono">FC</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold text-slate-600 uppercase font-mono tracking-wider">Gradué (BAC+3)</label>
                          <span className="text-[10px] text-indigo-600 font-mono font-bold">Équiv: ${editCategorySalaries.Gradué} USD</span>
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            required
                            className="w-full bg-slate-50 border border-slate-200 p-2.5 pr-8 text-xs font-mono font-bold rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editCategorySalariesCDF.Gradué || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCategorySalariesCDF(prev => ({ ...prev, Gradué: val }));
                              setEditCategorySalaries(prev => ({ ...prev, Gradué: parseFloat((parseFloat(val) / exchangeRate).toFixed(2)) || 0 }));
                            }}
                          />
                          <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400 font-mono">FC</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowSalaryConfigModal(false)}
                        className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {financeTab === 'corbeille' && (() => {
        const deletedTxs = transactions.filter(t => t.schoolId === mySchool.id && t.isDeleted === true);
        const deletedConfigs = feeConfigs.filter(f => f.schoolId === mySchool.id && f.isDeleted === true);

        const handleRestoreTx = (id: string) => {
          const tx = transactions.find(t => t.id === id);
          const name = tx ? tx.description : "Écriture comptable";

          const performRestore = () => {
            onUpdateTransactions(transactions.map(t => t.id === id ? { ...t, isDeleted: false } : t));
          };

          if (requestConfirm) {
            requestConfirm(
              "Restauration de Transaction",
              "Voulez-vous restaurer cet enregistrement comptable dans le grand livre de l'école ?",
              name,
              "TRANSACTION",
              performRestore
            );
          } else if (confirm('Voulez-vous restaurer cet enregistrement comptable dans le grand livre ?')) {
            performRestore();
            alert("L'écriture comptable a été restaurée !");
          }
        };

        const handlePermanentDeleteTx = (id: string) => {
          const tx = transactions.find(t => t.id === id);
          const name = tx ? `${tx.description} (${tx.amount} USD)` : "Transaction financière";

          const performDelete = () => {
            onUpdateTransactions(transactions.filter(t => t.id !== id));
          };

          if (requestConfirm) {
            requestConfirm(
              "DÉCISION SUPRÊME : Suppression Définitive",
              "🚨 ATTENTION : Voulez-vous supprimer DÉFINITIVEMENT cette transaction financière ? Cette opération est irréversible et supprimera définitivement l'historique.",
              name,
              "TRANSACTION DÉFINITIVE",
              performDelete
            );
          } else if (confirm('🚨 DÉCISION SUPRÊME : Voulez-vous supprimer DÉFINITIVEMENT cette transaction financière ? Cette opération est irréversible.')) {
            performDelete();
            alert("La transaction financière a été supprimée de manière définitive !");
          }
        };

        const handleRestoreConfig = (id: string) => {
          const config = feeConfigs.find(f => f.id === id);
          const name = config ? `Frais ${config.type} : ${config.amount} USD` : "Configuration de frais";

          const performRestore = () => {
            onUpdateFeeConfigs(feeConfigs.map(f => f.id === id ? { ...f, isDeleted: false } : f));
          };

          if (requestConfirm) {
            requestConfirm(
              "Restauration de Configuration de Frais",
              "Voulez-vous restaurer ces frais scolaires approuvés dans le catalogue actif ?",
              name,
              "CONFIGURATION FRAIS",
              performRestore
            );
          } else if (confirm('Voulez-vous restaurer ces frais scolaires approuvés dans le catalogue ?')) {
            performRestore();
            alert("Les frais scolaires ont été restaurés !");
          }
        };

        const handlePermanentDeleteConfig = (id: string) => {
          const config = feeConfigs.find(f => f.id === id);
          const name = config ? `Frais ${config.type} : ${config.amount} USD` : "Configuration de frais";

          const performDelete = () => {
            onUpdateFeeConfigs(feeConfigs.filter(f => f.id !== id));
          };

          if (requestConfirm) {
            requestConfirm(
              "DÉCISION SUPRÊME : Suppression Définitive de Frais",
              "🚨 ATTENTION : Voulez-vous supprimer DÉFINITIVEMENT cette configuration de frais ? Cette opération est irréversible.",
              name,
              "FRAIS DÉFINITIFS",
              performDelete
            );
          } else if (confirm('🚨 DÉCISION SUPRÊME : Voulez-vous supprimer DÉFINITIVEMENT cette configuration de frais ? Cette opération est irréversible.')) {
            performDelete();
            alert("La configuration de frais scolaires a été supprimée de manière définitive !");
          }
        };

        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Corbeille Header */}
            <div className="bg-red-50 border border-red-100 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-red-950 uppercase flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse" />
                  Corbeille Financière de l'Établissement
                </h3>
                <p className="text-xs text-red-700 max-w-2xl leading-relaxed">
                  Cette zone de sécurité garde en mémoire toutes les transactions comptables et configurations de frais supprimées par le Financier. Seuls les comptes de haute surveillance (Promoteur, Préfet, Contrôleur) peuvent inspecter ou restaurer ces données.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {/* Transactions Supprimées */}
              <div className="bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
                <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 border-b pb-2">
                  <TrendingUp className="w-4.5 h-4.5 text-red-500" />
                  Historique des Transactions Supprimées ({deletedTxs.length})
                </span>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 font-bold">
                        <th className="p-3 border">Date de Transaction</th>
                        <th className="p-3 border">Type</th>
                        <th className="p-3 border">Rubrique / Frais</th>
                        <th className="p-3 border">Émetteur / Élève</th>
                        <th className="p-3 border text-right">Montant</th>
                        <th className="p-3 border">Date de Suppression</th>
                        <th className="p-3 border text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deletedTxs.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-gray-400 italic">
                            Aucune transaction n'a été supprimée par le Financier.
                          </td>
                        </tr>
                      ) : (
                        deletedTxs.map(t => {
                          const student = students.find(s => s.id === t.studentId);
                          return (
                            <tr key={t.id} className="hover:bg-rose-50/10 border-b">
                              <td className="p-3 border font-mono text-[10px]">{t.date}</td>
                              <td className="p-3 border">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                                  t.type === 'RECETTE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {t.type}
                                </span>
                              </td>
                              <td className="p-3 border font-bold text-slate-800">{t.feeType}</td>
                              <td className="p-3 border">
                                {student ? `${student.lastName} ${student.firstName}` : t.emitter || 'N/A'}
                              </td>
                              <td className="p-3 border text-right font-mono font-black text-slate-900">${t.amount} USD</td>
                              <td className="p-3 border font-mono text-[10px] text-red-600 font-bold">{t.deletedAt || t.timestamp || 'Inconnue'}</td>
                              <td className="p-3 border text-center">
                                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => handleRestoreTx(t.id)}
                                    className="flex items-center gap-1 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-lg cursor-pointer transition"
                                  >
                                    <Undo className="w-3 h-3" />
                                    Restaurer
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePermanentDeleteTx(t.id)}
                                    className="flex items-center gap-1 px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-250 text-[10px] font-bold rounded-lg cursor-pointer transition"
                                    title="Supprimer définitivement de la base"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Supprimer
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Configurations de Frais Supprimées */}
              <div className="bg-white p-5 rounded-2xl border border-gray-150 space-y-4 shadow-3xs">
                <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 border-b pb-2">
                  <CreditCard className="w-4.5 h-4.5 text-red-500" />
                  Configurations de Frais Scolaires Supprimées ({deletedConfigs.length})
                </span>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 font-bold">
                        <th className="p-3 border">Type de Frais Approuvé</th>
                        <th className="p-3 border text-right">Montant Forfaitaire</th>
                        <th className="p-3 border">Date de Suppression</th>
                        <th className="p-3 border text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deletedConfigs.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-gray-400 italic">
                            Aucune configuration de frais n'a été supprimée.
                          </td>
                        </tr>
                      ) : (
                        deletedConfigs.map(c => (
                          <tr key={c.id} className="hover:bg-rose-50/10 border-b">
                            <td className="p-3 border font-bold text-slate-800">{c.type}</td>
                            <td className="p-3 border text-right font-mono font-black text-slate-900">${c.amount} USD</td>
                            <td className="p-3 border font-mono text-[10px] text-red-600 font-bold">{c.deletedAt || 'Inconnue'}</td>
                            <td className="p-3 border text-center">
                              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleRestoreConfig(c.id)}
                                  className="flex items-center gap-1 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-lg cursor-pointer transition"
                                >
                                  <Undo className="w-3 h-3" />
                                  Restaurer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePermanentDeleteConfig(c.id)}
                                  className="flex items-center gap-1 px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-250 text-[10px] font-bold rounded-lg cursor-pointer transition"
                                  title="Supprimer définitivement du catalogue"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Supprimer
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {financeTab === 'profil' && (
        <PersonnelProfileEditor
          currentPersonnelId={currentPersonnelId}
          personnel={personnel}
          onUpdatePersonnel={onUpdatePersonnel}
          modificationLogs={modificationLogs}
          onAddModificationLog={onAddModificationLog}
        />
      )}
    </div>
  );
}
