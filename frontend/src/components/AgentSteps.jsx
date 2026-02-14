import { Search, Brain, Wrench, CheckCircle, MessageSquare, AlertCircle, Eye, Users, RotateCcw } from 'lucide-react';

const stepConfig = {
  user_question: {
    icon: MessageSquare,
    label: 'Your Question',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    iconColor: 'text-purple-600',
    agent: null,
  },
  thinking: {
    icon: Brain,
    label: 'Analyst Agent Thinking',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    iconColor: 'text-yellow-600',
    agent: 'Analyst',
  },
  tool_call: {
    icon: Wrench,
    label: 'Tool Call (Action)',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
    agent: 'Analyst',
  },
  tool_result: {
    icon: Search,
    label: 'Tool Result (Observation)',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    iconColor: 'text-gray-600',
    agent: 'Analyst',
  },
  final_answer: {
    icon: CheckCircle,
    label: 'Analyst Answer',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    iconColor: 'text-green-600',
    agent: 'Analyst',
  },
  reviewer_start: {
    icon: Users,
    label: 'Handoff to Reviewer',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    iconColor: 'text-indigo-600',
    agent: 'System',
  },
  review: {
    icon: Eye,
    label: 'Reviewer Agent Feedback',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-300',
    iconColor: 'text-purple-700',
    agent: 'Reviewer',
  },
  review_approved: {
    icon: CheckCircle,
    label: 'Review Complete',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-300',
    iconColor: 'text-green-700',
    agent: 'System',
  },
  retry_start: {
    icon: RotateCcw,
    label: 'Feedback Loop',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-300',
    iconColor: 'text-orange-700',
    agent: 'System',
  },
  retry: {
    icon: RotateCcw,
    label: 'Analyst Retry',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-300',
    iconColor: 'text-amber-700',
    agent: 'Analyst',
  },
  error: {
    icon: AlertCircle,
    label: 'Error',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    iconColor: 'text-red-600',
    agent: null,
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
      
      case 'reviewer_start':
        return (
          <div className="flex items-center gap-2">
            <div className="animate-pulse w-2 h-2 bg-indigo-500 rounded-full"></div>
            <p className="text-indigo-700 italic">{step.content}</p>
          </div>
        );
      
      case 'review':
        return (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full font-medium">
                {step.reviewer || 'Reviewer Agent'}
              </span>
              {step.approved !== undefined && (
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  step.approved ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                }`}>
                  {step.approved ? '✓ Approved' : '✗ Needs Improvement'}
                </span>
              )}
              {step.confidence && (
                <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                  Confidence: {step.confidence}/10
                </span>
              )}
            </div>
            <p className="text-gray-800 whitespace-pre-wrap">{step.content}</p>
          </div>
        );
      
      case 'review_approved':
        return (
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-700 font-medium">{step.content}</p>
          </div>
        );
      
      case 'retry_start':
        return (
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-orange-600 animate-spin" />
            <p className="text-orange-700">{step.content}</p>
          </div>
        );
      
      case 'retry':
        return (
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-amber-600" />
            <p className="text-amber-700">{step.content}</p>
          </div>
        );
      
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
        {config.agent && (
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
            config.agent === 'Analyst' ? 'bg-blue-100 text-blue-700' :
            config.agent === 'Reviewer' ? 'bg-purple-100 text-purple-700' :
            'bg-gray-100 text-gray-600'
          }`}>
            {config.agent} Agent
          </span>
        )}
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
