import { useState, useEffect } from "react";

interface ProcessNode {
  id: string;
  pid: number;
  name: string;
  type: 'parent' | 'child';
  children?: ProcessNode[];
}

interface ProcessTreeVisualizerProps {
  code?: string;
}

export default function ProcessTreeVisualizer({ code = '' }: ProcessTreeVisualizerProps) {
  const generateProcessTree = (userCode: string): ProcessNode => {
    const basePid = Math.floor(Math.random() * 1000) + 2000;
    
    if (userCode.includes('fork()')) {
      const hasMultipleForks = (userCode.match(/fork\(\)/g) || []).length > 1;
      const hasWait = userCode.includes('wait(');
      
      if (hasMultipleForks) {
        // Multiple forks create a more complex tree
        return {
          id: 'p1',
          pid: basePid,
          name: hasWait ? 'Parent (waiting)' : 'Parent Process',
          type: 'parent',
          children: [
            {
              id: 'c1',
              pid: basePid + 1,
              name: 'Child 1',
              type: 'child',
              children: [
                {
                  id: 'gc1',
                  pid: basePid + 3,
                  name: 'Grandchild',
                  type: 'child'
                }
              ]
            },
            {
              id: 'c2',
              pid: basePid + 2,
              name: 'Child 2',
              type: 'child'
            }
          ]
        };
      } else {
        // Single fork
        return {
          id: 'p1',
          pid: basePid,
          name: hasWait ? 'Parent (waiting)' : 'Parent Process',
          type: 'parent',
          children: [
            {
              id: 'c1',
              pid: basePid + 1,
              name: hasWait ? 'Child (running)' : 'Child Process',
              type: 'child'
            }
          ]
        };
      }
    }
    
    // No fork() detected, show single process
    return {
      id: 'p1',
      pid: basePid,
      name: 'Single Process',
      type: 'parent'
    };
  };
  
  const [processTree, setProcessTree] = useState<ProcessNode>(() => generateProcessTree(code));
  
  useEffect(() => {
    setProcessTree(generateProcessTree(code));
  }, [code]);

  const [animationState, setAnimationState] = useState<'idle' | 'forking' | 'complete'>('idle');

  useEffect(() => {
    // Simulate fork animation
    const timer = setTimeout(() => {
      setAnimationState('forking');
      setTimeout(() => {
        setAnimationState('complete');
      }, 1000);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const renderProcessNode = (node: ProcessNode, level: number = 0) => {
    return (
      <div key={node.id} className="flex flex-col items-center" data-testid={`process-node-${node.id}`}>
        <div className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all duration-500 ${
          node.type === 'parent' 
            ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700'
            : 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700'
        } ${animationState === 'forking' && node.type === 'child' ? 'scale-105 animate-pulse' : ''}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm ${
            node.type === 'parent'
              ? 'bg-primary text-primary-foreground'
              : 'bg-accent text-accent-foreground'
          }`}>
            {node.type === 'parent' ? 'P' : 'C'}
          </div>
          <div>
            <div className="font-medium text-secondary" data-testid={`process-name-${node.id}`}>
              {node.name}
            </div>
            <div className="text-sm text-muted-foreground" data-testid={`process-pid-${node.id}`}>
              PID: {node.pid}
            </div>
          </div>
        </div>

        {node.children && node.children.length > 0 && (
          <>
            {/* Connection line */}
            <div className="w-px h-4 bg-border my-2"></div>
            
            {/* Children */}
            <div className="flex space-x-4">
              {node.children.map(child => (
                <div key={child.id} className="ml-8">
                  {renderProcessNode(child, level + 1)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="bg-muted/50 rounded-lg p-4" data-testid="process-tree-visualizer">
      <div className="text-center mb-4">
        <h4 className="font-medium text-secondary mb-2">Process Hierarchy</h4>
        <div className={`text-xs px-2 py-1 rounded ${
          animationState === 'forking' 
            ? 'bg-warning/20 text-warning' 
            : animationState === 'complete'
              ? 'bg-accent/20 text-accent'
              : 'bg-muted text-muted-foreground'
        }`}>
          {animationState === 'idle' && 'Ready to fork()'}
          {animationState === 'forking' && 'fork() in progress...'}
          {animationState === 'complete' && 'Process tree created'}
        </div>
      </div>
      
      <div className="flex justify-center">
        {renderProcessNode(processTree)}
      </div>

      {/* Fork explanation */}
      <div className="mt-4 text-xs text-muted-foreground space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-primary rounded-full"></div>
          <span>Parent process (original)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-accent rounded-full"></div>
          <span>Child process (created by fork)</span>
        </div>
      </div>
    </div>
  );
}
