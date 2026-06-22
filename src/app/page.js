'use client';
import { useState, useEffect } from 'react';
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
  const [isModeScheduled, setIsModeScheduled] = useState(false); // --- Lifted from MissionControl ---
  const [eventCause, setEventCause] = useState('vehicle_breakdown');
  const [priority, setPriority] = useState('Low');
  const [latitude, setLatitude] = useState(12.9716); // Default Bengaluru Coordinates
  const [longitude, setLongitude] = useState(77.5946);
  const [startTime, setStartTime] = useState(new Date().toISOString().slice(0, 16));

  // Shared Global Application Pipeline Response States
  const [isLoading, setIsLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);

  // Memory bank to hold up to 5 historical incidents
  const [incidentHistory, setIncidentHistory] = useState([]);

  // Global Memory for ATLAS Copilot so it survives tab switching!
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: "GridLock 2.0 Gemini Tactical Copilot online. Telemetry pipeline handshakes confirmed. Select an active threat context above and ask for containment strategies.",
    }
  ]);

  // Global Memory for executed AI commands! To prevent duplicate dispatches, we track which directives have been sent to the field.
  const [executedDirectives, setExecutedDirectives] = useState(new Set());

  // We use a useEffect running only once on mount to prevent Next.js server/client hydration mismatches.
  useEffect(() => {
    const savedHistory = localStorage.getItem('gridlock_incidentHistory');
    const savedChats = localStorage.getItem('gridlock_chatMessages');
    const savedDirectives = localStorage.getItem('gridlock_executedDirectives');

    if (savedHistory) setIncidentHistory(JSON.parse(savedHistory));
    if (savedChats) setChatMessages(JSON.parse(savedChats));
    if (savedDirectives) setExecutedDirectives(new Set(JSON.parse(savedDirectives)));
  }, []);

  // These hooks trigger automatically whenever your arrays or sets update, saving them silently in the background.
  useEffect(() => {
    localStorage.setItem('gridlock_incidentHistory', JSON.stringify(incidentHistory));
  }, [incidentHistory]);

  useEffect(() => {
    localStorage.setItem('gridlock_chatMessages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    // Sets cannot be directly converted to JSON, so we cast it to an Array first.
    localStorage.setItem('gridlock_executedDirectives', JSON.stringify(Array.from(executedDirectives)));
  }, [executedDirectives]);

  // --- NEW RESOLUTION FEATURE: Mark an incident as resolved so it disappears from Trends ---
  const markIncidentResolved = (timestamp) => {
    setIncidentHistory(prevHistory => 
      prevHistory.map(incident => 
        incident.timestamp === timestamp ? { ...incident, resolved: true } : incident
      )
    );
  };
  // ------------------------------------------------------------------------------------------

  // Playbook Hardcoded Radius Lookup Mock Engine Pipeline
  const handlePredict = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // 1. Construct the payload matching your backend's expected JSON format
    const payload = {
      event_cause: eventCause,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      start_time: new Date(startTime).toISOString(), 
      priority: priority,
    };

    try {
      // 2. Fire the network request to the port exposed by their Docker container
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/predict-anomaly`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Backend server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // 3. Populate your metrics summary cards and map parameters with actual model telemetry!
      setDashboardData(data);

      // --- NEW FIX: THE OOD BOUNCER ---
      // Only add to the global history if it is a REAL threat (Severity > 0).
      // This prevents Out-of-Distribution events from polluting Trends & Copilot.
      if (data.severity_score > 0) {
        // Push the latest incident into our running history log!
        setIncidentHistory(prevHistory => {
          const newEvent = {
            data: data,
            cause: eventCause,
            priority: priority,
            timestamp: startTime,  // We use exact time you selected in the form!
            resolved: false // --- NEW FEATURE: Initialize as NOT resolved ---
          };
          // Add new event to the top, and keep only the latest 5
          return [newEvent, ...prevHistory].slice(0,5);
        });
      }
      // --------------------------------

    } catch (err) {
      setError("Pipeline Connection Error: " + err.message);
    } finally {
      setIsLoading(false); 
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 flex flex-col selection:bg-red-500/30">
      
      {/* --- RESPONSIVE MODIFICATION: Stacked header on mobile (flex-col), row on desktop (md:flex-row) --- */}
      <header className="w-full bg-gray-900/60 backdrop-blur-md border-b border-gray-900 px-4 md:px-6 py-3 flex flex-col md:flex-row items-center justify-between sticky top-0 z-50 gap-3 md:gap-0">
        
        {/* Top bar on mobile (Logo + Admin profile) */}
        <div className="flex items-center justify-between w-full md:w-auto md:gap-8">
          <div className="flex items-center gap-2">
            <span className="text-xs bg-red-600/10 border border-red-500/20 text-red-500 px-2 py-0.5 rounded font-black tracking-widest uppercase">Ops</span>
            <h1 className="text-lg font-black tracking-wider text-gray-100 uppercase">GridLock <span className="text-red-500">2.0</span></h1>
          </div>

          {/* Admin profile (Shows on mobile, hidden on Desktop so it stays on the far right) */}
          <div className="flex md:hidden items-center gap-2 border-l border-gray-800 pl-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <LogOut size={16} className="text-gray-500 hover:text-red-400" />
          </div>
        </div>

        {/* --- RESPONSIVE MODIFICATION: Replaced horizontal scroll with flex-wrap so all tabs are instantly visible without swiping --- */}
        <nav className="flex flex-wrap items-center gap-2 w-full md:w-auto pb-1 md:pb-0">
          {/* Added 'shrink-0' to all buttons so they never squish text */}
          <button
            onClick={() => setActiveTab('mission_control')}
            className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
              activeTab === 'mission_control' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <LayoutDashboard size={14} /> Mission Control
          </button>
          <button
            onClick={() => setActiveTab('trends')}
            className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
              activeTab === 'trends' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <BarChart3 size={14} /> Trends
          </button>
          <button
            onClick={() => setActiveTab('copilot')}
            className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
              activeTab === 'copilot' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <Bot size={14} /> ATLAS Copilot
          </button>
          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all ${
              activeTab === 'diagnostics' ? 'bg-gray-800 text-red-500 shadow-inner border border-gray-700/50' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <Activity size={14} /> Data Quality
          </button>
        </nav>

        {/* Right Session Admin Profile Box (Desktop Only) */}
        <div className="hidden md:flex items-center gap-4 border-l border-gray-800 pl-4">
          <div className="flex items-center gap-2 text-right">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-gray-300">website_admin</span>
          </div>
          <button className="text-gray-500 hover:text-red-400 p-1 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* --- RESPONSIVE MODIFICATION: p-3 on mobile, p-6 on desktop to save space --- */}
      <div className="p-3 md:p-6 flex-1 flex flex-col max-w-[1600px] w-full mx-auto">
        {activeTab === 'mission_control' && (
          <MissionControl 
            isModeScheduled={isModeScheduled} setIsModeScheduled={setIsModeScheduled} // --- NEW FIX ---
            eventCause={eventCause} setEventCause={setEventCause}
            priority={priority} setPriority={setPriority}
            latitude={latitude} setLatitude={setLatitude}
            longitude={longitude} setLongitude={setLongitude}
            startTime={startTime} setStartTime={setStartTime}
            isLoading={isLoading} dashboardData={dashboardData} error={error}
            handlePredict={handlePredict}
          />
        )}
        {activeTab === 'trends' && (
          <AnalyticsTrends 
            incidentHistory={incidentHistory}
          />)}
        {activeTab === 'copilot' && (
          <TacticalCopilot
            incidentHistory={incidentHistory}
            messages={chatMessages} 
            setMessages={setChatMessages}
            executedDirectives={executedDirectives}
            setExecutedDirectives={setExecutedDirectives}
            markIncidentResolved={markIncidentResolved} // --- NEW FEATURE: Passed function down to Copilot ---
          />
        )}
        {activeTab === 'diagnostics' && <SensorMatrix />}
      </div>
    </main>
  );
}