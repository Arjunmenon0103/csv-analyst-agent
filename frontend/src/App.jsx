import { useState } from 'react';
import FileUpload from './components/FileUpload';
import ChatInput from './components/ChatInput';
import AgentSteps from './components/AgentSteps';
import ResultDisplay from './components/ResultDisplay';
import { Database, Sparkles } from 'lucide-react';

function App() {
  const [fileId, setFileId] = useState(null);
  const [fileName, setFileName] = useState('');
  const [steps, setSteps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleUploadSuccess = (id, name) => {
    setFileId(id);
    setFileName(name);
    setSteps([]);
  };

  const handleAskQuestion = async (question) => {
    if (!fileId) return;

    setIsLoading(true);
    setSteps([]);

    try {
      const response = await fetch('http://localhost:8000/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_id: fileId, question }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'complete') {
                setIsLoading(false);
              } else {
                setSteps((prev) => [...prev, data]);
              }
            } catch (e) {
              console.error('Parse error:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setSteps((prev) => [...prev, { type: 'error', content: error.message }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Database className="w-10 h-10 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">CSV Analyst Agent</h1>
            <Sparkles className="w-8 h-8 text-yellow-500" />
          </div>
          <p className="text-gray-600">
            Upload a CSV file and ask questions in natural language. Watch the AI agent reason step-by-step!
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* File Upload */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">1. Upload Your Data</h2>
            <FileUpload onUploadSuccess={handleUploadSuccess} />
          </div>

          {/* Question Input */}
          {fileId && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">2. Ask a Question</h2>
              <ChatInput onSubmit={handleAskQuestion} disabled={isLoading} />
              <div className="mt-3 text-sm text-gray-500">
                <p>Try asking:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>"What columns are in this dataset?"</li>
                  <li>"What is the average value of [column]?"</li>
                  <li>"Show me a bar chart of [column] by [category]"</li>
                </ul>
              </div>
            </div>
          )}

          {/* Agent Steps - The Educational Part! */}
          {(steps.length > 0 || isLoading) && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <AgentSteps steps={steps} isLoading={isLoading} />
            </div>
          )}

          {/* Results Display */}
          {steps.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Results</h3>
              <ResultDisplay steps={steps} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p>Built to understand how AI agents work: Observe → Think → Act → Repeat</p>
        </div>
      </div>
    </div>
  );
}

export default App;
