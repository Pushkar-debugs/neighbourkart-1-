import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  color?: 'blue' | 'purple' | 'green' | 'orange';
  className?: string;
}

const colorMap: Record<string, string> = {
  blue: 'rgba(59,130,246,0.18)',
  purple: 'rgba(139,92,246,0.14)',
  green: 'rgba(16,185,129,0.12)',
  orange: 'rgba(245,158,11,0.12)'
};

export default function GradientBlob({ color = 'blue', className = '' }: Props) {
  const style: React.CSSProperties = {
    background: `radial-gradient(circle at 30% 30%, ${colorMap[color]} 0%, rgba(255,255,255,0) 40%)`,
    filter: 'blur(80px)',
    width: '520px',
    height: '520px',
    borderRadius: '50%'
  };

  return (
    <motion.div
      className={`nk-gradient-blob ${className}`}
      style={style}
      animate={{ x: [0, 30, 0], y: [0, -20, 0], rotate: [0, 2, -2, 0] }}
      transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
    />
  );
}
