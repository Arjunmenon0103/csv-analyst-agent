import { Brain, Wrench, Eye, RotateCcw, MessageSquare, CheckCircle, Users, Zap, Database, HelpCircle } from 'lucide-react';

export default function AgentExplainer() {
  return (
    <div className="space-y-8">
      {/* What is an Agent */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-blue-600" />
          What is an AI Agent?
        </h2>
        <p className="text-gray-700 mb-4">
          An <strong>Agent</strong> is an AI that can <em>take actions</em> autonomously. Unlike a simple chatbot that just responds, 
          an agent has a <strong>loop</strong>: it observes, thinks, acts, and repeats until the task is done.
        </p>
        
        {/* The Agent Loop Diagram */}
        <div className="bg-white rounded-xl p-6 border border-blue-200">
          <h3 className="font-semibold text-gray-700 mb-4 text-center">The Agent Loop (This is the core pattern!)</h3>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <div className="flex flex-col items-center p-3 bg-purple-100 rounded-lg">
              <MessageSquare className="w-8 h-8 text-purple-600 mb-1" />
              <span className="text-sm font-medium text-purple-700">Question</span>
            </div>
            <span className="text-2xl text-gray-400">→</span>
            <div className="flex flex-col items-center p-3 bg-yellow-100 rounded-lg">
              <Eye className="w-8 h-8 text-yellow-600 mb-1" />
              <span className="text-sm font-medium text-yellow-700">Observe</span>
            </div>
            <span className="text-2xl text-gray-400">→</span>
            <div className="flex flex-col items-center p-3 bg-orange-100 rounded-lg">
              <Brain className="w-8 h-8 text-orange-600 mb-1" />
              <span className="text-sm font-medium text-orange-700">Think</span>
            </div>
            <span className="text-2xl text-gray-400">→</span>
            <div className="flex flex-col items-center p-3 bg-blue-100 rounded-lg">
              <Wrench className="w-8 h-8 text-blue-600 mb-1" />
              <span className="text-sm font-medium text-blue-700">Act (Tool)</span>
            </div>
            <span className="text-2xl text-gray-400">→</span>
            <div className="flex flex-col items-center p-3 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
              <RotateCcw className="w-8 h-8 text-gray-600 mb-1" />
              <span className="text-sm font-medium text-gray-700">Loop?</span>
            </div>
            <span className="text-2xl text-gray-400">→</span>
            <div className="flex flex-col items-center p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600 mb-1" />
              <span className="text-sm font-medium text-green-700">Answer</span>
            </div>
          </div>
          <p className="text-center text-sm text-gray-500 mt-4">
            The agent keeps looping (Observe → Think → Act) until it has enough information to answer.
          </p>
        </div>
      </section>

      {/* Agent vs Other Concepts */}
      <section className="bg-white rounded-2xl p-6 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Agent vs LLM vs MCP vs LangChain</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <Brain className="w-5 h-5" /> LLM (Large Language Model)
            </h3>
            <p className="text-sm text-gray-700">
              The "brain" — Llama, GPT, Claude. It generates text. <strong>By itself, it can't take actions.</strong> 
              It's like a very smart person locked in a room who can only talk.
            </p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-xl border border-green-200">
            <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5" /> Agent
            </h3>
            <p className="text-sm text-gray-700">
              <strong>LLM + Tools + Loop.</strong> The agent uses the LLM to decide what to do, then executes tools 
              (like pandas, APIs, databases). It's the smart person who can now use a computer!
            </p>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
              <Database className="w-5 h-5" /> MCP (Model Context Protocol)
            </h3>
            <p className="text-sm text-gray-700">
              A <strong>standard way to connect tools</strong> to LLMs. Think of it like USB for AI — 
              a universal plug so any tool can work with any agent. We're NOT using MCP here (we built tools directly).
            </p>
          </div>
          
          <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
            <h3 className="font-semibold text-orange-800 mb-2 flex items-center gap-2">
              <Wrench className="w-5 h-5" /> LangChain / LangGraph
            </h3>
            <p className="text-sm text-gray-700">
              <strong>Frameworks</strong> that make building agents easier. They provide pre-built components. 
              We built our agent from scratch to understand the fundamentals — LangChain does similar things with more features.
            </p>
          </div>
        </div>
      </section>

      {/* Multi-Agent */}
      <section className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Users className="w-6 h-6 text-green-600" />
          Multi-Agent: Agents Talking to Each Other
        </h2>
        <p className="text-gray-700 mb-4">
          In this demo, we have <strong>two agents</strong>:
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <div className="p-4 bg-white rounded-xl border-2 border-blue-300 text-center">
            <Brain className="w-10 h-10 text-blue-600 mx-auto mb-2" />
            <span className="font-semibold text-blue-700">Analyst Agent</span>
            <p className="text-xs text-gray-500 mt-1">Analyzes data, creates charts</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl">→</span>
            <span className="text-xs text-gray-500">passes answer</span>
            <span className="text-2xl">←</span>
          </div>
          <div className="p-4 bg-white rounded-xl border-2 border-purple-300 text-center">
            <Eye className="w-10 h-10 text-purple-600 mx-auto mb-2" />
            <span className="font-semibold text-purple-700">Reviewer Agent</span>
            <p className="text-xs text-gray-500 mt-1">Critiques & improves answer</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-4 text-center">
          The Reviewer Agent checks if the Analyst's answer is correct, complete, and suggests improvements.
          This is how agents collaborate!
        </p>
      </section>

      {/* Looping vs Frozen - Key Concept */}
      <section className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200">
        <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center gap-2">
          <RotateCcw className="w-6 h-6 text-amber-600" />
          Key Concept: Looping vs Frozen
        </h2>
        
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div className="p-4 bg-white rounded-xl border border-green-200">
            <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
              <RotateCcw className="w-5 h-5" /> Looping (What Agents DO)
            </h3>
            <p className="text-sm text-gray-700 mb-2">
              The agent <strong>loops</strong> through Observe → Think → Act until it has an answer. 
              This is the core agent pattern!
            </p>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ Analyst calls tools multiple times</li>
              <li>✓ Reviewer sends back for retry if wrong</li>
              <li>✓ Agent improves answer based on feedback</li>
            </ul>
          </div>
          
          <div className="p-4 bg-white rounded-xl border border-red-200">
            <h3 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5" /> Frozen (What LLMs Are)
            </h3>
            <p className="text-sm text-gray-700 mb-2">
              The LLM's weights are <strong>frozen</strong> — it doesn't learn from your session.
            </p>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✗ No training happens during chat</li>
              <li>✗ Closing the app = memory lost</li>
              <li>✗ Same question tomorrow = starts fresh</li>
            </ul>
          </div>
        </div>
        
        <div className="p-4 bg-amber-100 rounded-xl border border-amber-300">
          <p className="text-sm text-amber-900">
            <strong>Bottom line:</strong> The agent CAN loop and improve within a session (that's what makes it an agent!), 
            but it doesn't permanently learn. The "memory" is just conversation history passed to the LLM each turn.
            This is true for Groq, OpenAI, Ollama — all of them.
          </p>
        </div>
      </section>

      {/* The Feedback Loop - NEW */}
      <section className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200">
        <h2 className="text-xl font-bold text-orange-800 mb-4 flex items-center gap-2">
          <Users className="w-6 h-6 text-orange-600" />
          The Feedback Loop (Multi-Agent Collaboration)
        </h2>
        
        <div className="flex items-center justify-center gap-2 flex-wrap mb-4">
          <div className="flex flex-col items-center p-3 bg-blue-100 rounded-lg">
            <Brain className="w-8 h-8 text-blue-600 mb-1" />
            <span className="text-sm font-medium text-blue-700">Analyst</span>
          </div>
          <span className="text-xl text-gray-400">→</span>
          <div className="flex flex-col items-center p-3 bg-purple-100 rounded-lg">
            <Eye className="w-8 h-8 text-purple-600 mb-1" />
            <span className="text-sm font-medium text-purple-700">Reviewer</span>
          </div>
          <span className="text-xl text-gray-400">→</span>
          <div className="flex flex-col items-center p-3 bg-green-100 rounded-lg border-2 border-green-300">
            <CheckCircle className="w-8 h-8 text-green-600 mb-1" />
            <span className="text-sm font-medium text-green-700">Approved?</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm text-red-600">No ↓</span>
            <RotateCcw className="w-6 h-6 text-orange-500" />
            <span className="text-sm text-orange-600">Retry!</span>
          </div>
        </div>
        
        <p className="text-sm text-gray-700 text-center">
          If the Reviewer rejects the answer, it sends feedback back to the Analyst who tries again.
          This loop continues until the answer is approved (max 2 retries).
        </p>
      </section>
    </div>
  );
}
