'use client';
import { useState } from 'react';
import { BarChart3, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

export default function AnalyticsTrends() {
  const [timeRange, setTimeRange] = useState('7d');

  // Hardcoded premium operational dataset matching the image specs
  const topCongestedJunctions = [
    { rank: 1, name: "Silk Board Junction", avgDelay: "42 Mins", trend: "+12%", severity: "CRITICAL" },
    { rank: 2, name: "Hebbal Flyover Core", avgDelay: "35 Mins", trend: "+8%", severity: "HIGH" },
    { rank: 3, name: "Tin Factory Intersection", avgDelay: "31 Mins", trend: "-4%", severity: "HIGH" },
    { rank: 4, name: "KR Puram Bottleneck", avgDelay: "28 Mins", trend: "+2%", severity: "MODERATE" },
    { rank: 5, name: "Marathahalli Bridge", avgDelay: "24 Mins", trend: "-7%", severity: "MODERATE" },
  ];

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

      {/* TWO COLUMN CHART GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* LEFT TWO-THIRDS PANEL: MULTI-DIMENSIONAL CONGESTION CHART PLACEHOLDER */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-gray-800/60 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-red-500" />
              <h3 className="text-xs font-black tracking-widest text-gray-200 uppercase">Hourly Peak Bottleneck Distribution</h3>
            </div>
            <span className="text-[10px] text-gray-500 font-semibold uppercase">XGBoost Calibration Wave</span>
          </div>

          {/* SVG Multi-Line Chart Simulation mimicking the premium asset layout */}
          <div className="w-full bg-gray-950/40 border border-gray-800/50 rounded-xl p-4 h-64 flex flex-col justify-between relative group overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-between p-4 opacity-10 pointer-events-none">
              <div className="border-b border-gray-700 w-full h-px"></div>
              <div className="border-b border-gray-700 w-full h-px"></div>
              <div className="border-b border-gray-700 w-full h-px"></div>
              <div className="border-b border-gray-700 w-full h-px"></div>
            </div>

            <div className="flex-1 flex items-end justify-center pb-2">
              <svg className="w-full h-44 stroke-current fill-none" viewBox="0 0 500 100" preserveAspectRatio="none">
                {/* Background Grid Lines Area */}
                <path stroke="rgba(239, 68, 68, 0.15)" strokeWidth="1.5" d="M0,80 Q100,20 200,60 T400,10 T500,40" />
                {/* Foreground Vector Trend */}
                <path stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" d="M0,80 Q100,20 200,60 T400,10 T500,40" />
                <path stroke="#eab308" strokeWidth="1.5" strokeDasharray="3,3" d="M0,90 Q120,40 240,70 T440,30 T500,50" />
              </svg>
            </div>

            {/* X-Axis Labels */}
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
            {topCongestedJunctions.map((junction) => (
              <div 
                key={junction.rank}
                className="bg-gray-950/50 border border-gray-800/60 rounded-xl p-3 flex items-center justify-between hover:border-gray-700/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-gray-600 group-hover:text-red-500 transition-colors w-4">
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
                  <span className="text-xs font-black text-gray-100">{junction.avgDelay}</span>
                  <span className={`text-[9px] font-bold ${junction.trend.startsWith('+') ? 'text-red-400' : 'text-emerald-400'}`}>
                    {junction.trend} delay
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}