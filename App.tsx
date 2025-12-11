import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ChatInterface } from './components/ChatInterface';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { Message, SidebarMeta } from './types';
import { INITIAL_SUGGESTIONS, INITIAL_META } from './constants';
import { sendMessageToGemini } from './services/geminiService';
import { v4 as uuidv4 } from 'uuid'; // Actually we will use a simple random string generator to avoid external deps if possible, but for clean code, let's just make a helper
const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [meta, setMeta] = useState<SidebarMeta>(INITIAL_META);

  // Toggle mobile sidebar
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleSendMessage = useCallback(async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    // 1. Add User Message
    const userMsg: Message = {
      id: generateId(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    // Close sidebar on mobile when searching
    if (window.innerWidth < 1024) setSidebarOpen(false);

    try {
      // 2. Prepare History for Context (last 10 messages)
      const historyStrings = messages.slice(-10).map(m => 
        `${m.sender.toUpperCase()}: ${m.text}`
      );

      // 3. Call API
      const result = await sendMessageToGemini(textToSend, historyStrings);

      // 4. Add Bot Message
      const botMsg: Message = {
        id: generateId(),
        text: result.response,
        sender: 'assistant',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
      
      // 5. Update Sidebar Meta
      setMeta({
        sources: result.sources || [],
        confidence: result.confidence || 0,
        lastTopic: textToSend
      });

      // Auto-open sidebar on desktop if we have good info
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }

    } catch (error) {
      const errorMsg: Message = {
        id: generateId(),
        text: "I'm sorry, I encountered an error. Please try again.",
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages]);

  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear the conversation?")) {
      setMessages([]);
      setMeta(INITIAL_META);
      setSidebarOpen(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f3f2f1]">
      <Header onMenuToggle={toggleSidebar} />
      
      <main className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 flex flex-col min-w-0">
          <ChatInterface 
            messages={messages}
            isLoading={isLoading}
            input={input}
            setInput={setInput}
            onSend={() => handleSendMessage()}
          />
        </div>
        
        {/* Overlay for mobile when sidebar is open */}
        {sidebarOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-20 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)}
          meta={meta}
          onSuggestionClick={(suggestion) => handleSendMessage(suggestion)}
          onClearChat={handleClearChat}
          suggestions={INITIAL_SUGGESTIONS}
        />
      </main>

      <div className="hidden lg:block">
        <Footer />
      </div>
    </div>
  );
};

export default App;