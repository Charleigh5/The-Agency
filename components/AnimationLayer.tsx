import React, { useEffect, useState } from 'react';
import { useSimulation } from '../state/SimulationContext';

interface Packet {
  id: string;
  animationName: string;
}

const ANIMATION_DURATION = 1500; // ms

const AnimationLayer: React.FC = () => {
  const { state } = useSimulation();
  const { currentAgentId, completedAgentIds, agents, simulationSuccess } = state;
  const [packets, setPackets] = useState<Packet[]>([]);
  const [keyframes, setKeyframes] = useState<string>('');
  const [showCelebration, setShowCelebration] = useState(false);

  const addPacket = (fromEl: HTMLElement | null, toEl: HTMLElement | null, id: string) => {
    if (!fromEl || !toEl) return;

    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    const fromX = fromRect.left + fromRect.width / 2;
    const fromY = fromRect.top + fromRect.height / 2;
    const toX = toRect.left + toRect.width / 2;
    const toY = toRect.top + toRect.height / 2;

    const animationName = `packet-anim-${id.replace(/[^a-zA-Z0-9]/g, '')}`;
    const keyframe = `
      @keyframes ${animationName} {
        from {
          transform: translate(${fromX}px, ${fromY}px) scale(0.5);
          opacity: 1;
        }
        to {
          transform: translate(${toX}px, ${toY}px) scale(1);
          opacity: 0;
        }
      }
    `;

    setKeyframes(prev => prev + keyframe);
    setPackets(prev => [...prev, { id, animationName }]);
    
    setTimeout(() => {
        setPackets(prev => prev.filter(p => p.id !== id));
    }, ANIMATION_DURATION);
  };
  
  useEffect(() => {
    // Initial prompt to first agent animation
    if (currentAgentId === agents[0]?.id && completedAgentIds.length === 0) {
      const promptEl = document.getElementById('prompt-display'); // Placeholder ID
      const firstAgentEl = document.getElementById(`agent-${agents[0].id}`);
      // As there's no prompt-display, we'll simulate from top-center
      const pseudoPromptEl = {
          getBoundingClientRect: () => {
              const { innerWidth } = window;
              return { top: 20, left: innerWidth / 2, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => {} };
          }
      } as HTMLElement;

      addPacket(pseudoPromptEl, firstAgentEl, `prompt-to-${agents[0].id}`);
    }
  }, [currentAgentId, agents, completedAgentIds]);

  useEffect(() => {
    if (completedAgentIds.length === 0) return;

    const lastCompletedId = completedAgentIds[completedAgentIds.length - 1];
    const lastCompletedAgent = agents.find(a => a.id === lastCompletedId);

    // This logic needs to be adapted for the orchestrator model
    // For now, let's trigger an animation when an agent becomes 'processing'
  }, [completedAgentIds, agents]);
  
  // A new effect to trigger animations based on currentAgentId changing
  useEffect(() => {
    if(!currentAgentId) return;

    const lastCompletedId = completedAgentIds[completedAgentIds.length - 1];
    
    const fromEl = lastCompletedId 
        ? document.getElementById(`agent-${lastCompletedId}`)
        : null; // Or some other origin point
    
    const toEl = document.getElementById(`agent-${currentAgentId}`);

    if (fromEl && toEl) {
        addPacket(fromEl, toEl, `${lastCompletedId}-to-${currentAgentId}-${Date.now()}`);
    }

  }, [currentAgentId, completedAgentIds]);

  useEffect(() => {
    if (simulationSuccess) {
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [simulationSuccess]);


  const renderPacket = (packet: Packet) => {
    return (
      <div
        key={packet.id}
        className="fixed z-50 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50"
        style={{
          left: `0px`,
          top: `0px`,
          width: '12px',
          height: '12px',
          transform: 'translate(-50%, -50%)',
          animation: `${packet.animationName} ${ANIMATION_DURATION}ms ease-out forwards`,
        }}
      />
    );
  };
  
  const Celebration: React.FC = () => (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
            <div
                key={i}
                className="absolute bg-yellow-300 rounded-full"
                style={{
                    left: `${Math.random() * 100}%`,
                    top: '-10px',
                    width: `${Math.random() * 8 + 4}px`,
                    height: `${Math.random() * 8 + 4}px`,
                    animation: `fall ${Math.random() * 3 + 2}s linear ${Math.random() * 2}s infinite`,
                    opacity: Math.random() * 0.5 + 0.5,
                }}
            />
        ))}
         <style>{`
            @keyframes fall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `}</style>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
             <h1 className="text-6xl font-extrabold text-white animate-celebrate-text">Simulation Complete!</h1>
        </div>
         <style>{`
            @keyframes celebrate-text {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.1); opacity: 0.8; }
            }
            .animate-celebrate-text {
                animation: celebrate-text 4s ease-in-out forwards;
            }
        `}</style>
    </div>
);


  return (
    <>
      <style>{keyframes}</style>
      {packets.map(renderPacket)}
      {showCelebration && <Celebration />}
    </>
  );
};

export default AnimationLayer;