'use client';
import { useState, useEffect } from 'react';   // For client-side interactivity and state management
import { AlertTriangle, ShieldAlert, Timer, Sliders, MapPin, CalendarClock, Zap } from 'lucide-react';
import dynamic from 'next/dynamic';
const AnomalyMap = dynamic(() => import('./AnomalyMap'), { ssr: false });

export default function MissionControl({
  eventCause, setEventCause,
  priority, setPriority,
  latitude, setLatitude,
  longitude, setLongitude,
  startTime, setStartTime,
  isLoading, dashboardData, error, handlePredict
}) {

  // Local state to toggle between Live Incident and Scheduled Event modes
  const [isModeScheduled, setIsModeScheduled] = useState(false);

  // --- NEW FEATURE: DYNAMIC TIME BOUNDARIES ---
  // Helper to format JavaScript dates into the 'YYYY-MM-DDThh:mm' format required by the HTML input
  const formatForDateTimeInput = (dateObj) => {
    const offset = dateObj.getTimezoneOffset() * 60000;
    return (new Date(dateObj - offset)).toISOString().slice(0, 16);
  };

  // --- NEW BULLETPROOF FIX: Track if the component has mounted on the client ---
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);
  // ----------------------------------------------------------------------------

  const now = new Date();

  // 1. Live Incident Boundaries (Past 7 days up to right NOW)
  const liveMax = formatForDateTimeInput(now);
  const liveMinDate = new Date(now);
  liveMinDate.setDate(now.getDate() - 7); 
  const liveMin = formatForDateTimeInput(liveMinDate);

  // 2. Scheduled Event Boundaries (Right NOW up to 2 years in the future)
  const scheduledMin = formatForDateTimeInput(now);
  const scheduledMaxDate = new Date(now);
  scheduledMaxDate.setFullYear(now.getFullYear() + 2); 
  const scheduledMax = formatForDateTimeInput(scheduledMaxDate);
  // ---------------------------------------------

  // --- NEW FEATURE: SMART TOGGLE HANDLER ---
  // When switching modes, we reset the time to "Now" so the user doesn't get 
  // trapped by an old date that violates the new mode's min/max rules.
  const handleModeToggle = (toScheduled) => {
    setIsModeScheduled(toScheduled);
    setEventCause(toScheduled ? 'public_event' : 'vehicle_breakdown');
    setStartTime(formatForDateTimeInput(new Date())); // Resets to exactly right now
  };
  // ---------------------------------------------

  return (
    <div className="flex flex-col gap-6 animate-fadeIn w-full">
      
      {/* 📊 TOP ROW: HIGH-FIDELITY KPI METRICS CARDS WITH INLINE MINI SPARKLINES */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Card 1: Severity Index Status */}
        <div className="bg-gray-900 border border-gray-800/60 rounded-xl p-4 md:p-5 relative overflow-hidden flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Severity Assessment</span>
            <span className={`text-3xl font-black mt-1 ${priority === 'High' ? 'text-red-500' : 'text-emerald-500'}`}>
              {(dashboardData?.severity_score !== undefined && dashboardData?.severity_score !== null) 
                ? `${(dashboardData.severity_score * 100).toFixed(0)}%` 
                : '--'}
            </span>
            <span className="text-gray-500 text-[10px] mt-0.5 font-medium">Model Confidence Engine Log</span>
          </div>
          <svg className="w-16 md:w-20 h-10 stroke-current text-red-500/30 fill-none" viewBox="0 0 100 40">
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M0,25 L15,20 L30,30 L45,10 L60,28 L75,15 L90,35 L100,5" />
          </svg>
        </div>

        {/* Card 2: Estimated Clearance Duration */}
        <div className="bg-gray-900 border border-gray-800/60 rounded-xl p-4 md:p-5 relative overflow-hidden flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Estimated Clearance Time</span>
            <span className="text-3xl font-black mt-1 text-yellow-500">
              {dashboardData?.estimated_duration_minutes ? `${dashboardData.estimated_duration_minutes} Mins` : '--'}
            </span>
            <span className="text-gray-500 text-[10px] mt-0.5 font-medium">XGBoost Statistical Target</span>
          </div>
          <svg className="w-16 md:w-20 h-10 stroke-current text-yellow-500/20 fill-none" viewBox="0 0 100 40">
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M0,30 L20,15 L40,25 L60,5 L80,22 L100,12" />
          </svg>
        </div>

        {/* Card 3: Model Blast Impact Radius */}
        <div className="bg-gray-900 border border-gray-800/60 rounded-xl p-4 md:p-5 relative overflow-hidden flex items-center justify-between md:col-span-2 xl:col-span-1">
          <div className="flex flex-col">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Predicted Impact Radius</span>
            <span className="text-3xl font-black mt-1 text-blue-400">
              {dashboardData?.impact_radius_meters ? `${dashboardData.impact_radius_meters}m` : '--'}
            </span>
            <span className="text-gray-500 text-[10px] mt-0.5 font-medium">Playbook Metric Matrix</span>
          </div>
          <svg className="w-16 md:w-20 h-10 stroke-current text-blue-500/20 fill-none" viewBox="0 0 100 40">
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M0,10 L25,32 L50,15 L75,25 L100,5" />
          </svg>
        </div>
      </div>

      {/* 🎛️ MAIN SPLIT WORKSPACE INTERFACE */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* LEFT COLUMN PANEL: INCIDENT CONTROL PANEL INPUT LOG */}
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-4 md:p-5 flex flex-col gap-4 relative">
          
          <div className="flex flex-col gap-4 border-b border-gray-800/60 pb-4">
            <div className="flex items-center gap-2">
              <Sliders size={14} className="text-red-500" />
              <h2 className="text-xs font-black tracking-widest text-gray-200 uppercase">Log Anomaly Data</h2>
            </div>

            <div className="flex bg-gray-950 border border-gray-800 rounded-lg p-1">
              <button 
                type="button"
                // --- NEW FEATURE: Switched to smart toggle handler ---
                onClick={() => handleModeToggle(false)}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-md text-[10px] font-black tracking-widest uppercase transition-all ${
                  !isModeScheduled ? 'bg-red-500/10 text-red-500 shadow-sm' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Zap size={12} /> Live Incident
              </button>
              <button 
                type="button"
                // --- NEW FEATURE: Switched to smart toggle handler ---
                onClick={() => handleModeToggle(true)}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-md text-[10px] font-black tracking-widest uppercase transition-all ${
                  isModeScheduled ? 'bg-blue-500/10 text-blue-400 shadow-sm' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <CalendarClock size={12} /> Scheduled Event
              </button>
            </div>
          </div>

          <form onSubmit={handlePredict} className="flex flex-col gap-4 mt-1">
            
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                {isModeScheduled ? 'Planned Event Type' : 'Event Cause Type'}
              </label>
              <select 
                value={eventCause} 
                onChange={(e) => setEventCause(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
              >
                {!isModeScheduled ? (
                  <>
                    <option value="vehicle_breakdown">Vehicle Breakdown</option>
                    <option value="water_logging">Water Logging</option>
                    <option value="pot_holes">Potholes</option>
                    <option value="accident">Accident</option>
                  </>
                ) : (
                  <>
                    <option value="public_event">Public Event / Rally</option>
                    <option value="construction">Construction / Roadworks</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Priority Classification</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button" onClick={() => setPriority('Low')}
                  className={`py-2 sm:py-1.5 rounded-lg text-xs font-bold tracking-wide border uppercase transition-all ${
                    priority === 'Low' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-gray-950 border-gray-800 text-gray-400'
                  }`}
                >
                  Low Risk
                </button>
                <button
                  type="button" onClick={() => setPriority('High')}
                  className={`py-2 sm:py-1.5 rounded-lg text-xs font-bold tracking-wide border uppercase transition-all ${
                    priority === 'High' ? 'bg-red-500/10 border-red-500 text-red-400' : 'bg-gray-950 border-gray-800 text-gray-400'
                  }`}
                >
                  High Risk
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin size={10} /> Latitude
                </label>
                <input 
                  type="number" step="any" required value={latitude} onChange={(e) => setLatitude(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin size={10} /> Longitude
                </label>
                <input 
                  type="number" step="any" required value={longitude} onChange={(e) => setLongitude(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Timer size={10} /> {isModeScheduled ? 'Scheduled Start Time' : 'Incident Start Time'}
              </label>
              <input 
                type="datetime-local" 
                required 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)}
               // --- Only apply the time limits AFTER the browser takes over ---
                min={isMounted ? (isModeScheduled ? scheduledMin : liveMin) : ""}
                max={isMounted ? (isModeScheduled ? scheduledMax : liveMax) : ""}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className={`w-full font-bold py-3 md:py-2.5 px-4 rounded-lg text-xs uppercase tracking-widest transition-all ${
                isLoading 
                  ? 'bg-gray-800 border border-gray-700 text-gray-500 cursor-not-allowed' 
                  : 'bg-red-600 hover:bg-red-700 active:scale-[0.99] border border-red-500/20 text-white shadow-lg shadow-red-600/10'
              }`}
            >
              {isLoading ? 'Running Pipelines...' : (isModeScheduled ? 'Forecast Event Impact' : 'Predict Incident Impact')}
            </button>
          </form>

          {error && <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-lg text-[11px] text-red-400 font-medium mt-2">{error}</div>}
        </section>

        {/* RIGHT COLUMNS: GEOSPATIAL MAP CANVAS CONTAINER & DEPLOYMENT FEED */}
        <section className="xl:col-span-2 flex flex-col gap-6 relative w-full">
          
          {isLoading && (
            <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-3 rounded-xl border border-red-500/20">
              <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-bold tracking-widest text-red-400 uppercase animate-pulse text-center px-4">AI Engine Calculating Blast Radius...</p>
            </div>
          )}

          <div className="bg-gray-900 border border-gray-800 rounded-xl h-64 md:h-72 lg:h-96 overflow-hidden relative">
            <AnomalyMap 
              predictionData={dashboardData}
              currentLat={parseFloat(latitude)} 
              currentLng={longitude} 
            />
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 md:p-5 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-800/60 pb-2 gap-2 sm:gap-0">
              <div className="flex items-center gap-2">
                <ShieldAlert size={14} className="text-red-500 shrink-0" />
                <h3 className="text-xs font-black tracking-widest text-gray-200 uppercase truncate">AI Tactical Deployment</h3>
              </div>
              <span className={`text-[9px] font-black tracking-widest px-2 py-0.5 rounded uppercase border w-fit ${
                dashboardData ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-gray-950 border-gray-800 text-gray-500'
              }`}>
                {dashboardData ? 'Pipeline Ready' : 'Awaiting Telemetry'}
              </span>
            </div>
            
            <div className="bg-gray-950/40 border border-gray-800/60 rounded-xl p-4 text-xs leading-relaxed text-gray-300 min-h-[90px] font-medium">
              {dashboardData?.ai_recommendation || (
                <div className="flex items-center gap-2 text-gray-500 italic">
                  <AlertTriangle size={12} className="text-gray-600 shrink-0" />
                  Awaiting real-time structural anomaly telemetry...
                </div>
              )}
            </div>
          </div>

        </section>
      </div>
    </div>
  );
}