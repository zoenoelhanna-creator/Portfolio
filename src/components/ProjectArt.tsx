// Drawn black-and-white stand-in art for each project, in two versions:
// "cover" and "alt" (shown on hover). Replace with real images via projects.ts.

type Props = { slug: string; alt?: boolean; className?: string };

// Deterministic noise so the server and browser draw the same picture.
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number) => {
  const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};
const fbm = (x: number) => noise(x) * 0.6 + noise(x * 2.7 + 9) * 0.28 + noise(x * 6.1 + 4) * 0.12;
const f1 = (n: number) => n.toFixed(1);

function Combustion({ alt }: { alt?: boolean }) {
  if (!alt) {
    // Wrinkled flame-front contours
    const lines = Array.from({ length: 16 }, (_, k) => {
      let d = "";
      for (let x = 0; x <= 400; x += 4) {
        const y = 40 + k * 14 + (fbm(x / 60 + k * 0.35) - 0.5) * (40 + k * 4);
        d += `${x ? "L" : "M"}${x} ${f1(y)}`;
      }
      return d;
    });
    return <g fill="none" stroke="currentColor" strokeWidth="1.3">{lines.map((d, i) => <path key={i} d={d} />)}</g>;
  }
  // Eddies: spirals of different sizes
  const eddies = Array.from({ length: 9 }, (_, i) => ({
    cx: 40 + hash(i) * 320, cy: 40 + hash(i + 20) * 220, r: 18 + hash(i + 40) * 46,
  }));
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.3">
      {eddies.map((e, i) => {
        let d = "";
        for (let t = 0; t <= 26; t += 0.15) {
          const r = (e.r * t) / 26;
          d += `${t ? "L" : "M"}${f1(e.cx + r * Math.cos(t))} ${f1(e.cy + r * Math.sin(t) * 0.8)}`;
        }
        return <path key={i} d={d} />;
      })}
    </g>
  );
}

function ColdPlate({ alt }: { alt?: boolean }) {
  if (!alt) {
    // Serpentine coolant channel in a plate
    let d = "M40 60";
    for (let i = 0; i < 6; i++) {
      const y = 60 + i * 36;
      d += i % 2 === 0 ? ` L330 ${y} A18 18 0 0 1 330 ${y + 36}` : ` L70 ${y} A18 18 0 0 0 70 ${y + 36}`;
    }
    d += " L360 276";
    return (
      <g fill="none" stroke="currentColor">
        <rect x="20" y="30" width="360" height="270" rx="10" strokeWidth="1.5" />
        <path d={d} strokeWidth="14" strokeLinecap="round" />
        <path d={d} strokeWidth="9" stroke="var(--bg)" strokeLinecap="round" />
        <circle cx="40" cy="60" r="10" strokeWidth="1.5" />
        <circle cx="360" cy="276" r="10" strokeWidth="1.5" />
      </g>
    );
  }
  // Pin-fin array with temperature shown as dot size
  const pins = [];
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 14; x++) {
      const heat = 1 - Math.hypot(x - 6.5, y - 4) / 8;
      pins.push(<circle key={`${x}-${y}`} cx={40 + x * 25} cy={50 + y * 28} r={f1(2 + Math.max(0, heat) * 9)} />);
    }
  return <g fill="currentColor">{pins}</g>;
}

function Moka({ alt }: { alt?: boolean }) {
  // Simplified octagonal moka pot: top chamber, waist, boiler, handle and spout
  const top = "M120 40 L280 40 L295 140 L105 140 Z";
  const bottom = "M110 160 L290 160 L305 290 L95 290 Z";
  const lid = "M135 28 L265 28 L280 40 L120 40 Z";
  const dy = alt ? 34 : 0;
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <g transform={`translate(0 ${-dy * 1.6})`}>
        <path d={lid} />
      </g>
      <g transform={`translate(0 ${-dy})`}>
        <path d={top} />
        <path d="M280 60 Q340 70 330 130 L300 128" />
        <path d="M120 40 L100 30" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={150 + i * 50} y1={40} x2={147 + i * 52} y2={140} strokeOpacity="0.4" />
        ))}
      </g>
      {/* Funnel filter, revealed when exploded */}
      {alt && (
        <g>
          <path d="M140 146 L260 146 L250 158 L150 158 Z" />
          <line x1="200" y1="158" x2="200" y2="200" />
        </g>
      )}
      <g transform={`translate(0 ${dy})`}>
        <path d={bottom} />
        <circle cx="250" cy="215" r="7" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={145 + i * 55} y1={160} x2={140 + i * 60} y2={290} strokeOpacity="0.4" />
        ))}
      </g>
    </g>
  );
}

function Pmma({ alt }: { alt?: boolean }) {
  if (!alt) {
    // Stress-strain curves: colder = stiffer and more brittle
    const curves = [0, 1, 2, 3].map((k) => {
      const peak = 220 - k * 38, end = 140 + k * 60;
      let d = "M40 290";
      for (let x = 0; x <= end; x += 4) {
        const t = x / end;
        const y = 290 - peak * (1 - Math.exp(-6 * t)) * (k > 1 ? 1 - 0.18 * Math.max(0, t - 0.6) : 1);
        d += ` L${f1(40 + x * (320 / 380) * 1.3)} ${f1(y)}`;
      }
      return d;
    });
    return (
      <g fill="none" stroke="currentColor">
        <path d="M40 30 L40 290 L380 290" strokeWidth="1.5" />
        {curves.map((d, i) => <path key={i} d={d} strokeWidth="1.8" strokeDasharray={i % 2 ? "6 4" : undefined} />)}
      </g>
    );
  }
  // Dog-bone tensile specimen, necking in the middle
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M40 110 L120 110 Q140 110 150 130 L180 140 Q200 150 220 140 L250 130 Q260 110 280 110 L360 110 L360 220 L280 220 Q260 220 250 200 L220 190 Q200 180 180 190 L150 200 Q140 220 120 220 L40 220 Z" />
      <rect x="20" y="95" width="70" height="140" strokeDasharray="4 4" />
      <rect x="310" y="95" width="70" height="140" strokeDasharray="4 4" />
      <path d="M200 60 L200 30 M190 40 L200 30 L210 40 M200 270 L200 300 M190 290 L200 300 L210 290" />
    </g>
  );
}

const ART: Record<string, (p: { alt?: boolean }) => React.ReactElement> = {
  "combustion-turbulence": Combustion,
  "cold-plate": ColdPlate,
  "moka-pot": Moka,
  "pmma-testing": Pmma,
};

export default function ProjectArt({ slug, alt, className }: Props) {
  const Art = ART[slug] ?? Combustion;
  return (
    <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <Art alt={alt} />
    </svg>
  );
}
