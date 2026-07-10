import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  User, 
  Bot, 
  TrendingUp, 
  LineChart, 
  HelpCircle, 
  Zap, 
  CheckCircle,
  Coins,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { User as UserType } from '../../types';

interface AiAssistantProps {
  user: UserType;
  onUpdatePoints: (p: number) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiAssistant({ user, onUpdatePoints }: AiAssistantProps) {
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi there neighbor! I am Kartik, your AI neighborhood guide. I can help you evaluate what items are popular, predict optimal rental rates, draft descriptions, or explain how NeighbourKart helps you split carpool costs. Ask me anything!' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Forecast State
  const [forecastItem, setForecastItem] = useState('');
  const [isForecasting, setIsForecasting] = useState(false);
  const [forecastResult, setForecastResult] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle chat messaging
  interface AIChatResponse {
    text: string;
  }

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isChatLoading) return;

    if (!textToSend) setInputMessage('');

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          context: {
            userName: user.name,
            userSociety: user.society,
            points: user.rewardPoints
          }
        })
      });
      const data = (await res.json()) as AIChatResponse;
      const assistantMessage: ChatMessage = { role: 'assistant', content: data.text || 'Sorry neighbor, my gears got stuck! Please check your network or try again shortly.' };
      setMessages([...newMessages, assistantMessage]);
    } catch (err) {
      console.error(err);
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry neighbor, my gears got stuck! Please check your network or try again shortly.'
      };
      setMessages([...newMessages, assistantMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Quick Prompt buttons
  const quickPrompts = [
    "What items are most rented in Sector 56?",
    "How does security deposit work for high value stuff?",
    "Suggest renting price for DSLR Camera",
    "List of items I can donate to earn maximum points"
  ];

  // Hyperlocal Demand Forecast API Call
  const handleForecast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forecastItem.trim()) return;
    setIsForecasting(true);
    setForecastResult(null);

    try {
      const res = await fetch('/api/ai/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemTitle: forecastItem })
      });
      const data = await res.json();
      setForecastResult(data);
    } catch (err) {
      console.error(err);
      alert('Forecasting failed. Standard parameters have been compiled instead.');
    } finally {
      setIsForecasting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50">
      {/* LEFT COLUMN: Kartik AI Neighbor Chat */}
      <div className="flex-1 flex flex-col border-r border-slate-200 bg-white">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                <Bot className="h-5.5 w-5.5" />
              </div>
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-white animate-ping"></span>
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
                <span>AI Kartik</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded uppercase">Neighbor Guide</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">Online • Active in Suncity Heights</p>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Powered By</span>
            <span className="text-xs font-bold text-primary flex items-center justify-end gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Gemini 3.5 Flash</span>
            </span>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-slate-200 text-slate-700' : 'bg-primary text-white'
              }`}>
                {msg.role === 'user' ? <User className="h-4.5 w-4.5" /> : <Bot className="h-4.5 w-4.5" />}
              </div>
              
              <div className={`p-4 rounded-2xl text-xs leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/50'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="p-4 bg-slate-100 rounded-2xl rounded-tl-none text-xs text-slate-400 animate-pulse border border-slate-200/50">
                Kartik is typing a reply...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts list */}
        <div className="px-6 py-2 border-t border-slate-100 bg-slate-50/25 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Ask:</span>
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p)}
              className="px-3 py-1 bg-white border border-slate-200 hover:border-primary hover:text-primary text-slate-600 rounded-lg text-[10px] font-medium transition-all cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-slate-100 flex items-center gap-2">
          <input
            type="text"
            placeholder="Type your question to Kartik..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-700 focus:outline-none focus:border-primary focus:bg-white transition-all"
          />
          <button
            onClick={() => handleSendMessage()}
            className="p-3 bg-primary hover:bg-blue-600 text-white rounded-xl cursor-pointer transition-colors"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: AI Hyperlocal Demand Forecaster */}
      <div className="w-full md:w-80 p-6 overflow-y-auto bg-slate-50 flex flex-col gap-6">
        <div>
          <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
            <LineChart className="h-5 w-5 text-primary" />
            <span>AI Demand Forecaster</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">
            Check the hyperlocal popularity score of any item before listing it to ensure maximum earnings or donations.
          </p>
        </div>

        {/* Forecast Input Form */}
        <form onSubmit={handleForecast} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Item Name</label>
            <input
              type="text"
              placeholder="e.g. Lawn Mower, Xbox, Tent"
              value={forecastItem}
              onChange={(e) => setForecastItem(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isForecasting || !forecastItem.trim()}
            className="w-full py-2 bg-primary hover:bg-blue-600 disabled:bg-slate-300 text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-500/10 cursor-pointer transition-all flex items-center justify-center gap-1.5"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span>{isForecasting ? 'Calculating Forecast...' : 'Forecast Demand'}</span>
          </button>
        </form>

        {/* Forecast Result Dashboard */}
        {forecastResult ? (
          <div className="bg-white rounded-20px p-5 border border-slate-200 shadow-sm space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-150">
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hyperlocal Demand Score</span>
              
              {/* Dial design */}
              <div className="relative flex items-center justify-center my-2">
                <div className="h-20 w-20 rounded-full border-4 border-slate-100 flex items-center justify-center">
                  <span className="text-2xl font-bold text-slate-800">{forecastResult.demandScore}</span>
                  <span className="text-[10px] text-slate-400 font-bold">/100</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                forecastResult.demandScore >= 80 ? 'bg-emerald-50 text-emerald-700' :
                forecastResult.demandScore >= 50 ? 'bg-amber-50 text-amber-700' :
                'bg-slate-100 text-slate-600'
              }`}>
                {forecastResult.demandScore >= 80 ? 'Very Popular' :
                 forecastResult.demandScore >= 50 ? 'Steady Demand' : 'Low Interest'}
              </span>
            </div>

            {/* Structured Stats */}
            <div className="space-y-3 pt-3 border-t border-slate-100 text-xs text-slate-700">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-400">Interest Trend:</span>
                <span className="font-bold flex items-center gap-1 text-slate-800">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{forecastResult.interestTrend}</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-400">Peak Season:</span>
                <span className="font-bold text-slate-800">{forecastResult.seasonalPeak}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-400">Match Timeline:</span>
                <span className="font-bold text-slate-800">~{forecastResult.estimatedMatchTimeHours} hours</span>
              </div>
            </div>

            {/* Recommendation banner */}
            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100/50 text-[11px] text-slate-600 leading-relaxed">
              <h4 className="font-bold text-primary flex items-center gap-1.5 mb-1 text-xs">
                <CheckCircle className="h-3.5 w-3.5 text-primary" />
                <span>Kartik\'s Advice</span>
              </h4>
              {forecastResult.recommendation}
            </div>

            {/* Mock notice */}
            {forecastResult.isMock && (
              <p className="text-[8px] text-slate-400 text-center italic">
                * Based on local simulated trend algorithms. Configure Gemini API key for live deep research analysis.
              </p>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center py-8 text-center text-slate-400">
            <Bot className="h-10 w-10 text-slate-300 mb-2" />
            <span className="text-xs font-semibold">Ready for Forecast</span>
            <p className="text-[10px] text-slate-500 max-w-[180px] mt-1">
              Input any physical item or tool name to verify its demand scope.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
