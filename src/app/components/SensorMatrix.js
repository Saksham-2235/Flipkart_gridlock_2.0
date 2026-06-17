'use client';
import { Activity, ShieldCheck, Cpu, HardDrive, RefreshCw } from 'lucide-react';

export default function SensorMatrix() {
  
  // Hardcoded IoT matrix data matching the style parameters of your final image
  const integrityMetrics = [
    { id: "M-109", type: "Loop Detector Feed", zone: "Zone 1 (North)", integrity: "98.4%", status: "ONLINE" },
    { id: "M-441", type: "CCTV Video Telemetry", zone: "Zone 4 (Silk Board)", integrity: "41.2%", status: "CONTAMINATED" },
    { id: "M-218", type: "GPS Fleet Tracking API", zone: "Zone 2 (East)", integrity: "92.7%", status: "ONLINE" },
    { id: "M-805", type: "Radar Speed Sensors", zone: "Zone 5 (South)", integrity: "0.0%", status: "DEAD_END" },
    { id: "M-332", type: "Enforcement Node Hub", zone: "Zone 3 (West)", integrity: "87.5%", status: "WARNING" }
  ];

  return (
    <div className="flex flex-col gap-6 animate-fadeIn w-full">
      
      {/* HEADER MATRIX STATUS BANNER */}
      <div className="w-full bg-gray-900 border border-gray-800/60 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-red-500" />
          <h2 className="text-xs font-black tracking-widest text-gray-200 uppercase">IoT Edge Data Integrity & Infrastructure Governance</h2>
        </div>
        <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-black tracking-widest text-emerald-400 uppercase">
          <ShieldCheck size={10} /> System Stable: 87.3% Health
        </div>
      </div>

      {/* TOP METRIC DIAGNOSTIC BLOCKS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800/60 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Total Active Issues</span>
            <p className="text-xl font-black text-red-500 mt-1">1,248</p>
          </div>
          <Cpu size={18} className="text-gray-700" />
        </div>
        <div className="bg-gray-900 border border-gray-800/60 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Orphan GPS Records</span>
            <p className="text-xl font-black text-yellow-500 mt-1">338</p>
          </div>
          <HardDrive size={18} className="text-gray-700" />
        </div>
        <div className="bg-gray-900 border border-gray-800/60 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Null Telemetry Rates</span>
            <p className="text-xl font-black text-purple-400 mt-1">4.2%</p>
          </div>
          <Activity size={18} className="text-gray-700" />
        </div>
        <div className="bg-gray-900 border border-gray-800/60 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Dead End Pipelines</span>
            <p className="text-xl font-black text-gray-400 mt-1">85</p>
          </div>
          <RefreshCw size={18} className="text-gray-700" />
        </div>
      </div>

      {/* DETAILED LOG INTEGRITY LIST LAYOUT CONTAINER */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-4">
        <div className="border-b border-gray-800/60 pb-3">
          <h3 className="text-xs font-black tracking-widest text-gray-200 uppercase">Edge Sensor Health Grid</h3>
        </div>

        <div className="flex flex-col gap-2">
          {integrityMetrics.map((node) => (
            <div 
              key={node.id}
              className="bg-gray-950/40 border border-gray-800/60 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-gray-800 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-200">{node.type}</span>
                  <span className="text-[9px] font-bold text-gray-500 tracking-wider uppercase mt-0.5">{node.zone}</span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-0 border-gray-900 pt-2 sm:pt-0">
                <div className="flex flex-col sm:text-right">
                  <span className="text-xs font-black text-gray-300">{node.integrity}</span>
                  <span className="text-[9px] font-medium text-gray-500 uppercase tracking-wider mt-0.5">Packet Accuracy</span>
                </div>

                <span className={`text-[9px] font-black tracking-widest px-2.5 py-1 rounded-md border min-w-[100px] text-center ${
                  node.status === 'ONLINE' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                  node.status === 'WARNING' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                  node.status === 'CONTAMINATED' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                  'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {node.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}