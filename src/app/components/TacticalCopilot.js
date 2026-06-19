'use client';
import { useState, useRef, useEffect } from 'react';
import { Bot, Send, ShieldAlert, CornerDownLeft, Sparkles, Target, CheckCircle } from 'lucide-react';

export default function TacticalCopilot({ incidentHistory = [], messages, setMessages, executedDirectives, setExecutedDirectives }) {
  // const [messages, setMessages] = useState([
  //   {
  //     id: 1,
  //     role: 'assistant',
  //     text: "GridLock 2.0 Gemini Tactical Copilot online. Telemetry pipeline handshakes confirmed. Ask me for containment strategies, alternative evacuation corridors, or resource routing logs.",
  //   }
  // ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  // Track which incident the officer has selected as context (defaults to 0, the newest)
  const [selectedContextIndex, setSelectedContextIndex] = useState(0);
  
  const handleExecute = (messageId) => {
    setExecutedDirectives(prev => new Set(prev).add(messageId));
  };

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    // Instantly show the user's message in the UI
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: userText }]);
    setInputMessage('');
    setIsTyping(true);

  // Build the secret context string from the selected incident to send to Gemini
    let contextStr = "No active incident selected.";
    if (incidentHistory.length > 0 && incidentHistory[selectedContextIndex]) {
      const activeIncident = incidentHistory[selectedContextIndex];
      contextStr = `
        Target Incident: ${activeIncident.cause}
        Priority Level: ${activeIncident.priority}
        Impact Radius: ${activeIncident.data.impact_radius_meters} meters
        Estimated Delay: ${activeIncident.data.estimated_duration_minutes} minutes
      `;
    }
  
    try {
      // 2. Ping the FastAPI backend (Using 127.0.0.1 to protect your Wi-Fi!)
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
      
      // 3. Append the real AI response to the chat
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
      
      {/* 🛠️ RECTIFIED: Changed this header to "flex-col gap-3" so the Title Row and Context Row stack vertically inside the same header box */}
      {/* TERMINAL HEADER HEADER CONTROL */}
      <div className="bg-gray-950/60 border-b border-gray-800 px-5 py-3 flex flex-col gap-3">
        
        {/* 🛠️ RECTIFIED: Wrapped your Title and Sparkles badge in a "flex justify-between" row */}
        {/* Top Row: Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot size={14} className="text-red-500" />
            <h2 className="text-xs font-black tracking-widest text-gray-200 uppercase">ATLAS Gemini Tactical Copilot</h2>
          </div>
          <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[9px] font-black tracking-widest text-red-400 uppercase">
            <Sparkles size={10} className="animate-pulse" /> LLM Reasoning Layer
          </div>
        </div>

        {/* Bottom Row: ACTIVE THREAT CONTEXT SELECTOR */}
        {incidentHistory.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            <span className="text-[10px] font-bold text-gray-500 uppercase shrink-0 flex items-center gap-1">
              <Target size={10} /> Lock Context:
            </span>
            {incidentHistory.map((incident, idx) => {
              const isSelected = selectedContextIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedContextIndex(idx)}
                  className={`shrink-0 px-3 py-1 rounded text-[10px] font-black tracking-wider uppercase transition-all ${
                    isSelected 
                    ? 'bg-red-950/50 border border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]' 
                    : 'bg-gray-900 border border-gray-700 text-gray-500 hover:text-gray-300 hover:border-gray-500'
                  }`}
                >
                  #{idx + 1} {incident.cause.replace('_', ' ')}
                </button>
              )
            })}
          </div>
        )}
      </div> 
      {/* 🛠️ RECTIFIED: Removed the stray </div> that was sitting here and breaking the layout! */}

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
              <span className="text-[9px] font-black tracking-wider text-gray-500 uppercase">
                {msg.role === 'user' ? 'Operator Terminal' : 'ATLAS AI Node'}
              </span>
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* THE EXECUTE DIRECTIVE BUTTON (Only shows for the AI)*/}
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
                      <CheckCircle size={12} /> Units Dispatched
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Dynamic Typing/Inference Radar Indicator */}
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
            <span className="text-[9px] font-black text-gray-600 tracking-wider uppercase border border-gray-800/80 bg-gray-950 px-1.5 py-0.5 rounded flex items-center gap-0.5">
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