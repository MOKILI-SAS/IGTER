import React from 'react';

interface IgterLogoProps {
  size?: number;
  className?: string;
  variant?: 'color' | 'white';
}

const IgterLogo: React.FC<IgterLogoProps> = ({ size = 60, className = '', variant = 'color' }) => {
  const primaryBlue = variant === 'white' ? '#ffffff' : '#002250';
  const accentGold = variant === 'white' ? '#f5e025' : '#f5e025';
  const mapGreen = variant === 'white' ? '#cccccc' : '#009A3D';

  return (
    <svg
      width={size}
      height={size * 1.1}
      viewBox="0 0 200 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Shield Shape */}
      <path
        d="M100 8 L185 40 L185 120 Q185 180 100 210 Q15 180 15 120 L15 40 Z"
        fill={primaryBlue}
        stroke={accentGold}
        strokeWidth="4"
      />
      
      {/* Inner Shield */}
      <path
        d="M100 22 L172 50 L172 118 Q172 168 100 194 Q28 168 28 118 L28 50 Z"
        fill="white"
        opacity="0.95"
      />

      {/* Top Text: INSPECTION GÉNÉRALE */}
      <path
        id="topArc"
        d="M 40 85 A 62 62 0 0 1 160 85"
        fill="none"
      />
      <text fontSize="10" fontFamily="Montserrat, Arial, sans-serif" fontWeight="700" fill={primaryBlue}>
        <textPath href="#topArc" startOffset="5%">INSPECTION GÉNÉRALE DE LA TERRITORIALE</textPath>
      </text>

      {/* IGTER Text */}
      <text
        x="100"
        y="120"
        textAnchor="middle"
        fontSize="38"
        fontFamily="Montserrat, Arial, sans-serif"
        fontWeight="900"
        fill={primaryBlue}
        letterSpacing="2"
      >
        IGTER
      </text>

      {/* Eye with DRC Map */}
      <ellipse cx="100" cy="150" rx="28" ry="16" fill={accentGold} />
      <ellipse cx="100" cy="150" rx="20" ry="12" fill="#4a7fd4" />
      <circle cx="100" cy="150" r="10" fill={primaryBlue} />
      {/* DRC silhouette simplified */}
      <ellipse cx="100" cy="150" rx="7" ry="6" fill={mapGreen} opacity="0.9" />
      <circle cx="100" cy="150" r="3" fill="white" opacity="0.6" />
      {/* Eyelashes */}
      <line x1="72" y1="150" x2="76" y2="145" stroke={primaryBlue} strokeWidth="1.5" />
      <line x1="128" y1="150" x2="124" y2="145" stroke={primaryBlue} strokeWidth="1.5" />

      {/* R.D.C Text */}
      <text
        x="100"
        y="172"
        textAnchor="middle"
        fontSize="13"
        fontFamily="Montserrat, Arial, sans-serif"
        fontWeight="700"
        fill={accentGold}
        letterSpacing="2"
      >
        R.D.C
      </text>

      {/* Bottom motto arc */}
      <path
        id="bottomArc"
        d="M 38 180 A 65 65 0 0 0 162 180"
        fill="none"
      />
      <text fontSize="6.5" fontFamily="Arial, sans-serif" fontWeight="600" fill={primaryBlue}>
        <textPath href="#bottomArc" startOffset="3%">RESPECT DE LOI • BONNE GOUVERNANCE • REDEVABILITÉ</textPath>
      </text>
    </svg>
  );
};

export default IgterLogo;
