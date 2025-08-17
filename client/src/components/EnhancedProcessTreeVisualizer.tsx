import { useState, useEffect } from "react";

interface ProcessNode {
  id: string;
  pid: number;
  ppid?: number;
  name: string;
  type: 'parent' | 'child' | 'zombie';
  status: 'running' | 'waiting' | 'terminated' | 'sleeping';
  children?: ProcessNode[];
  executionOutput?: string;
  memoryUsage?: number;
}

interface ProcessTreeVisualizerProps {
  code?: string;
  executionOutput?: string;
  isRunning?: boolean;
}

export default function EnhancedProcessTreeVisualizer({ 
  code = '', 
  executionOutput = '',
  isRunning = false 
}: ProcessTreeVisualizerProps) {
  const [processTree, setProcessTree] = useState<ProcessNode | null>(null);
  const [animationPhase, setAnimationPhase] = useState<'idle' | 'forking' | 'executing' | 'waiting' | 'complete'>('idle');

  const analyzeCode = (userCode: string) => {
    return {
      hasFork: userCode.includes('fork()'),
      hasWait: userCode.includes('wait(') || userCode.includes('waitpid('),
      hasExec: userCode.includes('exec') && (userCode.includes('execl') || userCode.includes('execv')),
      hasGetpid: userCode.includes('getpid()'),
      hasGetppid: userCode.includes('getppid()'),
      hasPrint: userCode.includes('printf('),
      forkCount: (userCode.match(/fork\(\)/g) || []).length,
      hasIfElse: userCode.includes('if') && userCode.includes('else'),
      hasLoop: userCode.includes('for(') || userCode.includes('while(')
    };
  };

  const extractPidFromOutput = (output: string): number => {
    const pidMatch = output.match(/PID[:\s]*=?\s*(\d+)/);
    return pidMatch ? parseInt(pidMatch[1]) : Math.floor(Math.random() * 9000) + 1000;
  };

  const extractProcessesFromOutput = (output: string): { parent?: number, child?: number } => {
    const lines = output.split('\n');
    let parentPid = undefined;
    let childPid = undefined;

    for (const line of lines) {
      if (line.includes('Parent') && line.includes('PID')) {
        const match = line.match(/PID[:\s]*=?\s*(\d+)/);
        if (match) parentPid = parseInt(match[1]);
      }
      if (line.includes('Child') && line.includes('PID')) {
        const match = line.match(/PID[:\s]*=?\s*(\d+)/);
        if (match) childPid = parseInt(match[1]);
      }
    }

    return { parent: parentPid, child: childPid };
  };

  const extractParentOutput = (output: string): string => {
    const lines = output.split('\n');
    return lines.filter(line => 
      line.toLowerCase().includes('parent') || 
      (line.includes('PID:') && !line.includes('Child'))
    ).join('\n') || 'Parent execution';
  };

  const extractChildOutput = (output: string): string => {
    const lines = output.split('\n');
    return lines.filter(line => 
      line.toLowerCase().includes('child') ||
      (line.includes('PID:') && line.includes('Child'))
    ).join('\n') || 'Child execution';
  };

  const generateProcessTree = (userCode: string, output: string): ProcessNode => {
    const analysis = analyzeCode(userCode);
    const pids = extractProcessesFromOutput(output);
    const basePid = pids.parent || extractPidFromOutput(output) || 1001;
    
    if (!analysis.hasFork) {
      return {
        id: 'main',
        pid: basePid,
        name: 'main()',
        type: 'parent',
        status: 'running',
        executionOutput: output,
        memoryUsage: 1024
      };
    }

    const tree: ProcessNode = {
      id: 'parent',
      pid: basePid,
      name: analysis.hasWait ? 'Parent (waiting)' : 'Parent Process',
      type: 'parent',
      status: analysis.hasWait ? 'waiting' : 'running',
      executionOutput: extractParentOutput(output),
      memoryUsage: 2048,
      children: []
    };

    if (analysis.hasFork) {
      const childPid = pids.child || basePid + 1;
      const child: ProcessNode = {
        id: 'child-1',
        pid: childPid,
        ppid: basePid,
        name: analysis.hasExec ? 'Child (exec)' : 'Child Process',
        type: 'child',
        status: analysis.hasExec ? 'terminated' : 'running',
        executionOutput: extractChildOutput(output),
        memoryUsage: analysis.hasExec ? 0 : 1536
      };

      tree.children!.push(child);
    }

    return tree;
  };

  useEffect(() => {
    const newTree = generateProcessTree(code, executionOutput);
    setProcessTree(newTree);
  }, [code, executionOutput]);

  useEffect(() => {
    if (isRunning && processTree?.children) {
      const phases = ['forking', 'executing', 'waiting', 'complete'];
      let step = 0;
      
      const animate = () => {
        if (step < phases.length) {
          setAnimationPhase(phases[step] as any);
          step++;
          setTimeout(animate, 1000);
        }
      };
      
      animate();
    } else {
      setAnimationPhase('idle');
    }
  }, [isRunning, processTree]);

  const ProcessCard = ({ process, isChild = false }: { process: ProcessNode; isChild?: boolean }) => {
    const bgColor = process.type === 'parent' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-green-100 dark:bg-green-900/30';
    const borderColor = process.type === 'parent' ? 'border-blue-300 dark:border-blue-700' : 'border-green-300 dark:border-green-700';
    
    return (
      <div className={`${bgColor} ${borderColor} border-2 rounded-lg p-3 transition-all duration-500 ${
        animationPhase !== 'idle' ? 'scale-105 shadow-lg' : ''
      }`}>
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-medium text-sm">{process.name}</h4>
          <span className={`px-2 py-1 rounded text-xs ${
            process.status === 'running' ? 'bg-green-200 text-green-800' :
            process.status === 'waiting' ? 'bg-yellow-200 text-yellow-800' :
            'bg-red-200 text-red-800'
          }`}>
            {process.status}
          </span>
        </div>
        
        <div className="text-xs space-y-1">
          <div>PID: <span className="font-mono">{process.pid}</span></div>
          {process.ppid && <div>PPID: <span className="font-mono">{process.ppid}</span></div>}
          <div>Memory: <span className="font-mono">{process.memoryUsage}KB</span></div>
        </div>
        
        {process.executionOutput && (
          <div className="mt-2 p-2 bg-gray-800 text-green-400 text-xs font-mono rounded max-h-16 overflow-y-auto">
            {process.executionOutput}
          </div>
        )}
      </div>
    );
  };

  const analysis = analyzeCode(code);

  return (
    <div className="space-y-4">
      {/* Process Tree Visualization */}
      {processTree && (
        <div className="space-y-4">
          <ProcessCard process={processTree} />
          
          {processTree.children && processTree.children.length > 0 && (
            <div className="ml-8 space-y-3">
              {/* Connection Line */}
              <div className="flex">
                <div className="w-6 h-6 border-l-2 border-b-2 border-gray-400 rounded-bl-lg"></div>
                <div className="flex-1"></div>
              </div>
              
              {processTree.children.map((child, index) => (
                <ProcessCard key={child.id} process={child} isChild={true} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Code Analysis Panel */}
      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="font-medium mb-3">Code Analysis</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span>Has fork():</span>
            <span className={analysis.hasFork ? 'text-green-600' : 'text-gray-400'}>
              {analysis.hasFork ? '✓' : '✗'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Has wait():</span>
            <span className={analysis.hasWait ? 'text-green-600' : 'text-gray-400'}>
              {analysis.hasWait ? '✓' : '✗'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Has exec():</span>
            <span className={analysis.hasExec ? 'text-green-600' : 'text-gray-400'}>
              {analysis.hasExec ? '✓' : '✗'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>PID functions:</span>
            <span className={analysis.hasGetpid ? 'text-green-600' : 'text-gray-400'}>
              {analysis.hasGetpid ? '✓' : '✗'}
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center space-x-6 text-xs">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-blue-200 border border-blue-300 rounded"></div>
          <span>Parent Process</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-green-200 border border-green-300 rounded"></div>
          <span>Child Process</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
          <span>Active</span>
        </div>
      </div>
    </div>
  );
}