import { ChatContainer } from './components/ChatContainer';
import { useChat } from './hooks/useChat';
import { useTheme } from './hooks/useTheme';
import { Moon, Sun, Plus } from 'lucide-react';

function App() {
  const {
    currentConversation,
    isLoading,
    sendUserMessage,
    stopGeneration,
    createConversation,
  } = useChat();

  const { theme, toggleTheme } = useTheme();

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-chat-bg-dark">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-chat-bg-dark">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              AI Chat
            </h1>
            <button
              onClick={createConversation}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm"
            >
              <Plus size={16} />
              New Chat
            </button>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon size={20} className="text-gray-700 dark:text-gray-300" />
            ) : (
              <Sun size={20} className="text-gray-700 dark:text-gray-300" />
            )}
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-hidden">
        <ChatContainer
          messages={currentConversation?.messages || []}
          isLoading={isLoading}
          onSendMessage={sendUserMessage}
          onStopGeneration={stopGeneration}
        />
      </main>
    </div>
  );
}

export default App;
