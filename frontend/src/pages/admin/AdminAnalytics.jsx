import React, { useEffect, useState, useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Building2,
  MessageSquare,
  CalendarClock,
  CheckCircle2,
  Clock,
  XCircle,
  CheckCheck,
  AlertCircle,
  RefreshCw,
  Loader2,
  Eye,
  ShieldCheck,
  Info,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Check,
  FileSpreadsheet,
  Layers,
  Activity,
  ChevronRight,
  FileDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getMonthlyAnalytics,
  getAllAnalytics,
  generateMonthlyAnalytics,
} from '../../api/services';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const AdminAnalytics = () => {
  const { user } = useAuth();

  // Current system date for sensible defaults
  const now = new Date();
  const currentMonth = now.getMonth() + 1; // 1-12
  const currentYear = now.getFullYear();

  // Selected Month/Year
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  // Data states
  const [monthlyData, setMonthlyData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loadingMonthly, setLoadingMonthly] = useState(true);
  const [loadingHistorical, setLoadingHistorical] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Feedback states
  const [monthlyError, setMonthlyError] = useState('');
  const [historicalError, setHistoricalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Historical chart metric toggle: 'all' | 'properties' | 'inquiries' | 'appointments'
  const [chartMetric, setChartMetric] = useState('all');
  const [hoveredHistoryIndex, setHoveredHistoryIndex] = useState(null);

  // Fetch report for selected month/year
  const fetchMonthlyReport = async (m = selectedMonth, y = selectedYear) => {
    try {
      setLoadingMonthly(true);
      setMonthlyError('');
      const res = await getMonthlyAnalytics(m, y);
      setMonthlyData(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setMonthlyData(null);
        setMonthlyError('No analytics report available for this month.');
      } else if (err.response?.status === 403) {
        setMonthlyError('Access denied: Administrator permissions required.');
      } else if (err.response?.status === 401) {
        setMonthlyError('Session expired. Please sign in again.');
      } else {
        setMonthlyError(
          err.response?.data?.message || 'Failed to fetch monthly analytics report.'
        );
      }
    } finally {
      setLoadingMonthly(false);
    }
  };

  // Fetch all historical reports
  const fetchHistoricalReports = async () => {
    try {
      setLoadingHistorical(true);
      setHistoricalError('');
      const res = await getAllAnalytics();
      setHistoricalData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setHistoricalError(
        err.response?.data?.message || 'Failed to fetch historical analytics reports.'
      );
    } finally {
      setLoadingHistorical(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchMonthlyReport(selectedMonth, selectedYear);
    fetchHistoricalReports();
  }, []);

  // When user changes month or year in selector
  const handleSelectMonthYear = (m, y) => {
    setSelectedMonth(m);
    setSelectedYear(y);
    setSuccessMessage('');
    fetchMonthlyReport(m, y);
  };

  // Generate / Regenerate Monthly Report
  const handleGenerateReport = async () => {
    try {
      setGenerating(true);
      setSuccessMessage('');
      setMonthlyError('');

      const res = await generateMonthlyAnalytics({
        month: Number(selectedMonth),
        year: Number(selectedYear),
      });

      setSuccessMessage(
        res.data?.message ||
          `Analytics report for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear} generated successfully!`
      );
      if (res.data?.analytics) {
        setMonthlyData(res.data.analytics);
      } else {
        await fetchMonthlyReport(selectedMonth, selectedYear);
      }

      // Refresh historical list
      await fetchHistoricalReports();
    } catch (err) {
      setMonthlyError(
        err.response?.data?.message ||
          'Failed to generate monthly analytics report. Please verify connection.'
      );
    } finally {
      setGenerating(false);
    }
  };

  // Trigger browser print dialog for saving/printing monthly PDF report
  const handleDownloadReport = () => {
    if (!monthlyData) return;
    window.print();
  };

  // Sort historical chronologically (oldest to newest) for chart timeline
  const chronologicalHistory = useMemo(() => {
    if (!Array.isArray(historicalData)) return [];
    return [...historicalData].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });
  }, [historicalData]);

  // Find previous month data for comparative insights
  const previousMonthReport = useMemo(() => {
    if (!chronologicalHistory.length) return null;
    const currentIndex = chronologicalHistory.findIndex(
      (item) => item.month === selectedMonth && item.year === selectedYear
    );
    if (currentIndex > 0) {
      return chronologicalHistory[currentIndex - 1];
    }
    return null;
  }, [chronologicalHistory, selectedMonth, selectedYear]);

  // Derived statistical insights (Deterministic analysis only, strictly NO AI/ML)
  const statisticalInsights = useMemo(() => {
    if (!monthlyData) return [];
    const insights = [];

    const currentProps = monthlyData.properties || {};
    const currentInquiries = monthlyData.inquiries || {};
    const currentApps = monthlyData.appointments || {};

    // 1. Property Listing Activity
    if (currentProps.new > 0) {
      insights.push({
        type: 'positive',
        title: 'New Listing Intake',
        description: `This month added ${currentProps.new} newly published properties to EstateSphere.`,
        metric: `+${currentProps.new} listings`,
      });
    } else {
      insights.push({
        type: 'neutral',
        title: 'Listing Intake',
        description: 'No new property submissions were published during this monthly cycle.',
        metric: '0 new',
      });
    }

    // 2. Month-over-Month Comparison if previous exists
    if (previousMonthReport) {
      const prevProps = previousMonthReport.properties || {};
      const propDiff = (currentProps.approved || 0) - (prevProps.approved || 0);

      if (propDiff > 0) {
        insights.push({
          type: 'positive',
          title: 'Approval Growth',
          description: `Approved properties increased by ${propDiff} listing(s) compared to ${
            MONTH_NAMES[previousMonthReport.month - 1]
          } ${previousMonthReport.year}.`,
          metric: `+${propDiff} approved`,
        });
      } else if (propDiff < 0) {
        insights.push({
          type: 'negative',
          title: 'Approval Volume',
          description: `Approved properties decreased by ${Math.abs(
            propDiff
          )} listing(s) compared to the previous recorded period.`,
          metric: `${propDiff} approved`,
        });
      }
    }

    // 3. Inquiry Resolution Efficiency
    const inqTotal = currentInquiries.total || 0;
    const inqResponded = currentInquiries.responded || 0;
    const inqPending = currentInquiries.pending || 0;
    if (inqTotal > 0) {
      const responseRate = Math.round((inqResponded / inqTotal) * 100);
      insights.push({
        type: responseRate >= 60 ? 'positive' : 'warning',
        title: 'Inquiry Response Rate',
        description: `${responseRate}% of inquiries (${inqResponded} of ${inqTotal}) received responses from listing owners.`,
        metric: `${responseRate}% responded`,
      });
      if (inqPending > 0) {
        insights.push({
          type: 'warning',
          title: 'Unresolved Inquiries',
          description: `There are currently ${inqPending} pending inquiries awaiting owner response for this period.`,
          metric: `${inqPending} pending`,
        });
      }
    }

    // 4. Appointment Conversion
    const appTotal = currentApps.total || 0;
    const appCompleted = currentApps.completed || 0;
    const appConfirmed = currentApps.confirmed || 0;
    if (appTotal > 0) {
      const successRate = Math.round(((appCompleted + appConfirmed) / appTotal) * 100);
      insights.push({
        type: 'positive',
        title: 'Appointment Fulfillment',
        description: `${successRate}% of requested appointments (${appCompleted} completed, ${appConfirmed} confirmed) were validated.`,
        metric: `${appCompleted} completed`,
      });
    }

    return insights;
  }, [monthlyData, previousMonthReport]);

  // Year options: past 3 years to next year
  const yearOptions = useMemo(() => {
    const years = [];
    const base = currentYear;
    for (let y = base - 2; y <= base + 1; y++) {
      years.push(y);
    }
    // Also include any years from historicalData
    historicalData.forEach((h) => {
      if (!years.includes(h.year)) years.push(h.year);
    });
    return years.sort((a, b) => b - a);
  }, [currentYear, historicalData]);

  return (
    <>
      {/* ========================================================
          SCREEN VIEW (Interactive Dark Dashboard - Hidden on Print)
          ======================================================== */}
      <div className="min-h-screen bg-slate-950 text-gray-100 py-8 px-4 sm:px-6 lg:px-8 print:hidden">
        <div className="max-w-7xl mx-auto space-y-8">
        {/* ======================================================
            1. ANALYTICS HEADER
            ====================================================== */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Control Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 mt-1">
              <BarChart3 className="w-8 h-8 text-purple-400" />
              <span>Platform Analytics & Intelligence</span>
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Deterministic monthly platform statistics, inventory lifecycle metrics, inquiry velocity, and historical trends.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                fetchMonthlyReport(selectedMonth, selectedYear);
                fetchHistoricalReports();
              }}
              disabled={loadingMonthly || loadingHistorical}
              className="inline-flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-300 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              title="Refresh all analytics data"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  loadingMonthly || loadingHistorical ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh Analytics</span>
            </button>
          </div>
        </div>

        {/* FEEDBACK ALERTS */}
        {successMessage && (
          <div className="flex items-start justify-between p-4 bg-emerald-950/40 border border-emerald-800/80 text-emerald-300 rounded-2xl text-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
            <button
              onClick={() => setSuccessMessage('')}
              className="text-emerald-400 hover:text-white cursor-pointer"
            >
              <Minus className="w-4 h-4 rotate-45" />
            </button>
          </div>
        )}

        {/* ======================================================
            2. MONTH / YEAR SELECTOR & REPORT GENERATOR
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mr-1">
                <CalendarDays className="w-4 h-4 text-purple-400" />
                <span>Report Period:</span>
              </div>

              {/* Month Selector */}
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) =>
                    handleSelectMonthYear(Number(e.target.value), selectedYear)
                  }
                  className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-purple-500 transition cursor-pointer font-medium"
                >
                  {MONTH_NAMES.map((name, index) => (
                    <option key={name} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year Selector */}
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) =>
                    handleSelectMonthYear(selectedMonth, Number(e.target.value))
                  }
                  className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-purple-500 transition cursor-pointer font-medium font-mono"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Jump to Current Month */}
              {(selectedMonth !== currentMonth || selectedYear !== currentYear) && (
                <button
                  type="button"
                  onClick={() => handleSelectMonthYear(currentMonth, currentYear)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-gray-300 hover:text-white rounded-lg transition border border-slate-700 cursor-pointer"
                >
                  Current Month ({MONTH_NAMES[currentMonth - 1]} {currentYear})
                </button>
              )}
            </div>

            {/* Generate & Download Report Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={generating}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-purple-900/30 cursor-pointer disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Compiling Analytics...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-purple-200" />
                    <span>
                      {monthlyData
                        ? 'Regenerate Monthly Report'
                        : 'Generate Monthly Report'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadReport}
                disabled={!monthlyData || loadingMonthly}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 hover:border-slate-600 rounded-xl text-xs font-bold transition shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title={
                  monthlyData
                    ? 'Download or save monthly report as PDF'
                    : 'Generate monthly report first to enable download'
                }
              >
                <FileDown className="w-4 h-4 text-purple-400" />
                <span>Download Monthly Report</span>
              </button>
            </div>
          </div>

          {/* Current Period Meta Status */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80 text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">
                Viewing: {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
              </span>
              {monthlyData ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800 text-emerald-400 text-[10px] font-semibold">
                  <Check className="w-3 h-3" /> Report Available
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-800 text-amber-400 text-[10px] font-semibold">
                  <Clock className="w-3 h-3" /> No Report Generated
                </span>
              )}
            </div>

            {monthlyData?.updatedAt && (
              <span className="font-mono text-gray-500 text-[11px]">
                Report Last Updated:{' '}
                {new Date(monthlyData.updatedAt).toLocaleString('en-US', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </span>
            )}
          </div>
        </div>

        {/* ======================================================
            3. MONTHLY SUMMARY CARDS
            ====================================================== */}
        {loadingMonthly ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 flex flex-col items-center justify-center space-y-4 shadow-xl">
            <Loader2 className="w-10 h-10 text-purple-400 animate-spin" />
            <p className="text-gray-400 text-sm font-medium">
              Loading analytics for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}...
            </p>
          </div>
        ) : monthlyError && !monthlyData ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 bg-slate-800 text-gray-400 rounded-2xl flex items-center justify-center mx-auto border border-slate-700">
              <FileSpreadsheet className="w-7 h-7 text-gray-500" />
            </div>
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-bold text-white">
                No analytics report available for {MONTH_NAMES[selectedMonth - 1]}{' '}
                {selectedYear}
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                The platform does not have a compiled analytics document for this period yet. Click below to aggregate database records and generate a fresh report.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={generating}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl text-xs transition cursor-pointer shadow-lg shadow-purple-900/30 disabled:opacity-50"
              >
                {generating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Generate Monthly Report</span>
              </button>
            </div>
          </div>
        ) : (
          monthlyData && (
            <>
              {/* SUMMARY DOMAIN CARDS GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 1. PROPERTY SUMMARY CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Property Inventory
                        </h3>
                        <span className="text-[11px] text-gray-400">
                          Lifecycle status breakdown
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-extrabold text-emerald-400">
                        {monthlyData.properties?.total ?? 0}
                      </div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                        Total Assets
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {/* New Properties */}
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-gray-400 text-[11px]">New Listings</span>
                      <div className="text-lg font-bold text-white mt-1">
                        {monthlyData.properties?.new ?? 0}
                      </div>
                    </div>

                    {/* Approved */}
                    <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-emerald-400 text-[11px] font-semibold">
                        Approved
                      </span>
                      <div className="text-lg font-bold text-emerald-300 mt-1">
                        {monthlyData.properties?.approved ?? 0}
                      </div>
                    </div>

                    {/* Sold */}
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-gray-400 text-[11px]">Sold</span>
                      <div className="text-lg font-bold text-blue-400 mt-1">
                        {monthlyData.properties?.sold ?? 0}
                      </div>
                    </div>

                    {/* Rented */}
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-gray-400 text-[11px]">Rented</span>
                      <div className="text-lg font-bold text-purple-400 mt-1">
                        {monthlyData.properties?.rented ?? 0}
                      </div>
                    </div>

                    {/* Rejected */}
                    <div className="bg-rose-950/20 border border-rose-800/40 rounded-xl p-3 flex flex-col justify-between col-span-2">
                      <span className="text-rose-400 text-[11px] font-semibold">
                        Rejected Submissions
                      </span>
                      <div className="text-lg font-bold text-rose-300 mt-1">
                        {monthlyData.properties?.rejected ?? 0}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. INQUIRY SUMMARY CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Inquiry Volume
                        </h3>
                        <span className="text-[11px] text-gray-400">
                          Communication pipeline
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-extrabold text-cyan-400">
                        {monthlyData.inquiries?.total ?? 0}
                      </div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                        Total Inquiries
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {/* Pending */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-amber-950/40 border border-amber-800/80">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-400" />
                        <span className="font-semibold text-amber-300">
                          Pending Response
                        </span>
                      </div>
                      <span className="text-base font-extrabold text-amber-400 font-mono">
                        {monthlyData.inquiries?.pending ?? 0}
                      </span>
                    </div>

                    {/* Responded */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/60">
                      <div className="flex items-center gap-2">
                        <CheckCheck className="w-4 h-4 text-emerald-400" />
                        <span className="font-semibold text-emerald-300">
                          Responded
                        </span>
                      </div>
                      <span className="text-base font-extrabold text-emerald-400 font-mono">
                        {monthlyData.inquiries?.responded ?? 0}
                      </span>
                    </div>

                    {/* Closed */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">Closed Inquiries</span>
                      </div>
                      <span className="text-base font-bold text-white font-mono">
                        {monthlyData.inquiries?.closed ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. APPOINTMENT SUMMARY CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                        <CalendarClock className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Appointments & Tours
                        </h3>
                        <span className="text-[11px] text-gray-400">
                          Physical visit lifecycle
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-extrabold text-amber-400">
                        {monthlyData.appointments?.total ?? 0}
                      </div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                        Total Requests
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {/* Confirmed */}
                    <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-emerald-400 text-[11px] font-semibold">
                        Confirmed
                      </span>
                      <div className="text-lg font-bold text-emerald-300 mt-1">
                        {monthlyData.appointments?.confirmed ?? 0}
                      </div>
                    </div>

                    {/* Completed */}
                    <div className="bg-blue-950/30 border border-blue-800/50 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-blue-400 text-[11px] font-semibold">
                        Completed
                      </span>
                      <div className="text-lg font-bold text-blue-300 mt-1">
                        {monthlyData.appointments?.completed ?? 0}
                      </div>
                    </div>

                    {/* Pending */}
                    <div className="bg-amber-950/30 border border-amber-800/50 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-amber-400 text-[11px] font-semibold">
                        Pending
                      </span>
                      <div className="text-lg font-bold text-amber-300 mt-1">
                        {monthlyData.appointments?.pending ?? 0}
                      </div>
                    </div>

                    {/* Cancelled */}
                    <div className="bg-rose-950/30 border border-rose-800/50 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-rose-400 text-[11px] font-semibold">
                        Cancelled
                      </span>
                      <div className="text-lg font-bold text-rose-300 mt-1">
                        {monthlyData.appointments?.cancelled ?? 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ======================================================
                  4. VISUAL CHARTS SECTION (PROPERTY, INQUIRY, APPOINTMENT)
                  ====================================================== */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* A. PROPERTY STATUS DISTRIBUTION CHART */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-400" />
                      <span>Property Status Breakdown</span>
                    </h4>
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full">
                      {monthlyData.properties?.total ?? 0} Total
                    </span>
                  </div>

                  {(() => {
                    const p = monthlyData.properties || {};
                    const totalTracked =
                      (p.approved || 0) +
                      (p.sold || 0) +
                      (p.rented || 0) +
                      (p.rejected || 0);

                    const items = [
                      { label: 'Approved', count: p.approved || 0, color: '#10b981', bg: 'bg-emerald-500' },
                      { label: 'Sold', count: p.sold || 0, color: '#3b82f6', bg: 'bg-blue-500' },
                      { label: 'Rented', count: p.rented || 0, color: '#8b5cf6', bg: 'bg-purple-500' },
                      { label: 'Rejected', count: p.rejected || 0, color: '#f43f5e', bg: 'bg-rose-500' },
                    ];

                    return (
                      <div className="space-y-4 pt-1">
                        {/* Segmented visual progress bar */}
                        <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                          {totalTracked > 0 ? (
                            items.map((item) => {
                              const pct = Math.round((item.count / totalTracked) * 100);
                              if (pct === 0) return null;
                              return (
                                <div
                                  key={item.label}
                                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                                  className="h-full transition-all duration-500 hover:opacity-90 relative group"
                                  title={`${item.label}: ${item.count} (${pct}%)`}
                                />
                              );
                            })
                          ) : (
                            <div className="w-full h-full bg-slate-800 flex items-center justify-center text-[10px] text-gray-500">
                              No status events recorded
                            </div>
                          )}
                        </div>

                        {/* Status items breakdown list */}
                        <div className="space-y-2.5">
                          {items.map((item) => {
                            const pct = totalTracked > 0 ? Math.round((item.count / totalTracked) * 100) : 0;
                            return (
                              <div
                                key={item.label}
                                className="flex items-center justify-between text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80"
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`w-3 h-3 rounded-full ${item.bg}`}
                                  />
                                  <span className="text-gray-300 font-medium">
                                    {item.label}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="font-bold text-white">
                                    {item.count}
                                  </span>
                                  <span className="text-gray-500 text-[11px]">
                                    ({pct}%)
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* B. INQUIRY STATUS DISTRIBUTION CHART */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>Inquiry Status Distribution</span>
                    </h4>
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded-full">
                      {monthlyData.inquiries?.total ?? 0} Total
                    </span>
                  </div>

                  {(() => {
                    const inq = monthlyData.inquiries || {};
                    const total = inq.total || 0;
                    const items = [
                      { label: 'Pending', count: inq.pending || 0, color: '#f59e0b', bg: 'bg-amber-500' },
                      { label: 'Responded', count: inq.responded || 0, color: '#10b981', bg: 'bg-emerald-500' },
                      { label: 'Closed', count: inq.closed || 0, color: '#64748b', bg: 'bg-slate-500' },
                    ];

                    return (
                      <div className="space-y-4 pt-1">
                        {/* Segmented bar */}
                        <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                          {total > 0 ? (
                            items.map((item) => {
                              const pct = Math.round((item.count / total) * 100);
                              if (pct === 0) return null;
                              return (
                                <div
                                  key={item.label}
                                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                                  className="h-full transition-all duration-500 hover:opacity-90"
                                  title={`${item.label}: ${item.count} (${pct}%)`}
                                />
                              );
                            })
                          ) : (
                            <div className="w-full h-full bg-slate-800 flex items-center justify-center text-[10px] text-gray-500">
                              0 Inquiries
                            </div>
                          )}
                        </div>

                        {/* Breakdown */}
                        <div className="space-y-2.5">
                          {items.map((item) => {
                            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                            return (
                              <div
                                key={item.label}
                                className="flex items-center justify-between text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`w-3 h-3 rounded-full ${item.bg}`} />
                                  <span className="text-gray-300 font-medium">
                                    {item.label}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="font-bold text-white">
                                    {item.count}
                                  </span>
                                  <span className="text-gray-500 text-[11px]">
                                    ({pct}%)
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* C. APPOINTMENT STATUS DISTRIBUTION CHART */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <CalendarClock className="w-4 h-4 text-amber-400" />
                      <span>Appointment Status Distribution</span>
                    </h4>
                    <span className="text-xs font-mono text-amber-400 bg-amber-950/60 border border-amber-800 px-2 py-0.5 rounded-full">
                      {monthlyData.appointments?.total ?? 0} Total
                    </span>
                  </div>

                  {(() => {
                    const apps = monthlyData.appointments || {};
                    const total = apps.total || 0;
                    const items = [
                      { label: 'Confirmed', count: apps.confirmed || 0, color: '#10b981', bg: 'bg-emerald-500' },
                      { label: 'Completed', count: apps.completed || 0, color: '#3b82f6', bg: 'bg-blue-500' },
                      { label: 'Pending', count: apps.pending || 0, color: '#f59e0b', bg: 'bg-amber-500' },
                      { label: 'Cancelled', count: apps.cancelled || 0, color: '#f43f5e', bg: 'bg-rose-500' },
                    ];

                    return (
                      <div className="space-y-4 pt-1">
                        {/* Segmented bar */}
                        <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                          {total > 0 ? (
                            items.map((item) => {
                              const pct = Math.round((item.count / total) * 100);
                              if (pct === 0) return null;
                              return (
                                <div
                                  key={item.label}
                                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                                  className="h-full transition-all duration-500 hover:opacity-90"
                                  title={`${item.label}: ${item.count} (${pct}%)`}
                                />
                              );
                            })
                          ) : (
                            <div className="w-full h-full bg-slate-800 flex items-center justify-center text-[10px] text-gray-500">
                              0 Appointments
                            </div>
                          )}
                        </div>

                        {/* Breakdown */}
                        <div className="space-y-2.5">
                          {items.map((item) => {
                            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                            return (
                              <div
                                key={item.label}
                                className="flex items-center justify-between text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`w-3 h-3 rounded-full ${item.bg}`} />
                                  <span className="text-gray-300 font-medium">
                                    {item.label}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="font-bold text-white">
                                    {item.count}
                                  </span>
                                  <span className="text-gray-500 text-[11px]">
                                    ({pct}%)
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* ======================================================
                  5. STATISTICAL TREND INSIGHTS (NO AI/ML)
                  ====================================================== */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Activity className="w-5 h-5 text-indigo-400" />
                      <span>Deterministic Trend Observations</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Pure mathematical metrics and period comparisons derived from verified database activity.
                    </p>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-indigo-950/70 border border-indigo-800 text-indigo-300 self-start sm:self-auto">
                    Verified Statistics
                  </span>
                </div>

                {statisticalInsights.length === 0 ? (
                  <p className="text-xs text-gray-500 italic py-2">
                    Insufficient monthly records to generate comparison observations.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {statisticalInsights.map((insight, idx) => {
                      const isPositive = insight.type === 'positive';
                      const isNegative = insight.type === 'negative';
                      const isWarning = insight.type === 'warning';

                      return (
                        <div
                          key={idx}
                          className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-2"
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-semibold text-white">
                                {insight.title}
                              </span>
                              {isPositive && (
                                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                              )}
                              {isNegative && (
                                <ArrowDownRight className="w-4 h-4 text-rose-400" />
                              )}
                              {isWarning && (
                                <Clock className="w-4 h-4 text-amber-400" />
                              )}
                            </div>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              {insight.description}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-slate-800/80">
                            <span
                              className={`text-xs font-bold font-mono ${
                                isPositive
                                  ? 'text-emerald-400'
                                  : isNegative
                                  ? 'text-rose-400'
                                  : isWarning
                                  ? 'text-amber-400'
                                  : 'text-gray-300'
                              }`}
                            >
                              {insight.metric}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ======================================================
                  6. MONTHLY REPORT DETAIL TABLE
                  ====================================================== */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-purple-400" />
                    <div>
                      <h3 className="text-base font-bold text-white">
                        Monthly Summary Ledger
                      </h3>
                      <p className="text-xs text-gray-400">
                        Detailed volume numbers for {MONTH_NAMES[selectedMonth - 1]}{' '}
                        {selectedYear}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-purple-300 bg-purple-950/60 border border-purple-800 px-3 py-1 rounded-full">
                    {MONTH_NAMES[selectedMonth - 1].slice(0, 3)} {selectedYear}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-950/80 border-b border-slate-800 text-gray-400 uppercase text-xs font-bold tracking-wider">
                        <th className="py-3.5 px-5">Domain Module</th>
                        <th className="py-3.5 px-5 text-center">Total Volume</th>
                        <th className="py-3.5 px-5">Detailed Status Metrics</th>
                        <th className="py-3.5 px-5 text-right">Key Ratio / Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-xs">
                      {/* Properties Row */}
                      <tr className="hover:bg-slate-800/30 transition">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2 font-bold text-white">
                            <Building2 className="w-4 h-4 text-emerald-400" />
                            <span>Properties</span>
                          </div>
                          <span className="text-gray-400 text-[11px] block mt-0.5">
                            New listings & inventory status
                          </span>
                        </td>
                        <td className="py-4 px-5 text-center font-mono font-extrabold text-base text-emerald-400">
                          {monthlyData.properties?.total ?? 0}
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-gray-300">
                              New: <strong className="text-white">{monthlyData.properties?.new ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800 text-emerald-300">
                              Approved: <strong>{monthlyData.properties?.approved ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800 text-blue-300">
                              Sold: <strong>{monthlyData.properties?.sold ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-purple-950/60 border border-purple-800 text-purple-300">
                              Rented: <strong>{monthlyData.properties?.rented ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800 text-rose-300">
                              Rejected: <strong>{monthlyData.properties?.rejected ?? 0}</strong>
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right font-mono font-semibold text-gray-300">
                          {monthlyData.properties?.total > 0
                            ? `${Math.round(
                                ((monthlyData.properties?.approved || 0) /
                                  monthlyData.properties.total) *
                                  100
                              )}% approved`
                            : 'N/A'}
                        </td>
                      </tr>

                      {/* Inquiries Row */}
                      <tr className="hover:bg-slate-800/30 transition">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2 font-bold text-white">
                            <MessageSquare className="w-4 h-4 text-cyan-400" />
                            <span>Inquiries</span>
                          </div>
                          <span className="text-gray-400 text-[11px] block mt-0.5">
                            Buyer/Renter communication flow
                          </span>
                        </td>
                        <td className="py-4 px-5 text-center font-mono font-extrabold text-base text-cyan-400">
                          {monthlyData.inquiries?.total ?? 0}
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800 text-amber-300">
                              Pending: <strong>{monthlyData.inquiries?.pending ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800 text-emerald-300">
                              Responded: <strong>{monthlyData.inquiries?.responded ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-gray-400">
                              Closed: <strong>{monthlyData.inquiries?.closed ?? 0}</strong>
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right font-mono font-semibold text-gray-300">
                          {monthlyData.inquiries?.total > 0
                            ? `${Math.round(
                                ((monthlyData.inquiries?.responded || 0) /
                                  monthlyData.inquiries.total) *
                                  100
                              )}% responded`
                            : 'N/A'}
                        </td>
                      </tr>

                      {/* Appointments Row */}
                      <tr className="hover:bg-slate-800/30 transition">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2 font-bold text-white">
                            <CalendarClock className="w-4 h-4 text-amber-400" />
                            <span>Appointments</span>
                          </div>
                          <span className="text-gray-400 text-[11px] block mt-0.5">
                            Scheduled tours and walkthroughs
                          </span>
                        </td>
                        <td className="py-4 px-5 text-center font-mono font-extrabold text-base text-amber-400">
                          {monthlyData.appointments?.total ?? 0}
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800 text-emerald-300">
                              Confirmed: <strong>{monthlyData.appointments?.confirmed ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800 text-blue-300">
                              Completed: <strong>{monthlyData.appointments?.completed ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800 text-amber-300">
                              Pending: <strong>{monthlyData.appointments?.pending ?? 0}</strong>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800 text-rose-300">
                              Cancelled: <strong>{monthlyData.appointments?.cancelled ?? 0}</strong>
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right font-mono font-semibold text-gray-300">
                          {monthlyData.appointments?.total > 0
                            ? `${Math.round(
                                ((monthlyData.appointments?.completed || 0) /
                                  monthlyData.appointments.total) *
                                  100
                              )}% completed`
                            : 'N/A'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )
        )}

        {/* ======================================================
            7. HISTORICAL TRENDS VISUALIZATION
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <span>Historical Performance Timeline</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Multi-month volume trajectory plotted across recorded reporting cycles.
              </p>
            </div>

            {/* Metric Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setChartMetric('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  chartMetric === 'all'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                All Metrics
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('properties')}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  chartMetric === 'properties'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Properties
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('inquiries')}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  chartMetric === 'inquiries'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Inquiries
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('appointments')}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  chartMetric === 'appointments'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Appointments
              </button>
            </div>
          </div>

          {loadingHistorical ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
              <p className="text-gray-400 text-xs font-medium">
                Loading historical timeline data...
              </p>
            </div>
          ) : chronologicalHistory.length === 0 ? (
            <div className="py-12 text-center text-gray-500 text-xs italic">
              No historical analytics available yet. Generate reports for multiple months to visualize trend lines.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Responsive SVG Comparative Bar Chart */}
              {(() => {
                const data = chronologicalHistory;
                const maxVal = Math.max(
                  ...data.map((d) =>
                    Math.max(
                      d.properties?.total || 0,
                      d.properties?.new || 0,
                      d.inquiries?.total || 0,
                      d.appointments?.total || 0,
                      1
                    )
                  )
                );

                return (
                  <div className="space-y-6">
                    {/* SVG Bars Visualization */}
                    <div className="overflow-x-auto pb-2">
                      <div className="min-w-[500px] h-64 flex items-end gap-6 sm:gap-8 px-4 pt-6 pb-2 border-b border-slate-800 bg-slate-950/50 rounded-xl relative">
                        {data.map((item, index) => {
                          const label = `${MONTH_NAMES[item.month - 1].slice(0, 3)} '${String(
                            item.year
                          ).slice(2)}`;
                          const isSelected =
                            item.month === selectedMonth && item.year === selectedYear;

                          const pTotal = item.properties?.total || 0;
                          const pNew = item.properties?.new || 0;
                          const inqTotal = item.inquiries?.total || 0;
                          const appTotal = item.appointments?.total || 0;

                          const pH = Math.max(8, (pTotal / maxVal) * 180);
                          const inqH = Math.max(8, (inqTotal / maxVal) * 180);
                          const appH = Math.max(8, (appTotal / maxVal) * 180);
                          const newH = Math.max(8, (pNew / maxVal) * 180);

                          return (
                            <div
                              key={`${item.year}-${item.month}`}
                              className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                              onClick={() => handleSelectMonthYear(item.month, item.year)}
                              onMouseEnter={() => setHoveredHistoryIndex(index)}
                              onMouseLeave={() => setHoveredHistoryIndex(null)}
                            >
                              {/* Hover Tooltip */}
                              {hoveredHistoryIndex === index && (
                                <div className="absolute -top-14 left-1/2 -translate-x-1/2 z-20 bg-slate-900 border border-slate-700 text-white text-[11px] p-2 rounded-xl shadow-2xl whitespace-nowrap pointer-events-none">
                                  <div className="font-bold border-b border-slate-800 pb-1 mb-1 text-purple-300">
                                    {MONTH_NAMES[item.month - 1]} {item.year}
                                  </div>
                                  <div className="space-y-0.5 font-mono text-[10px]">
                                    <div className="text-emerald-400">
                                      Props: {pTotal} (New: {pNew})
                                    </div>
                                    <div className="text-cyan-400">
                                      Inquiries: {inqTotal}
                                    </div>
                                    <div className="text-amber-400">
                                      Appointments: {appTotal}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Bars Cluster */}
                              <div className="flex items-end gap-1.5 h-full">
                                {(chartMetric === 'all' || chartMetric === 'properties') && (
                                  <div
                                    style={{ height: `${pH}px` }}
                                    className="w-3 sm:w-4 rounded-t-md bg-emerald-500 hover:bg-emerald-400 transition-all shadow-sm"
                                    title={`Properties: ${pTotal}`}
                                  />
                                )}
                                {chartMetric === 'properties' && (
                                  <div
                                    style={{ height: `${newH}px` }}
                                    className="w-3 sm:w-4 rounded-t-md bg-emerald-300 hover:bg-emerald-200 transition-all shadow-sm"
                                    title={`New Properties: ${pNew}`}
                                  />
                                )}
                                {(chartMetric === 'all' || chartMetric === 'inquiries') && (
                                  <div
                                    style={{ height: `${inqH}px` }}
                                    className="w-3 sm:w-4 rounded-t-md bg-cyan-500 hover:bg-cyan-400 transition-all shadow-sm"
                                    title={`Inquiries: ${inqTotal}`}
                                  />
                                )}
                                {(chartMetric === 'all' || chartMetric === 'appointments') && (
                                  <div
                                    style={{ height: `${appH}px` }}
                                    className="w-3 sm:w-4 rounded-t-md bg-amber-500 hover:bg-amber-400 transition-all shadow-sm"
                                    title={`Appointments: ${appTotal}`}
                                  />
                                )}
                              </div>

                              {/* Month Label */}
                              <span
                                className={`text-[11px] font-mono mt-3 font-semibold transition ${
                                  isSelected
                                    ? 'text-purple-400 font-extrabold underline'
                                    : 'text-gray-400 group-hover:text-white'
                                }`}
                              >
                                {label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Chart Legend */}
                    <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-gray-400 pt-2">
                      {(chartMetric === 'all' || chartMetric === 'properties') && (
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-emerald-500" />
                          <span>Total Properties</span>
                        </div>
                      )}
                      {chartMetric === 'properties' && (
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-emerald-300" />
                          <span>New Properties</span>
                        </div>
                      )}
                      {(chartMetric === 'all' || chartMetric === 'inquiries') && (
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-cyan-500" />
                          <span>Total Inquiries</span>
                        </div>
                      )}
                      {(chartMetric === 'all' || chartMetric === 'appointments') && (
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-amber-500" />
                          <span>Total Appointments</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* ======================================================
            8. HISTORICAL REPORTS DIRECTORY TABLE
            ====================================================== */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-purple-400" />
                <span>Historical Reports Archive</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                All monthly analytics documents compiled on the server ({historicalData.length}{' '}
                reports).
              </p>
            </div>
          </div>

          {loadingHistorical ? (
            <div className="p-12 text-center text-gray-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-purple-400 mb-2" />
              Loading historical archive...
            </div>
          ) : historicalData.length === 0 ? (
            <div className="p-12 text-center text-gray-500 text-xs italic">
              No historical analytics available yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-950/80 border-b border-slate-800 text-gray-400 uppercase text-xs font-bold tracking-wider">
                    <th className="py-3.5 px-5">Period</th>
                    <th className="py-3.5 px-5">Properties (Total / New)</th>
                    <th className="py-3.5 px-5">Inquiries (Total / Pending)</th>
                    <th className="py-3.5 px-5">Appointments (Total / Confirmed)</th>
                    <th className="py-3.5 px-5">Last Updated</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-xs">
                  {historicalData.map((h) => {
                    const isCurrent =
                      h.month === selectedMonth && h.year === selectedYear;

                    return (
                      <tr
                        key={`${h.year}-${h.month}`}
                        className={`hover:bg-slate-800/40 transition ${
                          isCurrent ? 'bg-purple-950/20' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5 font-bold text-white flex items-center gap-2">
                          <span>
                            {MONTH_NAMES[h.month - 1]} {h.year}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] uppercase font-bold px-2 py-0.2 rounded-full bg-purple-950 border border-purple-800 text-purple-300">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 font-mono">
                          <span className="text-emerald-400 font-bold">
                            {h.properties?.total ?? 0}
                          </span>
                          <span className="text-gray-500 ml-1">
                            (+{h.properties?.new ?? 0} new)
                          </span>
                        </td>
                        <td className="py-3.5 px-5 font-mono">
                          <span className="text-cyan-400 font-bold">
                            {h.inquiries?.total ?? 0}
                          </span>
                          <span className="text-gray-500 ml-1">
                            ({h.inquiries?.pending ?? 0} pending)
                          </span>
                        </td>
                        <td className="py-3.5 px-5 font-mono">
                          <span className="text-amber-400 font-bold">
                            {h.appointments?.total ?? 0}
                          </span>
                          <span className="text-gray-500 ml-1">
                            ({h.appointments?.confirmed ?? 0} confirmed)
                          </span>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-gray-500 text-[11px]">
                          {h.updatedAt
                            ? new Date(h.updatedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectMonthYear(h.month, h.year);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-200 hover:text-white rounded-lg text-xs font-medium border border-slate-700 transition cursor-pointer hover:border-purple-500/50"
                          >
                            <Eye className="w-3.5 h-3.5 text-purple-400" />
                            <span>View Report</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>

    {/* ========================================================
        PRINT / PDF VIEW (Clean White Paper Layout - Visible on Print Only)
        ======================================================== */}
    <div className="hidden print:block bg-white text-slate-900 p-8 max-w-4xl mx-auto font-sans">
      {/* REPORT HEADER */}
      <div className="border-b-2 border-slate-900 pb-5 mb-6 print-avoid-break">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold tracking-widest uppercase text-slate-500">
              EstateSphere
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              Monthly Analytics Report
            </h1>
            <p className="text-xs text-slate-600 mt-0.5 font-medium">
              Platform Analytics Report
            </p>
          </div>
          <div className="text-right">
            <div className="inline-block bg-slate-100 border border-slate-300 rounded px-3 py-1 text-xs font-mono font-bold text-slate-800">
              {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Report Period: {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-4 pt-3 border-t border-slate-200 text-xs">
          <div>
            <span className="font-semibold text-slate-700">Month:</span>{' '}
            <span className="text-slate-900 font-medium">{MONTH_NAMES[selectedMonth - 1]}</span>
          </div>
          <div>
            <span className="font-semibold text-slate-700">Year:</span>{' '}
            <span className="text-slate-900 font-mono font-medium">{selectedYear}</span>
          </div>
          <div className="text-right">
            <span className="font-semibold text-slate-700">Generated on:</span>{' '}
            <span className="text-slate-900 font-medium">
              {new Date().toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* REPORT CONTENT */}
      {!monthlyData ? (
        <div className="p-6 border border-amber-300 bg-amber-50 rounded-lg text-amber-800 text-center text-sm print-avoid-break">
          No analytics report data is available for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}. Please compile or generate the report on the dashboard first.
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. PROPERTY ANALYTICS */}
          <div className="p-4 border border-slate-300 rounded-lg print-avoid-break">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                PROPERTY ANALYTICS
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                Total Listings: {monthlyData.properties?.total ?? 0}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Properties</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  {monthlyData.properties?.total ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">New Properties</div>
                <div className="text-lg font-bold text-blue-700 mt-0.5">
                  {monthlyData.properties?.new ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Approved</div>
                <div className="text-lg font-bold text-emerald-700 mt-0.5">
                  {monthlyData.properties?.approved ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Rejected</div>
                <div className="text-lg font-bold text-rose-700 mt-0.5">
                  {monthlyData.properties?.rejected ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Sold</div>
                <div className="text-lg font-bold text-indigo-700 mt-0.5">
                  {monthlyData.properties?.sold ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Rented</div>
                <div className="text-lg font-bold text-cyan-700 mt-0.5">
                  {monthlyData.properties?.rented ?? 0}
                </div>
              </div>
            </div>
          </div>

          {/* 2. INQUIRY ANALYTICS */}
          <div className="p-4 border border-slate-300 rounded-lg print-avoid-break">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                INQUIRY ANALYTICS
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                Total Inquiries: {monthlyData.inquiries?.total ?? 0}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Inquiries</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  {monthlyData.inquiries?.total ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Pending</div>
                <div className="text-lg font-bold text-amber-700 mt-0.5">
                  {monthlyData.inquiries?.pending ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Responded</div>
                <div className="text-lg font-bold text-emerald-700 mt-0.5">
                  {monthlyData.inquiries?.responded ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Closed</div>
                <div className="text-lg font-bold text-slate-700 mt-0.5">
                  {monthlyData.inquiries?.closed ?? 0}
                </div>
              </div>
            </div>
          </div>

          {/* 3. APPOINTMENT ANALYTICS */}
          <div className="p-4 border border-slate-300 rounded-lg print-avoid-break">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                APPOINTMENT ANALYTICS
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                Total Appointments: {monthlyData.appointments?.total ?? 0}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Appointments</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  {monthlyData.appointments?.total ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Pending</div>
                <div className="text-lg font-bold text-amber-700 mt-0.5">
                  {monthlyData.appointments?.pending ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Confirmed</div>
                <div className="text-lg font-bold text-blue-700 mt-0.5">
                  {monthlyData.appointments?.confirmed ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Cancelled</div>
                <div className="text-lg font-bold text-rose-700 mt-0.5">
                  {monthlyData.appointments?.cancelled ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Completed</div>
                <div className="text-lg font-bold text-emerald-700 mt-0.5">
                  {monthlyData.appointments?.completed ?? 0}
                </div>
              </div>
            </div>
          </div>

          {/* 4. HISTORICAL / TREND INFORMATION */}
          <div className="p-4 border border-slate-300 rounded-lg print-avoid-break">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                HISTORICAL / TREND INFORMATION
              </h2>
              <span className="text-xs text-slate-500">
                Cycle Performance & Comparative Context
              </span>
            </div>

            {/* MoM Comparison if previous report is available */}
            {previousMonthReport && (
              <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700">
                <div className="font-semibold text-slate-900 mb-1">
                  Month-over-Month Comparison (vs. {MONTH_NAMES[previousMonthReport.month - 1]} {previousMonthReport.year}):
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div>
                    <span className="text-slate-500">Approved Properties:</span>{' '}
                    <span className="font-bold font-mono">
                      {monthlyData.properties?.approved ?? 0} vs {previousMonthReport.properties?.approved ?? 0}
                      {' '}({((monthlyData.properties?.approved ?? 0) - (previousMonthReport.properties?.approved ?? 0)) >= 0 ? '+' : ''}
                      {(monthlyData.properties?.approved ?? 0) - (previousMonthReport.properties?.approved ?? 0)})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Inquiries Received:</span>{' '}
                    <span className="font-bold font-mono">
                      {monthlyData.inquiries?.total ?? 0} vs {previousMonthReport.inquiries?.total ?? 0}
                      {' '}({((monthlyData.inquiries?.total ?? 0) - (previousMonthReport.inquiries?.total ?? 0)) >= 0 ? '+' : ''}
                      {(monthlyData.inquiries?.total ?? 0) - (previousMonthReport.inquiries?.total ?? 0)})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Appointments Booked:</span>{' '}
                    <span className="font-bold font-mono">
                      {monthlyData.appointments?.total ?? 0} vs {previousMonthReport.appointments?.total ?? 0}
                      {' '}({((monthlyData.appointments?.total ?? 0) - (previousMonthReport.appointments?.total ?? 0)) >= 0 ? '+' : ''}
                      {(monthlyData.appointments?.total ?? 0) - (previousMonthReport.appointments?.total ?? 0)})
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Historical reports table if available */}
            {chronologicalHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Period</th>
                      <th className="py-2 px-3">Total Properties</th>
                      <th className="py-2 px-3">Approved</th>
                      <th className="py-2 px-3">Sold / Rented</th>
                      <th className="py-2 px-3">Inquiries</th>
                      <th className="py-2 px-3">Responded</th>
                      <th className="py-2 px-3">Appointments</th>
                      <th className="py-2 px-3">Completed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {chronologicalHistory.slice(-6).map((item) => {
                      const isSelected = item.month === selectedMonth && item.year === selectedYear;
                      return (
                        <tr key={`${item.month}-${item.year}`} className={isSelected ? 'bg-purple-50/70 font-semibold' : ''}>
                          <td className="py-1.5 px-3">
                            {MONTH_NAMES[item.month - 1]} {item.year}
                            {isSelected && ' (Current)'}
                          </td>
                          <td className="py-1.5 px-3 font-mono">{item.properties?.total ?? 0}</td>
                          <td className="py-1.5 px-3 font-mono">{item.properties?.approved ?? 0}</td>
                          <td className="py-1.5 px-3 font-mono">
                            {(item.properties?.sold ?? 0) + (item.properties?.rented ?? 0)}
                          </td>
                          <td className="py-1.5 px-3 font-mono">{item.inquiries?.total ?? 0}</td>
                          <td className="py-1.5 px-3 font-mono">{item.inquiries?.responded ?? 0}</td>
                          <td className="py-1.5 px-3 font-mono">{item.appointments?.total ?? 0}</td>
                          <td className="py-1.5 px-3 font-mono">{item.appointments?.completed ?? 0}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                No additional historical cycle data currently recorded.
              </p>
            )}
          </div>
        </div>
      )}

      {/* REPORT FOOTER */}
      <div className="pt-4 mt-6 border-t border-slate-300 flex items-center justify-between text-[11px] text-slate-500 print-avoid-break">
        <div>
          EstateSphere Platform Analytics • System Generated Document
        </div>
        <div>
          Confidential Internal Administration
        </div>
      </div>
    </div>
  </>
  );
};

export default AdminAnalytics;
