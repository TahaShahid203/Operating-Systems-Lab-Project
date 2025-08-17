import { useState, useEffect } from "react";

interface MemorySegment {
  name: string;
  start: string;
  size: string;
  type: 'code' | 'data' | 'heap' | 'stack' | 'shared';
  usage: number; // percentage
  content?: string[];
}

interface MemoryLayoutVisualizerProps {
  code?: string;
  executionOutput?: string;
  isRunning?: boolean;
}

export default function MemoryLayoutVisualizer({ 
  code = '', 
  executionOutput = '',
  isRunning = false 
}: MemoryLayoutVisualizerProps) {
  const [beforeExec, setBeforeExec] = useState<MemorySegment[]>([]);
  const [afterExec, setAfterExec] = useState<MemorySegment[]>([]);
  const [showingAfter, setShowingAfter] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'idle' | 'exec-call' | 'replacing' | 'complete'>('idle');

  const analyzeCode = (userCode: string) => {
    return {
      hasExec: userCode.includes('exec') && (userCode.includes('execl') || userCode.includes('execv')),
      hasFork: userCode.includes('fork()'),
      hasVars: userCode.includes('int ') || userCode.includes('char '),
      hasMalloc: userCode.includes('malloc('),
      hasArrays: userCode.includes('[') && userCode.includes(']'),
      programName: extractProgramName(userCode),
      variables: extractVariables(userCode)
    };
  };

  const extractProgramName = (code: string): string => {
    const execMatch = code.match(/exec[lv]\s*\(\s*["']([^"']+)["']/);
    return execMatch ? execMatch[1] : 'new_program';
  };

  const extractVariables = (code: string): string[] => {
    const varMatches = code.match(/(?:int|char|float|double)\s+(\w+)/g) || [];
    return varMatches.map(match => match.split(/\s+/)[1]);
  };

  const extractMemoryDataFromOutput = (output: string) => {
    // Parse actual memory information from program output
    const memoryInfo = {
      processIds: (output.match(/PID[:\s]*=?\s*(\d+)/g) || []).map(m => m.match(/\d+/)?.[0]).filter(Boolean),
      hasExecution: output.toLowerCase().includes('exec') || output.includes('Child'),
      memoryAddresses: output.match(/0x[0-9a-fA-F]+/g) || [],
      programOutput: output.split('\n').filter(line => line.trim() && !line.includes('student@oslab'))
    };
    
    return memoryInfo;
  };

  const generateMemoryLayout = (userCode: string, output: string, isAfterExec: boolean = false): MemorySegment[] => {
    const analysis = analyzeCode(userCode);
    const memData = extractMemoryDataFromOutput(output);
    
    if (!analysis.hasExec && !isAfterExec) {
      // Original process memory layout
      return [
        {
          name: 'Stack',
          start: '0x7FFF0000',
          size: '8KB',
          type: 'stack',
          usage: memData.processIds.length > 1 ? 65 : 35,
          content: ['main() frame', `PID: ${memData.processIds[0] || 'unknown'}`, ...analysis.variables.slice(0, 2)]
        },
        {
          name: 'Heap',
          start: '0x60000000',
          size: analysis.hasMalloc ? '2KB' : '1KB',
          type: 'heap',
          usage: analysis.hasMalloc ? 60 : 20,
          content: analysis.hasMalloc ? ['malloc() blocks', 'dynamic data'] : ['(unused)']
        },
        {
          name: 'Data Segment',
          start: '0x40020000',
          size: '4KB',
          type: 'data',
          usage: 45,
          content: ['global variables', 'initialized data', 'string literals']
        },
        {
          name: 'Code Segment',
          start: '0x40010000',
          size: '16KB',
          type: 'code',
          usage: 70,
          content: ['main() function', analysis.hasFork ? 'fork() call' : 'program code', analysis.hasExec ? 'exec() call' : 'user functions', 'system libraries']
        }
      ];
    } else if (analysis.hasExec && isAfterExec) {
      // After exec() - new program memory layout
      return [
        {
          name: 'Stack',
          start: '0x7FFF0000',
          size: '8KB',
          type: 'stack',
          usage: 25,
          content: [`${analysis.programName}() frame`, `Child PID: ${memData.processIds[1] || 'new'}`, 'replaced memory']
        },
        {
          name: 'Heap',
          start: '0x60000000',
          size: '1KB',
          type: 'heap',
          usage: 10,
          content: ['(fresh heap)', 'new allocations']
        },
        {
          name: 'Data Segment',
          start: '0x40020000',
          size: '3KB',
          type: 'data',
          usage: 30,
          content: [`${analysis.programName} data`, 'new globals', 'constants']
        },
        {
          name: 'Code Segment',
          start: '0x40010000',
          size: '12KB',
          type: 'code',
          usage: 55,
          content: [`${analysis.programName} code`, 'new functions', 'different libraries']
        }
      ];
    }

    return [];
  };

  useEffect(() => {
    const before = generateMemoryLayout(code, executionOutput, false);
    const after = generateMemoryLayout(code, executionOutput, true);
    setBeforeExec(before);
    setAfterExec(after);
  }, [code, executionOutput]);

  useEffect(() => {
    if (isRunning && analyzeCode(code).hasExec) {
      let phase = 0;
      const phases = ['exec-call', 'replacing', 'complete'];
      
      const animate = () => {
        if (phase < phases.length) {
          setAnimationPhase(phases[phase] as any);
          
          if (phases[phase] === 'replacing') {
            setShowingAfter(true);
          }
          
          phase++;
          setTimeout(animate, 2000);
        }
      };
      
      setTimeout(animate, 1000);
    } else {
      setAnimationPhase('idle');
      setShowingAfter(false);
    }
  }, [isRunning, code]);

  const getSegmentColor = (type: MemorySegment['type']) => {
    switch (type) {
      case 'code': return 'bg-blue-500';
      case 'data': return 'bg-green-500';
      case 'heap': return 'bg-yellow-500';
      case 'stack': return 'bg-purple-500';
      case 'shared': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getSegmentBorder = (type: MemorySegment['type']) => {
    switch (type) {
      case 'code': return 'border-blue-600';
      case 'data': return 'border-green-600';
      case 'heap': return 'border-yellow-600';
      case 'stack': return 'border-purple-600';
      case 'shared': return 'border-orange-600';
      default: return 'border-gray-600';
    }
  };

  const currentLayout = showingAfter ? afterExec : beforeExec;
  const analysis = analyzeCode(code);

  return (
    <div className="bg-muted/50 rounded-lg p-4" data-testid="memory-layout-visualizer">
      {/* Header */}
      <div className="text-center mb-6">
        <h4 className="font-semibold text-lg mb-2">Process Memory Layout</h4>
        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
          animationPhase === 'idle' ? 'bg-gray-100 text-gray-600' :
          animationPhase === 'exec-call' ? 'bg-yellow-100 text-yellow-600' :
          animationPhase === 'replacing' ? 'bg-red-100 text-red-600' :
          'bg-green-100 text-green-600'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            animationPhase === 'idle' ? 'bg-gray-400' :
            animationPhase === 'exec-call' ? 'bg-yellow-400 animate-pulse' :
            animationPhase === 'replacing' ? 'bg-red-400 animate-pulse' :
            'bg-green-400'
          }`}></div>
          <span>
            {animationPhase === 'idle' && (showingAfter ? 'New Program Memory' : 'Original Process Memory')}
            {animationPhase === 'exec-call' && 'exec() system call made...'}
            {animationPhase === 'replacing' && 'Memory being replaced...'}
            {animationPhase === 'complete' && 'Process replaced successfully'}
          </span>
        </div>
      </div>

      {/* Process Info */}
      <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <div className="flex justify-between items-center">
          <div>
            <div className="font-medium">Process ID: 1234</div>
            <div className="text-sm text-gray-600">
              {showingAfter ? `Program: ${analysis.programName}` : 'Original Process'}
            </div>
          </div>
          <div className="text-right">
            <div className="font-medium">Virtual Address Space</div>
            <div className="text-sm text-gray-600">4GB (32-bit)</div>
          </div>
        </div>
      </div>

      {/* Memory Segments */}
      <div className="space-y-3 mb-6">
        {currentLayout.map((segment, index) => (
          <div 
            key={segment.name}
            className={`relative border-2 rounded-lg p-4 transition-all duration-1000 ${
              getSegmentBorder(segment.type)
            } ${animationPhase === 'replacing' ? 'animate-pulse' : ''}`}
            style={{
              animationDelay: showingAfter ? `${index * 200}ms` : '0ms'
            }}
          >
            {/* Segment Header */}
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded ${getSegmentColor(segment.type)}`}></div>
                <div>
                  <div className="font-medium">{segment.name}</div>
                  <div className="text-xs text-gray-500">{segment.start} - {segment.size}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{segment.usage}% used</div>
                <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${getSegmentColor(segment.type)}`}
                    style={{ width: `${segment.usage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Segment Content */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              {segment.content?.map((item, idx) => (
                <div 
                  key={idx}
                  className={`p-2 rounded border ${
                    item.includes('(') ? 'bg-gray-100 text-gray-500 border-gray-300' : 
                    'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>

            {/* Animation overlay for exec replacement */}
            {animationPhase === 'replacing' && (
              <div className="absolute inset-0 bg-red-400 opacity-20 rounded-lg animate-pulse"></div>
            )}
          </div>
        ))}
      </div>

      {/* Control Panel */}
      {analysis.hasExec && (
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <div className="font-medium mb-1">exec() Impact</div>
              <div className="text-sm text-gray-600">
                Process memory will be completely replaced
              </div>
            </div>
            <button
              onClick={() => setShowingAfter(!showingAfter)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              disabled={animationPhase !== 'idle' && animationPhase !== 'complete'}
            >
              {showingAfter ? 'Show Before exec()' : 'Show After exec()'}
            </button>
          </div>
        </div>
      )}

      {/* Memory Statistics */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h5 className="font-medium mb-3 flex items-center">
          <i className="fas fa-chart-bar text-gray-500 mr-2"></i>
          Memory Analysis
        </h5>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium mb-2">Current Layout:</div>
            <div className="space-y-1">
              {currentLayout.map(segment => (
                <div key={segment.name} className="flex justify-between">
                  <span>{segment.name}:</span>
                  <span className="font-mono">{segment.size}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="font-medium mb-2">Code Features:</div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Fork:</span>
                <span className={analysis.hasFork ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasFork ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Exec:</span>
                <span className={analysis.hasExec ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasExec ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Dynamic Alloc:</span>
                <span className={analysis.hasMalloc ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasMalloc ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Variables:</span>
                <span className="font-mono">{analysis.variables.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex justify-center space-x-4 text-xs">
        {[
          { type: 'code' as const, name: 'Code' },
          { type: 'data' as const, name: 'Data' },
          { type: 'heap' as const, name: 'Heap' },
          { type: 'stack' as const, name: 'Stack' }
        ].map(({ type, name }) => (
          <div key={type} className="flex items-center space-x-1">
            <div className={`w-3 h-3 rounded ${getSegmentColor(type)}`}></div>
            <span>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}