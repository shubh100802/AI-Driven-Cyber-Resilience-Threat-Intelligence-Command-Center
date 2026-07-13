import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Loader2 
} from 'lucide-react';

function Copilot() {
  const [messages, setMessages] = useState(() => {
    const saved = sessionStorage.getItem('copilot_messages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [
      {
        role: 'model',
        content: 'Hello! I am **SentinelAI Security Copilot**. I have access to our live CBSE Network topology, CVE databases, and active incidents. Ask me any questions, or click one of the quick suggestions below.'
      }
    ];
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    sessionStorage.setItem('copilot_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text) => {
    if (!text.trim()) return;

    // Append User Message
    const userMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/copilot/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          history: messages.slice(1) // omit greeting message
        })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMessage = { role: 'model', content: data.answer };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const errData = await res.json();
        setMessages(prev => [...prev, {
          role: 'model',
          content: `Error: ${errData.error || 'Failed to retrieve AI analysis.'}`
        }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        content: 'Network connection failed. Verify the server is running on port 5000.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    "Is Lazarus active in our network?",
    "Which asset is currently at highest risk?",
    "Give me remediation script for CVE-2024-38077"
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] sm:h-[calc(100vh-12rem)] bg-cardBg border border-gray-800 rounded-xl overflow-hidden shadow-xl animate-fadeIn">
      
      {/* Title Header */}
      <div className="px-6 py-4 bg-[#0E1524] border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-blue-400" />
          <div>
            <h3 className="text-sm font-bold text-white">AI Security Copilot (Gemini-Powered)</h3>
            <span className="text-[10px] text-gray-500 font-mono">Dynamic contextual system queries</span>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-blue-600/10 px-2 py-0.5 rounded border border-blue-500/20 text-[9px] font-mono text-blue-400 font-bold flex-shrink-0">
          <Sparkles className="w-3 h-3 text-blue-400" />
          <span>Active Context</span>
        </div>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg, index) => (
          <div 
            key={index}
            className={`flex items-start gap-3 max-w-[85%] sm:max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`p-2 rounded-lg flex-shrink-0 ${
              msg.role === 'user' 
                ? 'bg-blue-600/15 border border-blue-500/20 text-blue-400' 
                : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
            }`}>
              {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            {/* Bubble */}
            <div className={`p-3.5 rounded-xl text-xs leading-relaxed break-words whitespace-pre-wrap ${
              msg.role === 'user' 
                ? 'bg-blue-600/10 border border-blue-500/20 text-blue-200 rounded-tr-none' 
                : 'bg-[#0D1524] border border-gray-800 text-gray-300 rounded-tl-none font-sans'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3 max-w-[85%] sm:max-w-[80%]">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex-shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3.5 rounded-xl bg-[#0D1524] border border-gray-800 text-gray-400 rounded-tl-none text-xs flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 flex-shrink-0" />
              <span className="break-words">Analyzing context and compiling solution...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggest Chips */}
      <div className="px-4 py-2 border-t border-gray-800/40 flex overflow-x-auto whitespace-nowrap gap-2 flex-nowrap scrollbar-hide">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            disabled={isLoading}
            className="bg-gray-900 border border-gray-800 text-[10px] text-gray-400 px-3 py-1 rounded-full hover:border-gray-700 hover:text-gray-300 transition-all font-mono flex-shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Send Input */}
      <div className="p-4 bg-[#0E1524] border-t border-gray-800 flex gap-2">
        <input
          type="text"
          placeholder="Ask Security Copilot..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(inputValue)}
          disabled={isLoading}
          className="flex-grow bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 min-w-0"
        />
        <button
          onClick={() => handleSend(inputValue)}
          disabled={isLoading}
          className="bg-blue-600 border border-blue-500 hover:bg-blue-500 text-white p-2.5 rounded-lg transition-all shadow-lg hover:shadow-blue-500/20 flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}

export default Copilot;
