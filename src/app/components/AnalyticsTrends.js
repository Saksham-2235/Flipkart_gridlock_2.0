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

  // 1. Format the events from our history array
  let liveEvents = incidentHistory.map((incident, index) => {
    return {
      originalIndex: index, // Keep track of the real index for the hover effect
      name: `🚨 LIVE: ${incident.cause.replace('_', ' ').toUpperCase()}`,
      avgDelay: `${incident.data.estimated_duration_minutes || '--'} Mins`,
      trend: "NEW SPIKE",
      severity: incident.priority === 'High' ? "CRITICAL" : "MODERATE",
      isHistoryEvent: true,
      timestamp: incident.timestamp,
      impact: incident.data.impact_radius_meters
    };
  });

  // NEW FLEX: Sort multiple live events by Severity Weight!
  const severityWeight = { "CRITICAL": 4, "HIGH": 3, "MODERATE": 2, "LOW": 1 };
  liveEvents.sort((a, b) => severityWeight[b.severity] - severityWeight[a.severity]);

  // Re-assign ranks so the numbers (1, 2, 3) stay in perfect order after sorting,
  // and smartly downgrade the label of older/lower-priority events to "ACTIVE"
  liveEvents.forEach((event, index) => { 
    event.rank = index + 1; 
    if (index > 0) {
      event.name = event.name.replace('🚨 LIVE', '⚠️ ACTIVE');
      event.trend = "LOGGED";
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* LEFT TWO-THIRDS PANEL: CONGESTION CHART */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-gray-800/60 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-red-500" />
              <h3 className="text-xs font-black tracking-widest text-gray-200 uppercase">Hourly Peak Bottleneck Distribution</h3>
            </div>
            <span className="text-[10px] text-gray-500 font-semibold uppercase">XGBoost Calibration Wave</span>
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
                {incidentHistory.map((incident, idx) => {
                  const eventDate = new Date(incident.timestamp);
                  const hourFraction = eventDate.getHours() + (eventDate.getMinutes() / 60);
                  const liveSpikeX = (hourFraction / 24) * 500;
                  
                  // VARIABLES SECURELY DEFINED INSIDE THE MAP LOOP!
                  const isHovered = hoveredIndex === idx;
                  const textAnchor = hourFraction > 18 ? "end" : "start";
                  const textOffsetX = hourFraction > 18 ? -8 : 8;
                  
                  return (
                    <g key={idx} className={isHovered ? "animate-pulse" : "opacity-30 transition-opacity"}>
                      <line x1={liveSpikeX} y1="0" x2={liveSpikeX} y2="100" stroke={isHovered ? "#ff0044" : "#ffaa00"} strokeWidth={isHovered ? "2" : "1"} strokeDasharray="4 4" />
                      <circle cx={liveSpikeX} cy="30" r={isHovered ? "5" : "3"} fill={isHovered ? "#ff0044" : "#ffaa00"} />
                      
                      {/* Only draw the text tooltip if this specific spike is hovered! */}
                      {isHovered && (
                        <>
                          <text x={liveSpikeX + textOffsetX} y="20" fill="#ffffff" fontSize="11" fontWeight="black" textAnchor={textAnchor}>
                            {eventDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </text>
                          <text x={liveSpikeX + textOffsetX} y="34" fill="#ff0044" fontSize="9" fontWeight="bold" letterSpacing="1" textAnchor={textAnchor} className="uppercase">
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
              <span>06:00 (Morning Peak)</span>
              <span>12:00</span>
              <span>18:00 (Evening Peak)</span>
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
              
              return (
                <div 
                  key={junction.rank + junction.name}
                  onMouseEnter={() => {
                    if (junction.isHistoryEvent) setHoveredIndex(junction.originalIndex);
                  }}
                  onMouseLeave={() => setHoveredIndex(0)} 
                  className={`border rounded-xl p-3 flex items-center justify-between transition-all cursor-pointer group ${
                    isCurrentlyHovered
                    ? 'bg-red-950/40 border-red-500/70 shadow-[0_0_20px_rgba(239,68,68,0.2)] scale-[1.02]' 
                    : junction.isHistoryEvent 
                      ? 'bg-gray-950/80 border-gray-700 hover:border-gray-500'
                      : 'bg-gray-950/30 border-gray-800/60 opacity-50' 
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-black w-4 transition-colors ${junction.isHistoryEvent ? 'text-red-500' : 'text-gray-600'}`}>
                      #{junction.rank}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-200">{junction.name}</span>
                      <span className={`text-[9px] font-black tracking-widest mt-0.5 ${
                        junction.severity === 'CRITICAL' ? 'text-red-500' : junction.severity === 'HIGH' ? 'text-orange-400' : 'text-yellow-500'
                      }`}>
                        {junction.severity}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col">
                    <span className={`text-xs font-black ${junction.isHistoryEvent ? 'text-red-400' : 'text-gray-400'}`}>{junction.avgDelay}</span>
                    <span className={`text-[9px] font-bold ${junction.trend === 'NEW SPIKE' || junction.trend.startsWith('+') ? 'text-red-400' : 'text-emerald-400'}`}>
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