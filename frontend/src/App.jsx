import { useState } from 'react';
import FileUpload from './components/FileUpload';
import ChatInput from './components/ChatInput';
import AgentSteps from './components/AgentSteps';
import ResultDisplay from './components/ResultDisplay';
import AgentExplainer from './components/AgentExplainer';
import SampleDataPreview from './components/SampleDataPreview';
import { Database, Sparkles, BookOpen, Play } from 'lucide-react';

function App() {
  const [fileId, setFileId] = useState(null);
  const [fileName, setFileName] = useState('');
  const [steps, setSteps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('learn'); // 'learn' or 'try'

  const handleUploadSuccess = (id, name) => {
    setFileId(id);
    setFileName(name);
    setSteps([]);
  };

  const handleUseSampleData = async () => {
    // Upload the sample CSV from the backend
    try {
      const response = await fetch('http://localhost:8000/upload-sample', {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        setFileId(data.file_id);
        setFileName('sample_data.csv');
        setSteps([]);
        setActiveTab('try');
      }
    } catch (error) {
      console.error('Failed to load sample data:', error);
      // Fallback: just switch to try tab
      setActiveTab('try');
    }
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
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Database className="w-10 h-10 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">Agent Learning Lab</h1>
            <Sparkles className="w-8 h-8 text-yellow-500" />
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            An interactive blueprint to understand how AI agents work. 
            Watch two agents collaborate: an <strong>Analyst</strong> that answers questions and a <strong>Reviewer</strong> that checks the work.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-xl p-1 shadow-sm border border-gray-200 inline-flex">
            <button
              onClick={() => setActiveTab('learn')}
              className={`px-6 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                activeTab === 'learn'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Learn: What is an Agent?
            </button>
            <button
              onClick={() => setActiveTab('try')}
              className={`px-6 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                activeTab === 'try'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Play className="w-4 h-4" />
              Try: Run the Agent
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'learn' ? (
          <div className="space-y-6">
            <AgentExplainer />
            <SampleDataPreview onUseSample={handleUseSampleData} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* File Upload */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                Upload Your Data
              </h2>
              <FileUpload onUploadSuccess={handleUploadSuccess} />
              {!fileId && (
                <p className="text-sm text-gray-500 mt-3">
                  Or <button onClick={handleUseSampleData} className="text-blue-600 underline">use the sample sales data</button>
                </p>
              )}
            </div>

            {/* Question Input */}
            {fileId && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                  Ask a Question
                </h2>
                <ChatInput onSubmit={handleAskQuestion} disabled={isLoading} />
                <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-blue-800 font-medium mb-1">Try these questions:</p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• "What columns are in this dataset?"</li>
                    <li>• "What is the total sales by region?"</li>
                    <li>• "Show me a bar chart of sales by product"</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Agent Steps - The Educational Part! */}
            {(steps.length > 0 || isLoading) && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="w-7 h-7 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                  Watch the Agent Reasoning Chain
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  Below you can see each step the agents take. Notice how the Analyst loops through Observe → Think → Act until it has an answer, 
                  then the Reviewer checks the work.
                </p>
                <AgentSteps steps={steps} isLoading={isLoading} />
              </div>
            )}

            {/* Results Display */}
            {steps.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Visual Results</h3>
                <ResultDisplay steps={steps} />
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500 space-y-2">
          <p className="font-medium">The Agent Pattern: Observe → Think → Act → Repeat</p>
          <p>This is the same pattern used by ChatGPT plugins, AutoGPT, and LangChain agents.</p>
        </div>
      </div>
    </div>
  );
}

export default App;
