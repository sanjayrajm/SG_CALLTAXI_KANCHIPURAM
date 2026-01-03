import React from 'react';
import { motion } from 'framer-motion';
import { SmartAssistant } from './SmartAssistant';

/**
 * SG NEURAL CONCIERGE: Elite AI Interface
 * Provides a high-end, tactical entry point for neural intelligence.
 */
export const NeuralConcierge: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-[8000]">
      {/* Dynamic Grid Glows */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-400/5 blur-[120px] rounded-full -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full translate-x-1/2 translate-y-1/2" />
      
      {/* Floating Comms Node */}
      <div className="absolute bottom-0 right-0 p-10 pointer-events-auto">
        <SmartAssistant />
      </div>
    </div>
  );
};
