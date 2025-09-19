
import React from 'react';

interface LogoProps {
  className?: string;
}

export const OrbitLogo: React.FC<LogoProps> = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="3" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 25 L71.65 37.5 L71.65 62.5 L50 75 L28.35 62.5 L28.35 37.5 Z" fill="currentColor" stroke="none" />
    <circle cx="50" cy="50" r="35" strokeDasharray="4 4" strokeWidth="2" />
    <circle cx="15" cy="50" r="5" stroke="none" fill="currentColor" />
    <circle cx="67.5" cy="19.02" r="5" stroke="none" fill="currentColor" />
    <circle cx="67.5" cy="80.98" r="5" stroke="none" fill="currentColor" />
  </svg>
);

export const ShardsLogo: React.FC<LogoProps> = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,10 55,10 25,90 20,90" />
    <polygon points="50,10 45,10 80,90 75,90" />
    <polygon points="32,60 68,60 65,52 35,52" />
  </svg>
);

export const WeaveLogo: React.FC<LogoProps> = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M20,50 C20,20 80,20 80,50 C80,80 20,80 20,50 Z" />
    <path d="M50,20 C80,20 80,80 50,80 C20,80 20,20 50,20 Z" transform="rotate(60 50 50)" />
    <path d="M50,20 C80,20 80,80 50,80 C20,80 20,20 50,20 Z" transform="rotate(-60 50 50)" />
  </svg>
);

export const HexCoreLogo: React.FC<LogoProps> = ({ className }) => (
    <svg viewBox="-10 -10 120 120" className={className} stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
        <g stroke="currentColor" fill="none" strokeWidth="2">
            <path d="M50 1.9 L93.3 26 V74 L50 98.1 L6.7 74 V26 Z" />
            <path d="M50,26 L28.3,38.5 V63.5 L50,76 L71.7,63.5 V38.5 Z" />
            <path d="M28.3,38.5 L6.7,26" />
            <path d="M28.3,63.5 L6.7,74" />
            <path d="M50,76 L50,98.1" />
            <path d="M71.7,63.5 L93.3,74" />
            <path d="M71.7,38.5 L93.3,26" />
            <path d="M50,26 L50,1.9" />
        </g>
        <path d="M50,26 L28.3,38.5 V63.5 L50,76 L71.7,63.5 V38.5 Z" stroke="none" fill="currentColor" opacity="0.3" />
        <path d="M28.3,38.5 l21.7,-12.5 21.7,12.5 -21.7,12.5 z" fill="currentColor" stroke="none" />
    </svg>
);
