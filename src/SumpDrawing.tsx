import type { Sump } from "./api";
import type { Texts } from "./texts";

// The drawing is 360 wide. The ground is at 0, and the inside of the sump goes from TOP to BOTTOM.
const TOP = 20;
const BOTTOM = 180;
const LEFT = 26;
const RIGHT = 334;
const PIPE = 304;

export function SumpDrawing({ sump, t }: { sump: Sump; t: Texts }) {
  const height = (feet: number) => ((BOTTOM - TOP) * Math.min(feet, sump.full_feet)) / sump.full_feet;
  const y = (feet: number) => BOTTOM - height(feet);
  const feet = sump.feet ?? 0;
  const surface = y(feet);
  const bookLine = sump.book_by_feet === null ? null : y(sump.book_by_feet);
  const textTop = findRoom(surface, bookLine, y(sump.runs_out_feet) - PUMP_TEXT_HEIGHT);

  return (
    <svg className="sump" viewBox="0 -18 360 216" role="img" aria-label={sump.description}>
      <Boulders />
      {/* The concrete tank, with its manhole on the left */}
      <path className="concrete" d={`M14 8H346V192H14Z M${LEFT} ${TOP}V${BOTTOM}H${RIGHT}V${TOP}Z`} fillRule="evenodd" />
      <path className="air" d={`M${LEFT} ${TOP}H${RIGHT}V${BOTTOM}H${LEFT}Z`} />
      <path className="air" d="M42 8H82V20H42Z" />
      <path className="lid" d="M36 3H88V8H36Z" />

      <g className={sump.level_known ? "water" : "water old"}>
        <rect
          className="water-body"
          x={LEFT}
          y={TOP}
          width={RIGHT - LEFT}
          height={BOTTOM - TOP}
          style={{ transform: `scaleY(${height(feet) / (BOTTOM - TOP)})` }}
        />
      </g>
      <rect className="unreachable" x={LEFT} y={y(sump.runs_out_feet)} width={RIGHT - LEFT} height={height(sump.runs_out_feet)} />

      <Gauge fullFeet={sump.full_feet} y={y} />

      {/* The pump on the ground, and its pipe. It ends where the pump stops. */}
      <path className="pump" d="M290 0V-15H318V0Z M318 -11H330V-4H318Z" />
      <path className="pipe" d={`M${PIPE} 0V${y(sump.runs_out_feet)}`} />
      <path className="pipe-end" d={`M${PIPE - 7} ${y(sump.runs_out_feet) - 5}H${PIPE + 7}V${y(sump.runs_out_feet)}H${PIPE - 7}Z`} />
      <text className="pump-text" x={PIPE - 14} y={y(sump.runs_out_feet) - 4} textAnchor="end">
        {t.pumpStops}
      </text>

      {sump.feet !== null && (
        <g className="moving" style={{ transform: `translateY(${textTop}px)` }}>
          <text className="level" x={PIPE - 16} y="22" textAnchor="end">
            {Number(feet.toFixed(1))} {t.feet}
          </text>
          <text className="litres" x={PIPE - 16} y="36" textAnchor="end">
            {sump.level_known ? `${sump.litres} ${t.litres}` : t.oldLevel}
          </text>
        </g>
      )}

      {bookLine !== null && (
        <g className="moving" style={{ transform: `translateY(${bookLine}px)` }}>
          <path className="book-line" d={`M62 0H${RIGHT}`} />
          <foreignObject x="62" y="-11" width="150" height="24">
            <span className="book-flag">{t.bookHere}</span>
          </foreignObject>
        </g>
      )}
    </svg>
  );
}

const TEXT_HEIGHT = 38;
const PUMP_TEXT_HEIGHT = 13;

// Where to write "6 feet" so that no line goes through it: close to the surface, or next to the "book" line
function findRoom(surface: number, bookLine: number | null, pumpText: number) {
  const below = (line: number) => line + 3;
  const above = (line: number) => line - TEXT_HEIGHT - 5;
  const lines = [surface, ...(bookLine === null ? [] : [bookLine])];
  const isFree = (top: number) =>
    top >= TOP && top + TEXT_HEIGHT <= pumpText && lines.every((line) => line <= top || line >= top + TEXT_HEIGHT);
  return [...lines.map(below), ...lines.map(above)].find(isFree) ?? TOP + 4;
}

// A painted board with the feet on it, like the ones at lakes and dams
function Gauge({ fullFeet, y }: { fullFeet: number; y: (feet: number) => number }) {
  const step = Math.ceil(fullFeet / 10);
  const marks = Array.from({ length: Math.floor(fullFeet / step) }, (_, index) => (index + 1) * step);
  return (
    <g className="gauge">
      <rect x={LEFT} y={TOP} width="30" height={BOTTOM - TOP} />
      {marks.map((feet) => (
        <g key={feet}>
          <path d={`M${LEFT} ${y(feet)}h30v${Math.max((y(feet - step / 2) - y(feet)) * 0.42, 3)}h-30Z`} className={feet % (2 * step) ? "odd" : "even"} />
          <text x={LEFT + 15} y={y(feet - step / 2) + 7} textAnchor="middle">
            {feet}
          </text>
        </g>
      ))}
    </g>
  );
}

// Hyderabad stands on round granite boulders
function Boulders() {
  return (
    <g className="boulders">
      <path d="M-60 40c22-16 52-10 60 8s-6 40-30 42-44-10-46-24 6-20 16-26Z" />
      <path d="M-20 130c16-10 34-4 36 14s-10 34-30 32-26-14-24-26 8-14 18-20Z" />
      <path d="M352 60c18-14 50-8 58 12s-8 44-34 44-36-16-36-30 4-20 12-26Z" />
      <path d="M356 148c12-10 30-6 34 8s-4 28-20 28-24-10-24-20 4-12 10-16Z" />
      <path d="M430 130c20-12 46-6 50 14s-14 36-34 34-30-14-30-26 6-16 14-22Z" />
    </g>
  );
}
