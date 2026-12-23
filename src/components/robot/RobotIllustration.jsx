export default function RobotIllustration({ className = '', isScanning = false }) {
  return (
    <div
      className={`robot-illustration-wrap ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        position: 'relative',
      }}
    >
      <svg
        viewBox="0 0 400 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: '100%',
          maxWidth: '380px',
          height: 'auto',
          filter: 'drop-shadow(0 12px 24px rgba(36, 76, 57, 0.15))',
        }}
      >
        <defs>
          <linearGradient id="roverBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#244C39" />
            <stop offset="100%" stopColor="#1a3829" />
          </linearGradient>
          <linearGradient id="solarPanel" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#69A8B7" />
            <stop offset="50%" stopColor="#4d8f9e" />
            <stop offset="100%" stopColor="#69A8B7" />
          </linearGradient>
          <linearGradient id="treadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3d4a41" />
            <stop offset="100%" stopColor="#25342C" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Shadow on ground */}
        <ellipse cx="200" cy="285" rx="140" ry="18" fill="rgba(37, 52, 44, 0.14)" />

        {/* Soil & Grass subtle baseline */}
        <path d="M 50 288 Q 120 285 200 288 T 350 288" stroke="#D0D7C9" strokeWidth="3" strokeDasharray="6 6" />

        {/* Wheels / Treads (Left & Right All-Terrain) */}
        {/* Left Track */}
        <g id="leftTrack">
          <rect x="75" y="215" width="55" height="65" rx="14" fill="url(#treadGrad)" />
          <circle cx="102" cy="235" r="14" fill="#58675E" />
          <circle cx="102" cy="235" r="7" fill="#88968E" />
          <circle cx="102" cy="260" r="14" fill="#58675E" />
          <circle cx="102" cy="260" r="7" fill="#88968E" />
          {/* Track treads pattern */}
          <line x1="75" y1="230" x2="80" y2="230" stroke="#88968E" strokeWidth="3" />
          <line x1="75" y1="245" x2="80" y2="245" stroke="#88968E" strokeWidth="3" />
          <line x1="75" y1="260" x2="80" y2="260" stroke="#88968E" strokeWidth="3" />
        </g>

        {/* Right Track */}
        <g id="rightTrack">
          <rect x="270" y="215" width="55" height="65" rx="14" fill="url(#treadGrad)" />
          <circle cx="298" cy="235" r="14" fill="#58675E" />
          <circle cx="298" cy="235" r="7" fill="#88968E" />
          <circle cx="298" cy="260" r="14" fill="#58675E" />
          <circle cx="298" cy="260" r="7" fill="#88968E" />
          {/* Track treads pattern */}
          <line x1="320" y1="230" x2="325" y2="230" stroke="#88968E" strokeWidth="3" />
          <line x1="320" y1="245" x2="325" y2="245" stroke="#88968E" strokeWidth="3" />
          <line x1="320" y1="260" x2="325" y2="260" stroke="#88968E" strokeWidth="3" />
        </g>

        {/* Heavy Suspension Links */}
        <path d="M 115 225 L 145 190 L 170 190" stroke="#6D9976" strokeWidth="8" strokeLinecap="round" />
        <path d="M 285 225 L 255 190 L 230 190" stroke="#6D9976" strokeWidth="8" strokeLinecap="round" />

        {/* Main Rover Chassis */}
        <rect x="110" y="145" width="180" height="85" rx="16" fill="url(#roverBody)" stroke="#6D9976" strokeWidth="2.5" />

        {/* Front Bumper / Skid Plate */}
        <path d="M 125 225 L 140 245 L 260 245 L 275 225 Z" fill="#1a3829" stroke="#6D9976" strokeWidth="2" />

        {/* Top Equipment Deck / Solar Panel */}
        <rect x="130" y="125" width="140" height="22" rx="4" fill="url(#solarPanel)" />
        {/* Solar grid lines */}
        <line x1="165" y1="125" x2="165" y2="147" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="200" y1="125" x2="200" y2="147" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="235" y1="125" x2="235" y2="147" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.4" />

        {/* Sensor Mast / LiDAR & Multi-spectral Camera */}
        <rect x="192" y="80" width="16" height="46" rx="3" fill="#6D9976" />
        {/* Sensor Dome / Head */}
        <rect x="175" y="60" width="50" height="24" rx="8" fill="#244C39" stroke="#69A8B7" strokeWidth="2" />
        <circle cx="190" cy="72" r="5" fill="#69A8B7" />
        <circle cx="210" cy="72" r="5" fill="#D9A441" />
        {/* Antenna */}
        <line x1="218" y1="60" x2="235" y2="30" stroke="#6D9976" strokeWidth="3" strokeLinecap="round" />
        <circle cx="236" cy="28" r="4" fill="#C96755" />

        {/* Soil Moisture Insertion Probe (Center Bottom) */}
        <g id="soilProbe">
          <rect x="193" y="228" width="14" height="42" rx="3" fill="#88968E" stroke="#25342C" strokeWidth="1.5" />
          <path d="M 193 270 L 200 286 L 207 270 Z" fill="#69A8B7" />
          {/* Probe sensor rings */}
          <line x1="193" y1="240" x2="207" y2="240" stroke="#D9A441" strokeWidth="2" />
          <line x1="193" y1="252" x2="207" y2="252" stroke="#D9A441" strokeWidth="2" />
          <line x1="193" y1="264" x2="207" y2="264" stroke="#D9A441" strokeWidth="2" />
        </g>

        {/* Scanning Sensor Beams (when active or pulse) */}
        <path
          d="M 180 282 L 155 304 M 200 286 L 200 312 M 220 282 L 245 304"
          stroke="#69A8B7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="4 4"
          opacity={isScanning ? '1' : '0.6'}
          filter="url(#glow)"
        />

        {/* SAQYA Logo Droplet on Front Panel */}
        <circle cx="200" cy="180" r="18" fill="#FFFFFF" fillOpacity="0.1" />
        {/* Small stylized droplet & leaf inside */}
        <path
          d="M 200 168 C 200 168 190 180 190 186 C 190 191.5 194.5 196 200 196 C 205.5 196 210 191.5 210 186 C 210 180 200 168 200 168 Z"
          fill="#69A8B7"
        />
        <path
          d="M 200 180 C 196 177 192 178 192 178 C 192 178 194 182 198 184"
          stroke="#6D9976"
          strokeWidth="1.5"
          fill="none"
        />

        {/* Status Indicators / LEDs */}
        <circle cx="130" cy="165" r="4" fill="#6D9976" filter="url(#glow)" />
        <circle cx="142" cy="165" r="4" fill="#D9A441" />
        <circle cx="154" cy="165" r="4" fill="#69A8B7" />

        {/* Front Headlights */}
        <rect x="120" y="195" width="18" height="10" rx="3" fill="#FFE599" filter="url(#glow)" />
        <rect x="262" y="195" width="18" height="10" rx="3" fill="#FFE599" filter="url(#glow)" />
      </svg>
    </div>
  );
}
