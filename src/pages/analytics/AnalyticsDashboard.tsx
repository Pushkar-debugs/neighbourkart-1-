import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart, 
  Pie, 
  Cell
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Leaf, 
  Calendar, 
  Download,
  Award,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function AnalyticsDashboard() {
  // 1. DAU / MAU User Growth Data
  const userGrowthData = [
    { month: 'Jan', DAU: 110, MAU: 280 },
    { month: 'Feb', DAU: 130, MAU: 320 },
    { month: 'Mar', DAU: 185, MAU: 440 },
    { month: 'Apr', DAU: 210, MAU: 590 },
    { month: 'May', DAU: 280, MAU: 720 },
    { month: 'Jun', DAU: 325, MAU: 880 },
    { month: 'Jul', DAU: 342, MAU: 950 },
  ];

  // 2. Category demand index
  const categoryDemandData = [
    { category: 'Tools', listings: 34, searches: 210 },
    { category: 'Gadgets', listings: 22, searches: 185 },
    { category: 'Kitchen', listings: 18, searches: 92 },
    { category: 'Books', listings: 41, searches: 155 },
    { category: 'Sports', listings: 15, searches: 120 },
    { category: 'Donations', listings: 28, searches: 240 },
  ];

  // 3. Carbon offset trend
  const co2SavingsData = [
    { week: 'Wk 1', savingsKg: 120 },
    { week: 'Wk 2', savingsKg: 280 },
    { week: 'Wk 3', savingsKg: 490 },
    { week: 'Wk 4', savingsKg: 710 },
    { week: 'Wk 5', savingsKg: 940 },
    { week: 'Wk 6', savingsKg: 1120 },
    { week: 'Wk 7', savingsKg: 1240 },
  ];

  // 4. Trust score level distribution
  const trustDistribution = [
    { name: 'Elite (95-100)', value: 45, color: '#10B981' },
    { name: 'High (80-94)', value: 38, color: '#3B82F6' },
    { name: 'Fair (60-79)', value: 12, color: '#F59E0B' },
    { name: 'Unverified', value: 5, color: '#94A3B8' },
  ];

  // Action: Export simulated reports in real CSV text format!
  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Month,Daily Active Users,Monthly Active Users\n"
      + userGrowthData.map(e => `${e.month},${e.DAU},${e.MAU}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "neighbourkart_analytics_july_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            <span>Neighbourhood Growth & Demand Analytics</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Realtime community performance indexes, transactional volumes, categorical demands and sustainability metrics.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs rounded-xl shadow-sm cursor-pointer flex items-center gap-2 transition-all shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Main Grid layout for charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: DAU / MAU curve */}
        <div className="bg-white p-5 rounded-20px border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <Users className="h-4.5 w-4.5 text-primary" />
              <span>Neighbor Engagement (DAU / MAU)</span>
            </h3>
            <span className="text-[10px] bg-blue-50 text-primary font-bold px-2 py-0.5 rounded uppercase">Verified Users</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDau" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMau" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#475569" />
                <YAxis stroke="#475569" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="DAU" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorDau)" name="Daily Active" />
                <Area type="monotone" dataKey="MAU" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorMau)" name="Monthly Active" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Demand vs listings category */}
        <div className="bg-white p-5 rounded-20px border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <TrendingUp className="h-4.5 w-4.5 text-primary" />
              <span>Category Supply vs Search Demand</span>
            </h3>
            <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">Market Index</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDemandData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="category" stroke="#475569" />
                <YAxis stroke="#475569" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f1f5f9' }} />
                <Bar dataKey="listings" fill="#94A3B8" name="Active Listings" radius={[4, 4, 0, 0]} />
                <Bar dataKey="searches" fill="#3B82F6" name="Neighbor Searches" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: Sustainability Carbon Footprint */}
        <div className="bg-white p-5 rounded-20px border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <Leaf className="h-4.5 w-4.5 text-emerald-500 animate-pulse" />
              <span>Cumulative CO₂ Landfill Divert Offset (kg)</span>
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded uppercase">Eco Tracker</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={co2SavingsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#475569" />
                <YAxis stroke="#475569" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="savingsKg" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorSavings)" name="Carbon Saved (kg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 4: Trust Score Distribution Pie */}
        <div className="bg-white p-5 rounded-20px border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
              <span>Neighbor Trust Rating Levels</span>
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded uppercase">KYC Auditing</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 h-64 text-xs">
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trustDistribution}
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {trustDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f1f5f9' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Labels legends */}
            <div className="space-y-2">
              {trustDistribution.map((t, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: t.color }}></div>
                  <span className="font-semibold text-slate-700">{t.name}: <strong>{t.value}%</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
