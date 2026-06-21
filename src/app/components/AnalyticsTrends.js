"use client";
import { useState } from 'react';
import { BarChart3, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

export default function AnalyticsTrends({ incidentHistory = [] }) {
  const [timeRange, setTimeRange] = useState('7d');
  
  // State to track which card the user is hovering over
  const [hoveredIndex, setHoveredIndex] = useState(0);

  // Hardcoded baseline dataset
  const baseJunctions = [
    { name: "Silk Board Junction", avgDelay: "42 Mins", trend: "+12%", severity: "CRITICAL" },
    { name: "Hebbal Flyover Core", avgDelay: "35 Mins", trend: "+8%", severity: "HIGH" },
    { name: "Tin Factory Intersection", avgDelay: "31 Mins", trend: "-4%", severity: "HIGH" },
    { name: "KR Puram Bottleneck", avgDelay: "28 Mins", trend: "+2%", severity: "MODERATE" },
    { name: "Marathahalli Bridge", avgDelay: "24 Mins", trend: "-7%", severity: "MODERATE" },
  ];

  // --- NEW FEATURE: Automatically filter out resolved incidents! ---
  // The moment an officer clicks "Execute Directive" in the chat, it vanishes from this chart.
  const activeIncidents = incidentHistory.filter(incident => !incident.resolved);

  // 1. Format the active events from our history array
  let liveEvents = activeIncidents.map((incident, index) => {
    const eventDate = new Date(incident.timestamp);
    const isFuture = eventDate > new Date();    // Time-traveling logic to determine if this is a pre-deployment scenario (future event) or an active crisis (past event)
    
    return {
      originalIndex: index, // Keep track of the real index for the hover effect
      causeRaw: incident.cause,
      isFuture: isFuture,
      avgDelay: `${incident.data.estimated_duration_minutes || '--'} Mins`,
      severity: incident.priority === 'High' ? "CRITICAL" : "MODERATE",
      isHistoryEvent: true,
      timestamp: incident.timestamp,
      impact: incident.data.impact_radius_meters
    };
  });

  // Operational Hierarchy Sorting Engine
  // 1. Sort by Severity Weight first (CRITICAL > HIGH > MODERATE)
  // 2. If severity is tied, LIVE crises ALWAYS trump FUTURE scheduled events
  const severityWeight = { "CRITICAL": 4, "HIGH": 3, "MODERATE": 2, "LOW": 1 };
  liveEvents.sort((a, b) => {
    if (severityWeight[b.severity] !== severityWeight[a.severity]) {
      return severityWeight[b.severity] - severityWeight[a.severity];
    }
    // Tie-breaker: If 'a' is a future event and 'b' is live, push 'a' down the list
    if (a.isFuture !== b.isFuture) {
      return a.isFuture ? 1 : -1;
    }
    return 0;
  });

  // Re-assign ranks and set dynamic names based on whether the event is live or future
  liveEvents.forEach((event, index) => { 
    event.rank = index + 1; 
    const isTop = index === 0;

    if (event.isFuture) {
      event.name = `${isTop ? '⏳ UPCOMING' : '📅 PLANNED'}: ${event.causeRaw.replace('_', ' ').toUpperCase()}`;
      event.trend = isTop ? "FORECAST" : "SCHEDULED";
    } else {
      event.name = `${isTop ? '🚨 LIVE' : '⚠️ ACTIVE'}: ${event.causeRaw.replace('_', ' ').toUpperCase()}`;
      event.trend = isTop ? "NEW SPIKE" : "LOGGED";
    }
  });

  // 2. Fill the remaining empty slots (max 5) with base data
  const remainingSlots = Math.max(0, 5 - liveEvents.length);
  const paddedBase = baseJunctions.slice(0, remainingSlots).map((j, i) => ({
    ...j,
    originalIndex: null, // Base items don't have interactive spikes
    rank: liveEvents.length + i + 1,
    isHistoryEvent: false
  }));

  const displayJunctions = [...liveEvents, ...paddedBase];

  return (
    <div className="flex flex-col gap-6 animate-fadeIn w-full">
      
      {/* FILTER CONTROLS BAR */}
      <div className="w-full bg-gray-900 border border-gray-800/60 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 size={14} className="text-red-500" />
          <h2 className="text-xs font-black tracking-widest text-gray-200 uppercase">Historical Congestion Trends</h2>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={12} className="text-gray-500" />
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wider text-gray-400 uppercase focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
          >
            <option value="24h">Past 24 Hours</option>
            <option value="7d">Past 7 Days</option>
            <option value="30d">Past 30 Days</option>
          </select>
        </div>
      </div>

      {/* --- RESPONSIVE MODIFICATION: iPad (xl:) uses stacked layout for charts --- */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* LEFT TWO-THIRDS PANEL: CONGESTION CHART */}
        <div className="xl:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-gray-800/60 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-red-500" />
              <h3 className="text-xs font-black tracking-widest text-gray-200 uppercase">Hourly Peak Bottleneck Distribution</h3>
            </div>
            <span className="text-[10px] text-gray-500 font-semibold uppercase hidden sm:block">XGBoost Calibration Wave</span>
          </div>

          <div className="w-full bg-gray-950/40 border border-gray-800/50 rounded-xl p-4 h-64 flex flex-col justify-between relative group overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-between p-4 opacity-10 pointer-events-none">
              <div className="border-b border-gray-700 w-full h-px"></div>
              <div className="border-b border-gray-700 w-full h-px"></div>
              <div className="border-b border-gray-700 w-full h-px"></div>
              <div className="border-b border-gray-700 w-full h-px"></div>
            </div>

            <div className="flex-1 flex items-end justify-center pb-2">
              <svg className="w-full h-44 stroke-current fill-none relative" viewBox="0 0 500 100" preserveAspectRatio="none">
                <path stroke="rgba(239, 68, 68, 0.15)" strokeWidth="1.5" d="M0,80 Q100,20 200,60 T400,10 T500,40" />
                <path stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" d="M0,80 Q100,20 200,60 T400,10 T500,40" />
                <path stroke="#eab308" strokeWidth="1.5" strokeDasharray="3,3" d="M0,90 Q120,40 240,70 T440,30 T500,50" />
                
                {/* DYNAMIC INTERACTIVE SPIKES */}
                {activeIncidents.map((incident, idx) => {
                  const eventDate = new Date(incident.timestamp);
                  const isFuture = eventDate > new Date();
                  const hourFraction = eventDate.getHours() + (eventDate.getMinutes() / 60);
                  const liveSpikeX = (hourFraction / 24) * 500;
                  
                  // VARIABLES SECURELY DEFINED INSIDE THE MAP LOOP!
                  const isHovered = hoveredIndex === idx;
                  const textAnchor = hourFraction > 18 ? "end" : "start";
                  const textOffsetX = hourFraction > 18 ? -8 : 8;

                  // Color Logic: Blue for future forecasts, Red for live crises
                  const activeColor = isFuture ? "#3b82f6" : "#ff0044";
                  const dimColor = isFuture ? "#1e3a8a" : "#ffaa00";
                  
                  return (
                    <g key={idx} className={isHovered ? "animate-pulse" : "opacity-30 transition-opacity"}>
                      <line x1={liveSpikeX} y1="0" x2={liveSpikeX} y2="100" stroke={isHovered ? activeColor : dimColor} strokeWidth={isHovered ? "2" : "1"} strokeDasharray="4 4" />
                      <circle cx={liveSpikeX} cy="30" r={isHovered ? "5" : "3"} fill={isHovered ? activeColor : dimColor} />
                      
                      {isHovered && (
                        <>
                          <text x={liveSpikeX + textOffsetX} y="20" fill="#ffffff" fontSize="11" fontWeight="black" textAnchor={textAnchor}>
                            {eventDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </text>
                          <text x={liveSpikeX + textOffsetX} y="34" fill={activeColor} fontSize="9" fontWeight="bold" letterSpacing="1" textAnchor={textAnchor} className="uppercase">
                            {incident.cause.replace('_', ' ')}
                          </text>
                          <text x={liveSpikeX + textOffsetX} y="46" fill="#a1a1aa" fontSize="8" textAnchor={textAnchor}>
                            Impact: {incident.data.impact_radius_meters}m
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex items-center justify-between border-t border-gray-800/80 pt-2 text-[9px] font-bold tracking-wider text-gray-500 uppercase">
              <span>00:00</span>
              <span className="hidden sm:inline">06:00 (Morning Peak)</span>
              <span className="sm:hidden">06:00</span>
              <span>12:00</span>
              <span className="hidden sm:inline">18:00 (Evening Peak)</span>
              <span className="sm:hidden">18:00</span>
              <span>24:00</span>
            </div>
          </div>
        </div>

        {/* RIGHT ONE-THIRD PANEL: CONGESTION RANKED LEADERBOARD */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-800/60 pb-3">
            <AlertCircle size={14} className="text-red-500" />
            <h3 className="text-xs font-black tracking-widest text-gray-200 uppercase">Top Congested Zones</h3>
          </div>

          <div className="flex flex-col gap-2">
            {displayJunctions.map((junction) => {
              const isCurrentlyHovered = hoveredIndex === junction.originalIndex;
              
              // Dynamic glowing box shadows based on Future vs Live!
              const hoverGlow = junction.isFuture 
                ? 'bg-blue-950/40 border-blue-500/70 shadow-[0_0_20px_rgba(59,130,246,0.2)] scale-[1.02]'
                : 'bg-red-950/40 border-red-500/70 shadow-[0_0_20px_rgba(239,68,68,0.2)] scale-[1.02]';

              return (
                <div 
                  key={junction.rank + junction.name}
                  onMouseEnter={() => {
                    if (junction.isHistoryEvent) setHoveredIndex(junction.originalIndex);
                  }}
                  onMouseLeave={() => setHoveredIndex(0)} 
                  className={`border rounded-xl p-3 flex items-center justify-between transition-all cursor-pointer group ${
                    isCurrentlyHovered
                    ? hoverGlow
                    : junction.isHistoryEvent 
                      ? 'bg-gray-950/80 border-gray-700 hover:border-gray-500'
                      : 'bg-gray-950/30 border-gray-800/60 opacity-50' 
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-black w-4 transition-colors ${
                      junction.isHistoryEvent ? (junction.isFuture ? 'text-blue-500' : 'text-red-500') : 'text-gray-600'
                    }`}>
                      #{junction.rank}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-200 truncate max-w-[120px] sm:max-w-[180px]">{junction.name}</span>
                      <span className={`text-[9px] font-black tracking-widest mt-0.5 ${
                        junction.severity === 'CRITICAL' ? 'text-red-500' : junction.severity === 'HIGH' ? 'text-orange-400' : 'text-yellow-500'
                      }`}>
                        {junction.severity}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col shrink-0">
                    <span className={`text-xs font-black ${junction.isHistoryEvent ? (junction.isFuture ? 'text-blue-400' : 'text-red-400') : 'text-gray-400'}`}>
                      {junction.avgDelay}
                    </span>
                    <span className={`text-[9px] font-bold ${
                      junction.trend === 'NEW SPIKE' || junction.trend.startsWith('+') 
                        ? 'text-red-400' 
                        : junction.trend === 'FORECAST' || junction.trend === 'SCHEDULED'
                          ? 'text-blue-400'
                          : 'text-emerald-400'
                    }`}>
                      {junction.trend}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  );
}