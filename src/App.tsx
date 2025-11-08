import { ChatContainer } from './components/ChatContainer';
import { Sidebar } from './components/Sidebar';
import { useChat } from './hooks/useChat';
import { useTheme } from './hooks/useTheme';
import { Moon, Sun } from 'lucide-react';

function App() {
  const {
    conversations,
    currentConversation,
    isLoading,
    sendUserMessage,
    stopGeneration,
    createConversation,
    switchConversation,
    deleteConversation,
  } = useChat();

  const { theme, toggleTheme } = useTheme();

  return (
    <div className="h-screen flex bg-white dark:bg-chat-bg-dark">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversation?.id || null}
        onSelectConversation={switchConversation}
        onDeleteConversation={deleteConversation}
        onNewConversation={createConversation}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-chat-bg-dark">
          <div className="px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white lg:ml-0 ml-12">
              {currentConversation?.title || 'AI Chat'}
            </h1>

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

        {/* Chat Area */}
        <main className="flex-1 overflow-hidden">
          <ChatContainer
            messages={currentConversation?.messages || []}
            isLoading={isLoading}
            onSendMessage={sendUserMessage}
            onStopGeneration={stopGeneration}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
