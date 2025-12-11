import { useState, FormEvent } from 'react';
import Head from 'next/head';
import { AutomationResponse } from '@/types/automation';

export default function Home() {
  const [request, setRequest] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AutomationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showExamples, setShowExamples] = useState(true);

  const examples = [
    'Navigate to https://example.com and take a screenshot',
    'Go to https://www.google.com, search for "web automation", and capture the results',
    'Visit https://httpbin.org/forms/post, fill in the name and email fields, and submit the form',
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!request.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setShowExamples(false);

    try {
      const response = await fetch('/api/automate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          request,
          options: {
            captureScreenshots: true,
            maxRetries: 2,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Request failed');
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (example: string) => {
    setRequest(example);
    setShowExamples(false);
  };

  return (
    <>
      <Head>
        <title>Agentic Browser Automation</title>
        <meta name="description" content="Multi-agent browser automation orchestrator" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              🤖 Agentic Browser Automation
            </h1>
            <p className="text-xl text-gray-600">
              Multi-agent orchestrator for safe, intelligent browser automation
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="request" className="block text-sm font-semibold text-gray-700 mb-2">
                  Describe what you want to automate
                </label>
                <textarea
                  id="request"
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  placeholder="Example: Navigate to example.com and take a screenshot..."
                  className="w-full h-32 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !request.trim()}
                className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Running automation...
                  </span>
                ) : (
                  '🚀 Run Automation'
                )}
              </button>
            </form>

            {showExamples && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-3">Try these examples:</p>
                <div className="space-y-2">
                  {examples.map((example, idx) => (
                    <button
                      key={idx}
                      onClick={() => loadExample(example)}
                      className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 rounded-lg transition-all text-sm text-gray-700 hover:text-blue-700"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-red-800 mb-2">❌ Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {result.success ? '✅ Success' : '⚠️ Partial Completion'}
                  </h3>
                  <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    {(result.duration / 1000).toFixed(2)}s
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Actions Planned</p>
                    <p className="text-2xl font-bold text-blue-600">{result.plan.actions.length}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{result.execution.completed}</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Confidence</p>
                    <p className="text-2xl font-bold text-purple-600">{(result.plan.confidence * 100).toFixed(0)}%</p>
                  </div>
                </div>

                {result.validation.warnings.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Warnings</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
                      {result.validation.warnings.map((warning, idx) => (
                        <li key={idx}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.execution.screenshots.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">📸 Screenshots</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {result.execution.screenshots.map((screenshot, idx) => (
                        <div key={idx} className="border-2 border-gray-200 rounded-lg overflow-hidden">
                          <img 
                            src={screenshot} 
                            alt={`Screenshot ${idx + 1}`}
                            className="w-full h-auto"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <details className="bg-white rounded-xl shadow-lg overflow-hidden">
                <summary className="px-6 py-4 cursor-pointer hover:bg-gray-50 transition-colors font-semibold text-gray-700">
                  📋 Execution Logs ({result.execution.logs.length})
                </summary>
                <div className="px-6 pb-6">
                  <div className="space-y-2 mt-4">
                    {result.execution.logs.map((log, idx) => (
                      <div 
                        key={idx}
                        className={`p-3 rounded-lg border-l-4 ${
                          log.status === 'success' 
                            ? 'bg-green-50 border-green-500' 
                            : 'bg-red-50 border-red-500'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-700">
                            {idx + 1}. {log.action}
                          </span>
                          <span className="text-sm text-gray-500">
                            {log.duration}ms
                          </span>
                        </div>
                        {log.error && (
                          <p className="text-sm text-red-700 mt-1">{log.error}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </details>

              <details className="bg-white rounded-xl shadow-lg overflow-hidden">
                <summary className="px-6 py-4 cursor-pointer hover:bg-gray-50 transition-colors font-semibold text-gray-700">
                  🧠 Plan Details
                </summary>
                <div className="px-6 pb-6">
                  <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm mt-4">
                    {JSON.stringify(result.plan, null, 2)}
                  </pre>
                </div>
              </details>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
