'use client';
import { useState, useRef, useEffect } from 'react';
import { Bot, Send, ShieldAlert, CornerDownLeft, Sparkles } from 'lucide-react';

export default function TacticalCopilot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: "GridLock 2.0 Gemini Tactical Copilot online. Telemetry pipeline handshakes confirmed. Ask me for containment strategies, alternative evacuation corridors, or resource routing logs.",
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll mechanics to keep timeline monitoring fluent
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: userText }]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate a 1.5s AI inference thinking delay
    setTimeout(() => {
      let botResponse = `Analysis complete for query: "${userText}". Baseline models indicate standard deployment rules apply. Monitor downstream nodes for flow divergence.`;
      
      // Local operational overrides to make the sandbox interactive
      if (userText.toLowerCase().includes('silk board') || userText.toLowerCase().includes('accident')) {
        botResponse = "TACTICAL DIRECTIVE: Silk Board incident logged. Heavy congestion cascade expected on Outer Ring Road. Overwrite cycle timings for Zone 4 signal clusters immediately. Divert inbound commercial cargo toward bypass corridors.";
      } else if (userText.toLowerCase().includes('flood') || userText.toLowerCase().includes('water')) {
        botResponse = "ENVIRONMENTAL EMERGENCY CRITERIA MET: Localized waterlogging detected. Dispatching municipal drainage unit to primary coordinate sector. Adjusting public transit routing schedules across adjacent lanes.";
      }

      setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', text: botResponse }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col bg-gray-900 border border-gray-800 rounded-xl h-[calc(100vh-140px)] animate-fadeIn w-full overflow-hidden">
      
      {/* TERMINAL HEADER HEADER CONTROL */}
      <div className="bg-gray-950/60 border-b border-gray-800 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot size={14} className="text-red-500" />
          <h2 className="text-xs font-black tracking-widest text-gray-200 uppercase">ATLAS Gemini Tactical Copilot</h2>
        </div>
        <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[9px] font-black tracking-widest text-red-400 uppercase">
          <Sparkles size={10} className="animate-pulse" /> LLM Reasoning Layer
        </div>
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
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-black tracking-wider text-gray-500 uppercase">
                {msg.role === 'user' ? 'Operator Terminal' : 'ATLAS AI Node'}
              </span>
              <p>{msg.text}</p>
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