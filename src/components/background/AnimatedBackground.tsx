import React from 'react';
import GradientBlob from './GradientBlob';
import NoiseOverlay from './NoiseOverlay';
import GridBackground from './GridBackground';
import FloatingIcons from './FloatingIcons';
import HeroGlow from './HeroGlow';
import './backgrounds.css';

export default function AnimatedBackground() {
  return (
    <div className="nk-animated-bg pointer-events-none" aria-hidden>
      <div className="nk-bg-layer nk-layer-deep" />
      <GridBackground />
      <GradientBlob color="blue" className="nk-blob nk-blob-1" />
      <GradientBlob color="purple" className="nk-blob nk-blob-2" />
      <GradientBlob color="green" className="nk-blob nk-blob-3" />
      <HeroGlow />
      <FloatingIcons />
      <NoiseOverlay />
    </div>
  );
}
