import { ChatContainer } from './components/ChatContainer';
import { Sidebar } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import { ErrorAlert } from './components/ErrorAlert';
import { useChat } from './hooks/useChat';
import { useState, useEffect } from 'react';

function App() {
  const {
    conversations,
    currentConversation,
    isLoading,
    error,
    sendUserMessage,
    stopGeneration,
    createConversation,
    switchConversation,
    deleteConversation,
  } = useChat();

  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (error) {
      setShowError(true);
    }
  }, [error]);

  const handleDismissError = () => {
    setShowError(false);
  };

  return (
    <div className="h-screen flex bg-white dark:bg-chat-bg-dark">
      {/* Error Alert */}
      {showError && error && (
        <ErrorAlert message={error} onDismiss={handleDismissError} />
      )}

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

            <ThemeToggle />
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
