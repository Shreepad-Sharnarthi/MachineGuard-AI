import React, { useState } from 'react'

interface ComponentCallout {
  id: string
  num: string
  title: string
  description: string
  cx: number
  cy: number
  targetX: number
  targetY: number
}

const CALLOUTS: ComponentCallout[] = [
  {
    id: 'bearings-front',
    num: '01',
    title: 'Ceramic Hybrid Angular Bearings',
    description: 'High-speed preloaded ceramic bearings monitorable for vibrational harmonics and acoustic wear.',
    cx: 140,
    cy: 80,
    targetX: 200,
    targetY: 155,
  },
  {
    id: 'rotor-stator',
    num: '02',
    title: 'AC Synchronous Drive Rotor',
    description: 'Core magnetic flux motor assembly with rotational velocity tracking up to 24,000 RPM.',
    cx: 330,
    cy: 50,
    targetX: 330,
    targetY: 140,
  },
  {
    id: 'torque-band',
    num: '03',
    title: 'Dynamic Torque Sensing Band',
    description: 'Direct drive torque transduction section for mechanical load resistance detection (Nm).',
    cx: 480,
    cy: 70,
    targetX: 430,
    targetY: 155,
  },
  {
    id: 'cooling-jacket',
    num: '04',
    title: 'Helical Cooling Jacket',
    description: 'Thermal dissipation channels monitoring delta temperature between ambient air and process core.',
    cx: 260,
    cy: 285,
    targetX: 280,
    targetY: 200,
  },
  {
    id: 'tool-holder',
    num: '05',
    title: 'HSK-A63 Tooling Interface',
    description: 'High-precision clamping collet with cumulative tool wear contact time logging (minutes).',
    cx: 80,
    cy: 270,
    targetX: 110,
    targetY: 175,
  },
]

export const EquipmentSchematic: React.FC = () => {
  const [activeCallout, setActiveCallout] = useState<ComponentCallout | null>(null)

  return (
    <div className="relative w-full bg-slate-50/70 border border-slate-200/90 rounded-xl overflow-hidden p-6 select-none flex flex-col justify-between">
      {/* CAD Schematic Header / Engineering Stamp */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
            CAD REF: MG-SP-400A
          </span>
          <span className="text-xs font-mono text-slate-500">
            SECTION A-A &bull; MOTORIZED CNC SPINDLE ASSEMBLY
          </span>
        </div>
        <div className="text-[10px] font-mono text-slate-400 tracking-wider">
          SCHEMATIC MODEL // NON-OPERATIONAL REFERENCE
        </div>
      </div>

      {/* SVG Technical Drawing Canvas */}
      <div className="relative my-4 flex items-center justify-center">
        {/* Subtle Cartesian Blueprint Grid */}
        <svg
          className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="cadGrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="1 3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGrid)" />
        </svg>

        {/* CAD Vector Illustration */}
        <svg
          viewBox="0 0 600 320"
          className="w-full max-w-2xl h-auto drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Machine Centerline (Dash-Dot Standard) */}
          <line
            x1="30"
            y1="160"
            x2="570"
            y2="160"
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="14 3 2 3"
          />

          {/* Dimension Guidelines & Datum Crosshairs */}
          <circle cx="110" cy="160" r="2" fill="#64748B" />
          <circle cx="330" cy="160" r="2" fill="#64748B" />
          <circle cx="500" cy="160" r="2" fill="#64748B" />

          {/* Main Outer Stator Housing Enclosure */}
          <rect
            x="170"
            y="95"
            width="340"
            height="130"
            rx="4"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2"
          />
          {/* Housing Exterior Flange Mounts */}
          <rect x="230" y="85" width="220" height="10" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
          <rect x="230" y="225" width="220" height="10" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
          <circle cx="250" cy="90" r="2.5" fill="#475569" />
          <circle cx="430" cy="90" r="2.5" fill="#475569" />
          <circle cx="250" cy="230" r="2.5" fill="#475569" />
          <circle cx="430" cy="230" r="2.5" fill="#475569" />

          {/* Stator Windings & Lamination Slots (Top & Bottom) */}
          <rect x="240" y="105" width="180" height="24" fill="#F8FAFC" stroke="#475569" strokeWidth="1" />
          <rect x="240" y="191" width="180" height="24" fill="#F8FAFC" stroke="#475569" strokeWidth="1" />
          {/* Stator Copper Coil Cross-Hatch Bars */}
          {[250, 265, 280, 295, 310, 325, 340, 355, 370, 385, 400].map((x, i) => (
            <React.Fragment key={i}>
              <rect x={x} y="108" width="8" height="18" fill="#E2E8F0" stroke="#64748B" strokeWidth="0.8" />
              <rect x={x} y="194" width="8" height="18" fill="#E2E8F0" stroke="#64748B" strokeWidth="0.8" />
            </React.Fragment>
          ))}

          {/* High-Speed AC Rotor Core (Centered along shaft) */}
          <rect
            x="245"
            y="134"
            width="170"
            height="52"
            fill="#F1F5F9"
            stroke="#1D4ED8"
            strokeWidth="1.5"
          />
          {/* Rotor Permanent Magnet Poles */}
          {[255, 285, 315, 345, 375].map((rx, idx) => (
            <rect key={idx} x={rx} y="137" width="18" height="46" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1" />
          ))}

          {/* High-Precision Ground Drive Shaft */}
          <rect
            x="90"
            y="148"
            width="440"
            height="24"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth="2"
          />

          {/* Front Dual Angular Ceramic Hybrid Bearings */}
          <rect x="185" y="120" width="30" height="80" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="200" cy="135" r="7" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />
          <circle cx="200" cy="185" r="7" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />
          <line x1="185" y1="120" x2="215" y2="150" stroke="#64748B" strokeWidth="0.8" />
          <line x1="185" y1="170" x2="215" y2="200" stroke="#64748B" strokeWidth="0.8" />

          {/* Rear Precision Bearing Set */}
          <rect x="460" y="125" width="26" height="70" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="473" cy="138" r="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />
          <circle cx="473" cy="182" r="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />

          {/* Dynamic Torque Sensing Interface Section */}
          <rect x="425" y="134" width="22" height="52" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          <line x1="430" y1="134" x2="430" y2="186" stroke="#D97706" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="441" y1="134" x2="441" y2="186" stroke="#D97706" strokeWidth="0.8" strokeDasharray="2 2" />

          {/* Front Spindle Nose & Labyrinth Seal Shield */}
          <path
            d="M170 110L135 125V195L170 210V110Z"
            fill="#E2E8F0"
            stroke="#1E293B"
            strokeWidth="1.5"
          />
          {/* Labyrinth Seals (air barrier against metal swarf) */}
          <line x1="140" y1="135" x2="140" y2="185" stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="150" y1="130" x2="150" y2="190" stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />

          {/* HSK-A63 Tool Holder Collet Cone */}
          <path
            d="M135 135L80 144V176L135 185V135Z"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="1.8"
          />
          {/* Precision Collet Nut & Pull Stud Groove */}
          <rect x="70" y="146" width="10" height="28" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />

          {/* Solid Carbide End Mill Tool Bit (Cutting Tool) */}
          <rect x="25" y="154" width="45" height="12" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.5" />
          {/* Helical Flute Milling Blades */}
          <path d="M25 154L40 166" stroke="#1D4ED8" strokeWidth="1.5" />
          <path d="M35 154L50 166" stroke="#1D4ED8" strokeWidth="1.5" />
          <path d="M45 154L60 166" stroke="#1D4ED8" strokeWidth="1.5" />
          <line x1="25" y1="154" x2="25" y2="166" stroke="#0F172A" strokeWidth="2" />

          {/* Rear Encoder / Rotary Resolving Sensor Cap */}
          <path
            d="M510 115H545V205H510V115Z"
            fill="#F1F5F9"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <circle cx="528" cy="160" r="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
          <circle cx="528" cy="160" r="4" fill="#0EA5E9" />

          {/* Leader Lines & Callout Reference Points */}
          {CALLOUTS.map((c) => {
            const isHovered = activeCallout?.id === c.id
            return (
              <g key={c.id} className="cursor-pointer" onClick={() => setActiveCallout(c)}>
                {/* Pointer Target Dot */}
                <circle
                  cx={c.targetX}
                  cy={c.targetY}
                  r={isHovered ? 4.5 : 3}
                  fill="#1D4ED8"
                  className="transition-all"
                />
                {/* Connection Leader Line */}
                <line
                  x1={c.cx}
                  y1={c.cy}
                  x2={c.targetX}
                  y2={c.targetY}
                  stroke={isHovered ? '#1D4ED8' : '#94A3B8'}
                  strokeWidth={isHovered ? 1.5 : 0.8}
                  strokeDasharray={isHovered ? undefined : '2 2'}
                  className="transition-all"
                />
                {/* Number Badge Tag */}
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r="10"
                  fill={isHovered ? '#1D4ED8' : '#FFFFFF'}
                  stroke={isHovered ? '#1D4ED8' : '#475569'}
                  strokeWidth="1.2"
                />
                <text
                  x={c.cx}
                  y={c.cy + 3.5}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="9"
                  fontWeight="bold"
                  fill={isHovered ? '#FFFFFF' : '#334155'}
                >
                  {c.num}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Dynamic Callout Description Strip */}
      <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-slate-400 uppercase">Interactive Callouts:</span>
          <div className="flex items-center gap-1.5">
            {CALLOUTS.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCallout(activeCallout?.id === c.id ? null : c)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                  activeCallout?.id === c.id
                    ? 'bg-blue-600 text-white font-bold'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                [{c.num}] {c.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="text-[11px] font-sans text-slate-500 italic">
          {activeCallout ? activeCallout.description : 'Click any component number [01 - 05] for hardware telemetry mapping.'}
        </div>
      </div>
    </div>
  )
}
