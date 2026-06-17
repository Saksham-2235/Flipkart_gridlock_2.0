'use client';
import { useState } from 'react';
import { LayoutDashboard, BarChart3, Bot, Activity, LogOut } from 'lucide-react';

// Import our Tab Panels
import MissionControl from './components/MissionControl';
import AnalyticsTrends from './components/AnalyticsTrends';
import TacticalCopilot from './components/TacticalCopilot';
import SensorMatrix from './components/SensorMatrix';

export default function Home() {
  // Navigation Menu Active Tab Controller
  const [activeTab, setActiveTab] = useState('mission_control');

  // Unified Global Input Form States
  const [eventCause, setEventCause] = useState('vehicle_breakdown');
  const [priority, setPriority] = useState('Low');
  const [latitude, setLatitude] = useState(12.9716); // Default Bengaluru Coordinates
  const [longitude, setLongitude] = useState(77.5946);
  const [startTime, setStartTime] = useState(new Date().toISOString().slice(0, 16));

  // Shared Global Application Pipeline Response States
  const [isLoading, setIsLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);

  // Playbook Hardcoded Radius Lookup Mock Engine Pipeline
  const handlePredict = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Simulate network processing delays
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const RADIUS_LOOKUP = {
        "vehicle_breakdown_High": 1800, "vehicle_breakdown_Low": 900,
        "water_logging_High": 1654,     "water_logging_Low": 800,
        "pot_holes_High": 600,          "pot_holes_Low": 300,
        "accident_High": 2000,          "accident_Low": 1000,
      };

      const lookupKey = `${eventCause}_${priority}`;
      const computedRadius = RADIUS_LOOKUP[lookupKey] || 500;

      setDashboardData({
        severity_score: priority === "High" ? 0.88 : 0.34,
        estimated_duration_minutes: eventCause === "water_logging" ? 270 : 115,
        impact_radius_meters: computedRadius,
        ai_recommendation: priority === "High" 
          ? `CRITICAL ALERT: Deploy 1 high-capacity utility pump and 4 traffic wardens to divert vehicles away from coordinates [${latitude}, ${longitude}]. Establish immediate barricades at adjacent junctions.`
          : `MONITORING: Minor hazard detected. Deploy 1 sweeping unit to monitor clearance over the next hour. No immediate diversions required.`,
        status: "success"
      });
    } catch (err) {
      setError("Mock Pipeline Processing Failure: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 flex flex-col selection:bg-red-500/30">
      
      {/* PERSISTENT HEADER NAVIGATION BAR - Matches Premium Image Assets */}
      <header className="w-full bg-gray-900/60 backdrop-blur-md border-b border-gray-900 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-8">
          {/* Logo Brand Title */}
          <div className="flex items-center gap-2">
            <span className="text-xs bg-red-600/10 border border-red-500/20 text-red-500 px-2 py-0.5 rounded font-black tracking-widest uppercase">Ops</span>
            <h1 className="text-lg font-black tracking-wider text-gray-100 uppercase">GridLock <span className="text-red-500">2.0</span></h1>
          </div>

          {/* Navigation Action Control Tabs */}
          <nav className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('mission_control')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
                activeTab === 'mission_control' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
              }`}
            >
              <LayoutDashboard size={14} /> Mission Control
            </button>
            <button
              onClick={() => setActiveTab('trends')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
                activeTab === 'trends' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
              }`}
            >
              <BarChart3 size={14} /> Trends
            </button>
            <button
              onClick={() => setActiveTab('copilot')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
                activeTab === 'copilot' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
              }`}
            >
              <Bot size={14} /> ATLAS Copilot
            </button>
            <button
              onClick={() => setActiveTab('diagnostics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
                activeTab === 'diagnostics' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
              }`}
            >
              <Activity size={14} /> Data Quality
            </button>
          </nav>
        </div>

        {/* Right Session Admin Profile Box */}
        <div className="flex items-center gap-4 border-l border-gray-800 pl-4">
          <div className="flex items-center gap-2 text-right">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-gray-300">website_admin</span>
          </div>
          <button className="text-gray-500 hover:text-red-400 p-1 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* DYNAMIC COMPONENT PANEL CONSOLE ROUTER */}
      <div className="p-6 flex-1 flex flex-col max-w-[1600px] w-full mx-auto">
        {activeTab === 'mission_control' && (
          <MissionControl 
            eventCause={eventCause} setEventCause={setEventCause}
            priority={priority} setPriority={setPriority}
            latitude={latitude} setLatitude={setLatitude}
            longitude={longitude} setLongitude={setLongitude}
            startTime={startTime} setStartTime={setStartTime}
            isLoading={isLoading} dashboardData={dashboardData} error={error}
            handlePredict={handlePredict}
          />
        )}
        {activeTab === 'trends' && <AnalyticsTrends />}
        {activeTab === 'copilot' && <TacticalCopilot />}
        {activeTab === 'diagnostics' && <SensorMatrix />}
      </div>
    </main>
  );
}