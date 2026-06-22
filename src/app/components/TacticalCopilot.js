'use client';
import { useState, useRef, useEffect } from 'react';
import { Bot, Send, ShieldAlert, CornerDownLeft, Sparkles, Target, CheckCircle, RefreshCw } from 'lucide-react';

export default function TacticalCopilot({ incidentHistory = [], messages, setMessages, executedDirectives, setExecutedDirectives, markIncidentResolved }) {
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedContextIndex, setSelectedContextIndex] = useState(0);

  // --- DYNAMIC SORTING & RENUMBERING ---
  // We create a fresh, derived list of ONLY active threats, sorted mathematically by Severity %
  // This guarantees #1 is always the most severe crisis the city is facing.
  const activeThreats = [...incidentHistory]
    .filter(inc => !inc.resolved)
    .sort((a, b) => (b.data?.severity_score || 0) - (a.data?.severity_score || 0));
  // --------------------------------------------------
  
  // --- Auto-Switch Context on Resolution ---
  // If the officer resolves the incident they are currently focused on, we automatically shift their focus to the next available active incident so the AI doesn't get stuck.
  useEffect(() => {
    // If the currently selected index goes out of bounds (e.g., we resolved the last item in the array), snap back to 0
    if (selectedContextIndex >= activeThreats.length && activeThreats.length > 0) {
      setSelectedContextIndex(0);
    }
  }, [activeThreats.length, selectedContextIndex]);
  // -----------------------------------------------------

  // --- The Terminal Wipe Function ---
  // This instantly clears the screen back to a clean boot state for your video recording
  const handleClearTerminal = () => {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        text: "GridLock 2.0 Gemini Tactical Copilot online. Terminal refreshed. Telemetry pipeline handshakes confirmed. Awaiting new inputs.",
      }
    ]);
    // We intentionally DO NOT clear executedDirectives here, so units remain dispatched in the system memory!
  };
  // ----------------------------------------------

  const handleExecute = (messageId) => {
    // 1. Mark the message visually as dispatched
    setExecutedDirectives(prev => new Set(prev).add(messageId));

    // 2. Mark the currently selected active incident as RESOLVED
    // We must pass the timestamp from the sorted activeThreats array!
    if (activeThreats.length > 0 && activeThreats[selectedContextIndex]) {
      markIncidentResolved(activeThreats[selectedContextIndex].timestamp);
      setSelectedContextIndex(0); // Instantly snap focus to the next most critical threat
    }
  };

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    
    // --- NEW FEATURE: Determine the exact name of the incident to stamp it on the UI ---
    let activeIncidentName = 'GENERAL COMM';
    if (activeThreats.length > 0 && activeThreats[selectedContextIndex]) {
      activeIncidentName = activeThreats[selectedContextIndex].cause.replace('_', ' ').toUpperCase();
    }
    // -----------------------------------------------------------------------------------

    // --- NEW FEATURE: We now save the contextTag into the message object! ---
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: userText, contextTag: activeIncidentName }]);
    setInputMessage('');
    setIsTyping(true);

    // Build the secret context string from the selected incident to send to Gemini
    let contextStr = "No active incident selected. The city grid is currently clear.";
    
    // --- NEW FEATURE: Read context from the sorted activeThreats array ---
    if (activeThreats.length > 0 && activeThreats[selectedContextIndex]) {
      const activeIncident = activeThreats[selectedContextIndex];
      contextStr = `
        Target Incident: ${activeIncident.cause}
        Priority Level: ${activeIncident.priority}
        Severity Score: ${activeIncident.data?.severity_score}
        Impact Radius: ${activeIncident.data?.impact_radius_meters} meters
        Estimated Delay: ${activeIncident.data?.estimated_duration_minutes} minutes
      `;
    }
  
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userText,
          context: contextStr // Sending the live data context to the AI!
        }),
      });

      if (!response.ok) {
        throw new Error(`Server Error: ${response.status}`);
      }

      const data = await response.json();
      
      // Append the real AI response to the chat
      setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', text: data.reply }]);
      
    } catch (error) {
      // Fallback UI if the backend is down
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        role: 'assistant', 
        text: "⚠️ SYSTEM OFFLINE: Unable to reach ATLAS neural routing matrix. Check Uvicorn terminal logs." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col bg-gray-900 border border-gray-800 rounded-xl h-[calc(100vh-140px)] animate-fadeIn w-full overflow-hidden">
      
      {/* TERMINAL HEADER HEADER CONTROL */}
      <div className="bg-gray-950/60 border-b border-gray-800 px-5 py-3 flex flex-col gap-3">
        
        {/* Top Row: Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot size={14} className="text-red-500" />
            <h2 className="text-xs font-black tracking-widest text-gray-200 uppercase">ATLAS Gemini Tactical Copilot</h2>
          </div>
          
          {/* --- NEW FEATURE: Added the Wipe Terminal button right next to the Sparkles badge --- */}
          <div className="flex items-center gap-2">
            <button 
              onClick={handleClearTerminal}
              className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-gray-200 px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase transition-all"
              title="Clear Terminal Chat History"
            >
              <RefreshCw size={10} /> Wipe Terminal
            </button>
            <div className="hidden sm:flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[9px] font-black tracking-widest text-red-400 uppercase">
              <Sparkles size={10} className="animate-pulse" /> LLM Reasoning Layer
            </div>
          </div>
          {/* ----------------------------------------------------------------------------------- */}
        </div>

        {/* Bottom Row: ACTIVE THREAT CONTEXT SELECTOR */}
        {/* We map over activeThreats instead of incidentHistory. It is pre-sorted and pre-filtered! */}
        {activeThreats.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <span className="text-[10px] font-bold text-gray-500 uppercase shrink-0 flex items-center gap-1">
              <Target size={10} /> Lock Context:
            </span>
            {activeThreats.map((incident, idx) => {
              const isSelected = selectedContextIndex === idx;
              return (
                <button
                  // Using timestamp as a unique key prevents React rendering bugs when items shuffle order
                  key={incident.timestamp} 
                  onClick={() => setSelectedContextIndex(idx)}
                  className={`shrink-0 px-3 py-1 rounded text-[10px] font-black tracking-wider uppercase transition-all ${
                    isSelected 
                    ? 'bg-red-950/50 border border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]' 
                    : 'bg-gray-900 border border-gray-700 text-gray-500 hover:text-gray-300 hover:border-gray-500'
                  }`}
                >
                  {/* The idx is perfectly sequential now (#1, #2, #3), regardless of original history position! */}
                  #{idx + 1} {incident.cause.replace('_', ' ')}
                </button>
              )
            })}
          </div>
        )}
      </div> 

      {/* CHAT MESSAGES PANEL VIEWBOX */}
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-gray-950/20 custom-scrollbar">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`max-w-[80%] rounded-xl p-4 text-xs leading-relaxed font-medium transition-all ${
              msg.role === 'user'
                ? 'self-end bg-gray-800 border border-gray-700/60 text-gray-100 shadow-md'
                : 'self-start bg-gray-900 border border-gray-800/80 text-gray-300 flex items-start gap-3'
            }`}
          >
            {msg.role === 'assistant' && (
              <div className="p-1 bg-red-600/10 border border-red-500/20 rounded text-red-500 mt-0.5 shrink-0">
                <Bot size={12} />
              </div>
            )}
            <div className="flex flex-col gap-1 w-full">
              
              {/* --- NEW FEATURE: Injecting the Reference Tag into the Chat Bubble Header --- */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[9px] font-black tracking-wider text-gray-500 uppercase">
                  {msg.role === 'user' ? 'Operator Terminal' : 'ATLAS AI Node'}
                </span>
                
                {/* Only display the tag on User prompts to keep the UI clean */}
                {msg.role === 'user' && msg.contextTag && (
                  <span className="bg-gray-950 border border-gray-700/80 px-1.5 py-0.5 rounded text-[8px] font-black tracking-widest text-gray-400 uppercase shadow-inner">
                    REF: {msg.contextTag}
                  </span>
                )}
              </div>
              {/* -------------------------------------------------------------------------- */}

              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* THE EXECUTE DIRECTIVE BUTTON */}
              {msg.role === 'assistant' && msg.id !== 1 && (
                <div className="mt-2 flex justify-end">
                  {!executedDirectives.has(msg.id) ? (
                    <button 
                      onClick={() => handleExecute(msg.id)}
                      className="flex items-center gap-1.5 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 text-red-400 px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all active:scale-95"
                    >
                      <Target size={12} /> Execute Directive
                    </button>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-emerald-950/50 border border-emerald-500/50 text-emerald-400 px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase">
                      <CheckCircle size={12} /> Units Dispatched (Resolved)
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="self-start bg-gray-900 border border-gray-800/80 rounded-xl p-4 text-xs text-gray-500 flex items-center gap-2 font-bold tracking-wider uppercase animate-pulse">
            <ShieldAlert size={12} className="text-red-500 animate-spin" />
            Gemini parsing infrastructure graph...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* FIXED FOOTER INPUT CONSOLE CONTROLLER */}
      <div className="bg-gray-950/60 border-t border-gray-800 p-4">
        <form onSubmit={handleSendMessage} className="relative flex items-center bg-gray-950 border border-gray-800 rounded-xl focus-within:border-red-500 transition-colors px-3 py-2.5">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask ATLAS about city anomalies (e.g., 'Execute containment routing for Silk Board accident'...)"
            className="w-full bg-transparent text-xs font-medium text-gray-100 placeholder-gray-600 focus:outline-none pr-12"
          />
          <div className="absolute right-3 flex items-center gap-2">
            <span className="text-[9px] font-black text-gray-600 tracking-wider uppercase border border-gray-800/80 bg-gray-950 px-1.5 py-0.5 rounded flex items-center gap-0.5 hidden sm:flex">
              Enter <CornerDownLeft size={8} />
            </span>
            <button
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              className={`p-1.5 rounded-lg transition-all ${
                inputMessage.trim() && !isTyping
                  ? 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
                  : 'text-gray-700 bg-gray-900/40 cursor-not-allowed'
              }`}
            >
              <Send size={12} />
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}