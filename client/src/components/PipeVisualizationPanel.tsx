import { useState, useEffect } from "react";

interface PipeData {
  data: string;
  direction: 'write' | 'read';
  timestamp: number;
}

interface ProcessInfo {
  id: string;
  name: string;
  role: 'parent' | 'child';
  pid: number;
  activity: 'writing' | 'reading' | 'waiting' | 'idle';
}

interface PipeVisualizationProps {
  code?: string;
  executionOutput?: string;
  isRunning?: boolean;
}

export default function PipeVisualizationPanel({ 
  code = '', 
  executionOutput = '',
  isRunning = false 
}: PipeVisualizationProps) {
  const [pipeData, setPipeData] = useState<PipeData[]>([]);
  const [processes, setProcesses] = useState<ProcessInfo[]>([]);
  const [animationPhase, setAnimationPhase] = useState<'idle' | 'creating-pipe' | 'forking' | 'communicating' | 'complete'>('idle');
  const [currentDataFlow, setCurrentDataFlow] = useState<string>('');
  const [pipeBuffer, setPipeBuffer] = useState<string[]>([]);

  const analyzeCode = (userCode: string) => {
    return {
      hasPipe: userCode.includes('pipe(') || userCode.includes('pipe2('),
      hasFork: userCode.includes('fork()'),
      hasWrite: userCode.includes('write(') || userCode.includes('send('),
      hasRead: userCode.includes('read(') || userCode.includes('recv('),
      hasClose: userCode.includes('close('),
      hasDup: userCode.includes('dup2(') || userCode.includes('dup('),
      pipeVariables: extractPipeVariables(userCode),
      messageCount: (userCode.match(/write\(/g) || []).length,
      hasLoop: userCode.includes('for(') || userCode.includes('while('),
      dataType: extractDataType(userCode)
    };
  };

  const extractPipeVariables = (code: string): string[] => {
    const pipeMatches = code.match(/(?:int|pipe_t)\s+(\w*pipe\w*(?:\[\d*\])?)/g) || [];
    return pipeMatches.map(match => match.split(/\s+/)[1]);
  };

  const extractDataType = (code: string): 'text' | 'binary' | 'numbers' => {
    if (code.includes('"') && code.includes('write(')) return 'text';
    if (code.includes('int') && code.includes('write(')) return 'numbers';
    return 'binary';
  };

  const parseExecutionOutput = (output: string): PipeData[] => {
    const lines = output.split('\n');
    const data: PipeData[] = [];
    
    lines.forEach((line, index) => {
      if (line.includes('Parent writes:') || line.includes('Writing:')) {
        data.push({
          data: line.split(':')[1]?.trim() || `Message ${index}`,
          direction: 'write',
          timestamp: Date.now() + index * 100
        });
      } else if (line.includes('Child reads:') || line.includes('Reading:')) {
        data.push({
          data: line.split(':')[1]?.trim() || `Message ${index}`,
          direction: 'read',
          timestamp: Date.now() + index * 100
        });
      }
    });
    
    return data;
  };

  useEffect(() => {
    const analysis = analyzeCode(code);
    
    setProcesses([
      {
        id: 'parent',
        name: 'Parent Process',
        role: 'parent',
        pid: 1001,
        activity: analysis.hasWrite ? 'writing' : 'idle'
      },
      {
        id: 'child',
        name: 'Child Process',
        role: 'child',
        pid: 1002,
        activity: analysis.hasRead ? 'reading' : 'idle'
      }
    ]);

    const outputData = parseExecutionOutput(executionOutput);
    setPipeData(outputData);
  }, [code, executionOutput]);

  useEffect(() => {
    if (isRunning && analyzeCode(code).hasPipe) {
      let phase = 0;
      const phases = ['creating-pipe', 'forking', 'communicating', 'complete'];
      
      const animate = () => {
        if (phase < phases.length) {
          setAnimationPhase(phases[phase] as any);
          
          if (phases[phase] === 'communicating') {
            simulateDataFlow();
          }
          
          phase++;
          setTimeout(animate, 2000);
        }
      };
      
      setTimeout(animate, 500);
    } else {
      setAnimationPhase('idle');
    }
  }, [isRunning, code]);

  const simulateDataFlow = () => {
    if (pipeData.length === 0) return;
    
    let dataIndex = 0;
    const interval = setInterval(() => {
      if (dataIndex < pipeData.length) {
        const data = pipeData[dataIndex];
        setCurrentDataFlow(data.data);
        
        if (data.direction === 'write') {
          setPipeBuffer(prev => [...prev, data.data]);
          setProcesses(prev => prev.map(p => 
            p.role === 'parent' ? { ...p, activity: 'writing' } : p
          ));
        } else {
          setPipeBuffer(prev => prev.slice(1));
          setProcesses(prev => prev.map(p => 
            p.role === 'child' ? { ...p, activity: 'reading' } : p
          ));
        }
        
        dataIndex++;
      } else {
        clearInterval(interval);
        setCurrentDataFlow('');
        setProcesses(prev => prev.map(p => ({ ...p, activity: 'idle' })));
      }
    }, 1500);
  };

  const getActivityColor = (activity: ProcessInfo['activity']) => {
    switch (activity) {
      case 'writing': return 'bg-blue-500 text-white animate-pulse';
      case 'reading': return 'bg-green-500 text-white animate-pulse';
      case 'waiting': return 'bg-yellow-500 text-white';
      case 'idle': return 'bg-gray-300 text-gray-700';
      default: return 'bg-gray-300 text-gray-700';
    }
  };

  const getActivityIcon = (activity: ProcessInfo['activity']) => {
    switch (activity) {
      case 'writing': return '✏️';
      case 'reading': return '👁️';
      case 'waiting': return '⏳';
      case 'idle': return '😴';
      default: return '❓';
    }
  };

  const analysis = analyzeCode(code);

  return (
    <div className="bg-muted/50 rounded-lg p-4" data-testid="pipe-visualization">
      {/* Header */}
      <div className="text-center mb-6">
        <h4 className="font-semibold text-lg mb-2">Inter-Process Communication</h4>
        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
          animationPhase === 'idle' ? 'bg-gray-100 text-gray-600' :
          animationPhase === 'creating-pipe' ? 'bg-blue-100 text-blue-600' :
          animationPhase === 'forking' ? 'bg-yellow-100 text-yellow-600' :
          animationPhase === 'communicating' ? 'bg-green-100 text-green-600' :
          'bg-purple-100 text-purple-600'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            animationPhase === 'idle' ? 'bg-gray-400' :
            animationPhase === 'creating-pipe' ? 'bg-blue-400 animate-pulse' :
            animationPhase === 'forking' ? 'bg-yellow-400 animate-pulse' :
            animationPhase === 'communicating' ? 'bg-green-400 animate-pulse' :
            'bg-purple-400'
          }`}></div>
          <span>
            {animationPhase === 'idle' && 'Ready for IPC'}
            {animationPhase === 'creating-pipe' && 'Creating pipe...'}
            {animationPhase === 'forking' && 'Forking processes...'}
            {animationPhase === 'communicating' && 'Data flowing...'}
            {animationPhase === 'complete' && 'Communication complete'}
          </span>
        </div>
      </div>

      {/* Process Communication Flow */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          {/* Parent Process */}
          <div className={`p-4 rounded-lg border-2 transition-all duration-500 min-w-[140px] ${
            processes[0]?.activity === 'writing' ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50'
          }`}>
            <div className="text-center">
              <div className="text-2xl mb-2">{getActivityIcon(processes[0]?.activity || 'idle')}</div>
              <div className="font-medium">Parent</div>
              <div className="text-sm text-gray-600">PID: {processes[0]?.pid}</div>
              <div className={`mt-2 px-2 py-1 rounded text-xs ${getActivityColor(processes[0]?.activity || 'idle')}`}>
                {processes[0]?.activity || 'idle'}
              </div>
            </div>
          </div>

          {/* Pipe Visualization */}
          <div className="flex-1 mx-8">
            <div className="relative">
              {/* Pipe Structure */}
              <div className="flex items-center">
                {/* Write End */}
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                
                {/* Pipe Body */}
                <div className="flex-1 h-12 bg-gradient-to-r from-blue-200 via-gray-200 to-green-200 dark:from-blue-800 dark:via-gray-700 dark:to-green-800 rounded-lg relative overflow-hidden border-2 border-gray-300">
                  {/* Data in pipe buffer */}
                  <div className="absolute inset-1 flex items-center space-x-1 overflow-hidden">
                    {pipeBuffer.map((data, index) => (
                      <div 
                        key={index}
                        className="px-2 py-1 bg-white dark:bg-gray-800 border rounded text-xs font-mono whitespace-nowrap animate-pulse"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        {data.substring(0, 8)}...
                      </div>
                    ))}
                  </div>
                  
                  {/* Current data flow animation */}
                  {currentDataFlow && animationPhase === 'communicating' && (
                    <div className="absolute top-1/2 left-4 transform -translate-y-1/2 px-2 py-1 bg-yellow-300 rounded text-xs font-mono animate-bounce">
                      {currentDataFlow.substring(0, 10)}...
                    </div>
                  )}
                  
                  {/* Flow direction indicator */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="flex items-center space-x-1 text-gray-600">
                      <i className="fas fa-arrow-right text-sm"></i>
                      <span className="text-xs">PIPE</span>
                      <i className="fas fa-arrow-right text-sm"></i>
                    </div>
                  </div>
                </div>
                
                {/* Read End */}
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              </div>
              
              {/* File Descriptors */}
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>fd[1] (write)</span>
                <span>fd[0] (read)</span>
              </div>
            </div>
          </div>

          {/* Child Process */}
          <div className={`p-4 rounded-lg border-2 transition-all duration-500 min-w-[140px] ${
            processes[1]?.activity === 'reading' ? 'border-green-400 bg-green-50' : 'border-gray-300 bg-gray-50'
          }`}>
            <div className="text-center">
              <div className="text-2xl mb-2">{getActivityIcon(processes[1]?.activity || 'idle')}</div>
              <div className="font-medium">Child</div>
              <div className="text-sm text-gray-600">PID: {processes[1]?.pid}</div>
              <div className={`mt-2 px-2 py-1 rounded text-xs ${getActivityColor(processes[1]?.activity || 'idle')}`}>
                {processes[1]?.activity || 'idle'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Transfer Log */}
      <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h5 className="font-medium mb-3 flex items-center">
          <i className="fas fa-exchange-alt text-gray-500 mr-2"></i>
          Communication Log
        </h5>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {pipeData.length > 0 ? (
            pipeData.map((data, index) => (
              <div key={index} className="flex items-center space-x-3 text-sm">
                <div className={`w-2 h-2 rounded-full ${
                  data.direction === 'write' ? 'bg-blue-500' : 'bg-green-500'
                }`}></div>
                <div className="font-mono bg-white dark:bg-gray-700 px-2 py-1 rounded border">
                  {data.data}
                </div>
                <div className="text-xs text-gray-500">
                  {data.direction === 'write' ? 'Parent → Pipe' : 'Pipe → Child'}
                </div>
              </div>
            ))
          ) : (
            <div className="text-gray-500 text-sm italic">No communication data available</div>
          )}
        </div>
      </div>

      {/* Code Analysis */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
        <h5 className="font-medium mb-3 flex items-center">
          <i className="fas fa-code text-blue-500 mr-2"></i>
          Pipe Implementation Analysis
        </h5>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>pipe() call:</span>
                <span className={analysis.hasPipe ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasPipe ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>fork() call:</span>
                <span className={analysis.hasFork ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasFork ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>write() call:</span>
                <span className={analysis.hasWrite ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasWrite ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>read() call:</span>
                <span className={analysis.hasRead ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasRead ? '✓' : '✗'}
                </span>
              </div>
            </div>
          </div>
          <div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>close() call:</span>
                <span className={analysis.hasClose ? 'text-green-600' : 'text-gray-400'}>
                  {analysis.hasClose ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Data type:</span>
                <span className="font-mono text-blue-600">{analysis.dataType}</span>
              </div>
              <div className="flex justify-between">
                <span>Messages:</span>
                <span className="font-mono">{analysis.messageCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Pipe vars:</span>
                <span className="font-mono">{analysis.pipeVariables.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Best Practices */}
      {analysis.hasPipe && (
        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <h6 className="font-medium text-sm mb-2 flex items-center">
            <i className="fas fa-lightbulb text-yellow-500 mr-2"></i>
            Best Practices
          </h6>
          <div className="text-xs space-y-1">
            <div className={analysis.hasClose ? 'text-green-600' : 'text-orange-600'}>
              {analysis.hasClose ? '✓' : '⚠'} Always close unused pipe ends
            </div>
            <div className={analysis.hasFork ? 'text-green-600' : 'text-orange-600'}>
              {analysis.hasFork ? '✓' : '⚠'} Use fork() to create separate processes
            </div>
            <div className={analysis.hasWrite && analysis.hasRead ? 'text-green-600' : 'text-orange-600'}>
              {analysis.hasWrite && analysis.hasRead ? '✓' : '⚠'} Implement both write and read operations
            </div>
          </div>
        </div>
      )}
    </div>
  );
}