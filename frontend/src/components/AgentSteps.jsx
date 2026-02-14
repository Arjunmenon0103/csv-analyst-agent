import { Search, Brain, Wrench, CheckCircle, MessageSquare, AlertCircle } from 'lucide-react';

const stepConfig = {
  user_question: {
    icon: MessageSquare,
    label: 'Your Question',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    iconColor: 'text-purple-600',
  },
  thinking: {
    icon: Brain,
    label: 'Agent Thinking',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    iconColor: 'text-yellow-600',
  },
  tool_call: {
    icon: Wrench,
    label: 'Tool Call',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
  },
  tool_result: {
    icon: Search,
    label: 'Tool Result',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    iconColor: 'text-gray-600',
  },
  final_answer: {
    icon: CheckCircle,
    label: 'Final Answer',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    iconColor: 'text-green-600',
  },
  error: {
    icon: AlertCircle,
    label: 'Error',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    iconColor: 'text-red-600',
  },
};

function StepCard({ step, index }) {
  const config = stepConfig[step.type] || stepConfig.thinking;
  const Icon = config.icon;

  const renderContent = () => {
    switch (step.type) {
      case 'user_question':
        return <p className="text-gray-800">{step.content}</p>;
      
      case 'thinking':
        return <p className="text-gray-700">{step.content}</p>;
      
      case 'tool_call':
        return (
          <div>
            <p className="font-mono text-sm bg-white px-3 py-2 rounded border">
              <span className="text-blue-600">{step.tool}</span>
              <span className="text-gray-500">(</span>
              <span className="text-green-600">
                {JSON.stringify(step.arguments, null, 2)}
              </span>
              <span className="text-gray-500">)</span>
            </p>
          </div>
        );
      
      case 'tool_result':
        return (
          <div className="max-h-60 overflow-auto">
            <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
              {JSON.stringify(step.result, null, 2)}
            </pre>
          </div>
        );
      
      case 'final_answer':
        return <p className="text-gray-800 whitespace-pre-wrap">{step.content}</p>;
      
      default:
        return <p className="text-gray-600">{JSON.stringify(step)}</p>;
    }
  };

  return (
    <div className={`${config.bgColor} ${config.borderColor} border rounded-xl p-4`}>
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-6 h-6 rounded-full bg-white flex items-center justify-center text-xs font-bold ${config.iconColor}`}>
          {index + 1}
        </div>
        <Icon className={`w-5 h-5 ${config.iconColor}`} />
        <span className={`font-medium ${config.iconColor}`}>{config.label}</span>
      </div>
      {renderContent()}
    </div>
  );
}

export default function AgentSteps({ steps, isLoading }) {
  if (steps.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
        <Brain className="w-5 h-5" />
        Agent Reasoning Chain
      </h3>
      <div className="space-y-3">
        {steps.map((step, index) => (
          <StepCard key={index} step={step} index={index} />
        ))}
        {isLoading && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
            <span className="text-gray-600">Agent is thinking...</span>
          </div>
        )}
      </div>
    </div>
  );
}
