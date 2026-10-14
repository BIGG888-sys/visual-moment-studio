import { useId, useState, type ReactNode } from "react";
import { Hotspot } from "@/components/VizFrame";
import { pointOnPolyline, useStageMachine } from "@/hooks/useStageMachine";
import { fuelState } from "@/lib/fuelModel";

const DURATIONS = [60];
const PARTS = {
  tank: {
    name: "Fuel storage tank",
    what: "A vessel that holds the supply feeding the pump.",
    principle:
      "Storage buffers supply against demand. This model assumes a constant level and an already filled suction pipe; it does not simulate gravity-driven transfer.",
    interaction:
      "Fuel enters the pump through the low outlet. The tank provides supply, while the pump provides the extra pressure needed for transfer.",
  },
  pump: {
    name: "Motor-driven transfer pump",
    what: "An electric motor turns the impeller inside a centrifugal pump casing.",
    principle:
      "Shaft work adds energy to the fluid, creating a pressure rise. The resulting flow depends on the resistance of the whole connected path.",
    interaction:
      "With the valve closed, the impeller can turn and upstream pressure rises, but transfer is zero. Pressure alone does not prove that fluid is flowing.",
  },
  pipe: {
    name: "Pipeline network",
    what: "Connected pipes carry fuel from the vessel through the equipment to the receiver.",
    principle:
      "In this single series path, the same steady flow passes through every component. Friction consumes part of the pump's pressure rise.",
    interaction:
      "Closing the valve interrupts the entire transfer path, including the suction line. Muted green still indicates fuel present in a stationary pipe.",
  },
  filter: {
    name: "Filtration unit",
    what: "A filter element inside a pressure vessel captures suspended particles. The sectioned housing reveals the element.",
    principle:
      "Flow through the element requires a pressure difference. More resistance increases the filter's share of pressure loss and reduces the network's flow.",
    interaction:
      "Compare the gauges on either side, then change filter resistance. With no flow, the filter has no flow-induced pressure drop. This particle filter does not model water separation or fuel quality certification.",
  },
  valve: {
    name: "Isolation / control valve",
    what: "A quarter-turn valve rotates a bored ball to connect or block the pipe. The handle and sectioned bore show its position.",
    principle:
      "An open bore provides a flow path. A closed bore stops transfer and separates the pressurized upstream section from the receiving side.",
    interaction:
      "Close it while the pump turns: flow falls to zero, both filter gauges rise together, and pressure on the receiving side returns to the model's reference level.",
  },
  pressure: {
    name: "Pressure instruments",
    what: "Two gauges sense pressure immediately before and after the filter.",
    principle:
      "Pressure is a local fluid condition; the difference between these readings is the pressure lost through the filter, not the flow rate.",
    interaction:
      "The pump raises upstream pressure. Filter resistance changes the difference between the gauges. A closed valve produces high readings even though the flow meter reads zero.",
  },
  flow: {
    name: "Flow measurement instrument",
    what: "An inline meter indicates how much fluid passes along the dispensing line.",
    principle:
      "Flow is movement through a section of pipe. It requires both a driving pressure difference and a connected path.",
    interaction:
      "The meter falls to zero when the pump stops or the valve closes. A more restrictive filter lowers its reading even while the pump continues turning.",
  },
  receiver: {
    name: "Generic receiving endpoint",
    what: "A receiving vessel represents an unspecified point of use, connected by a flexible dispensing hose.",
    principle:
      "Fluid moves toward a lower-pressure destination when the available pump energy overcomes path resistance.",
    interaction:
      "The receiver accepts the same steady flow shown by the meter. Its pressure is the reference for this model; capacity, filling time and demand changes are not simulated.",
  },
} as const;
type Part = keyof typeof PARTS;

function Label({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize="12" fill="var(--color-foreground)">
      {children}
    </text>
  );
}

function Gauge({ x, value, name }: { x: number; value: number; name: string }) {
  const angle = ((-130 + value * 260) * Math.PI) / 180;
  return (
    <g transform={`translate(${x} 118)`}>
      <path d="M0,28 V137" stroke="var(--color-metal)" strokeWidth="4" />
      <circle r="30" fill="var(--color-metal)" stroke="var(--color-foreground)" strokeWidth="1" />
      <circle r="25" fill="var(--color-background)" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = ((-130 + (i * 260) / 8) * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={Math.sin(a) * 19}
            y1={-Math.cos(a) * 19}
            x2={Math.sin(a) * 23}
            y2={-Math.cos(a) * 23}
            stroke="var(--color-muted-foreground)"
          />
        );
      })}
      <line
        x1="0"
        y1="0"
        x2={Math.sin(angle) * 19}
        y2={-Math.cos(angle) * 19}
        stroke="var(--color-fuel)"
        strokeWidth="2.5"
      />
      <circle r="3" fill="var(--color-foreground)" />
      <Label x={0} y={-43}>
        {name}
      </Label>
      <text y="49" textAnchor="middle" fontSize="10" fill="var(--color-muted-foreground)">
        RELATIVE PRESSURE
      </text>
    </g>
  );
}

export function FuelNetworkViz() {
  const machine = useStageMachine({ durations: DURATIONS, loop: true });
  const [valveOpen, setValveOpen] = useState(true);
  const [restricted, setRestricted] = useState(false);
  const [selected, setSelected] = useState<Part>("pump");
  const id = useId().replace(/:/g, "");
  const metal = `${id}-metal`,
    liquid = `${id}-liquid`,
    tankClip = `${id}-tank`;
  const pumpOn = machine.playing;
  const state = fuelState(pumpOn, valveOpen, restricted);
  const flowing = state.flow > 0;
  const active = PARTS[selected];
  const path: [number, number][] = [
    [164, 255],
    [274, 255],
    [274, 209],
    [323, 209],
    [323, 255],
    [855, 255],
    [865.94, 256.56],
    [873.75, 261.25],
    [878.44, 269.06],
    [880, 280],
    [880, 294],
    [881.19, 301],
    [884.75, 306],
    [890.69, 309],
    [899, 310],
    [920, 310],
  ];
  const status = !pumpOn
    ? "Pump stopped · fuel stationary"
    : !valveOpen
      ? "Valve closed · pressure upstream, no transfer"
      : restricted
        ? "Pump running · filter resistance reduces transfer"
        : "Pump running · open path, steady transfer";
  const stroke = (part: Part) => (selected === part ? "var(--color-fuel)" : "var(--color-metal)");
  const choose = (part: Part) => () => setSelected(part);
  const controlClass =
    "rounded-md border border-border bg-secondary px-4 py-2 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="space-y-4" data-fuel-simulation>
      <div className="flex flex-wrap gap-2" aria-label="Fuel simulation controls">
        <button
          type="button"
          className={controlClass}
          onClick={pumpOn ? machine.toggle : machine.start}
          aria-pressed={pumpOn}
        >
          {pumpOn ? "Stop pump" : "Start pump"}
        </button>
        <button
          type="button"
          className={controlClass}
          onClick={() => setValveOpen((v) => !v)}
          aria-pressed={valveOpen}
        >
          {valveOpen ? "Close valve" : "Open valve"}
        </button>
        <button
          type="button"
          className={controlClass}
          onClick={() => setRestricted((v) => !v)}
          aria-pressed={restricted}
        >
          {restricted ? "Restore clean filter" : "Increase filter resistance"}
        </button>
        <button
          type="button"
          className={controlClass}
          onClick={() => {
            machine.reset();
            setValveOpen(true);
            setRestricted(false);
            setSelected("pump");
          }}
        >
          Reset fuel simulation
        </button>
      </div>
      <p className="text-sm text-foreground" role="status">
        {status}
      </p>
      <div className="overflow-x-auto rounded-md border border-border bg-background">
        <svg
          viewBox="0 0 1020 420"
          className="w-full min-w-[740px]"
          role="group"
          aria-label="Interactive conceptual fuel network: storage, pump, filter, valve, meter and receiver"
          data-flow={state.flow}
          data-pump-pressure={state.discharge}
          data-filter-drop={state.filterDrop}
        >
          <defs>
            <linearGradient id={metal}>
              <stop stopColor="var(--color-secondary)" />
              <stop offset=".45" stopColor="var(--color-metal)" />
              <stop offset=".65" stopColor="var(--color-metal)" />
              <stop offset="1" stopColor="var(--color-secondary)" />
            </linearGradient>
            <linearGradient id={liquid} x2="0" y2="1">
              <stop stopColor="var(--color-fuel)" stopOpacity=".65" />
              <stop offset="1" stopColor="var(--color-fuel)" stopOpacity=".12" />
            </linearGradient>
            <clipPath id={tankClip}>
              <path d="M45,121 Q45,105 101,105 Q157,105 157,121 V279 Q157,293 101,293 Q45,293 45,279 Z" />
            </clipPath>
          </defs>
          <text
            x="24"
            y="28"
            fontSize="11"
            className="font-mono"
            fill="var(--color-muted-foreground)"
          >
            CONCEPTUAL SERIES NETWORK · FLOW LEFT TO RIGHT
          </text>
          <line x1="24" y1="346" x2="996" y2="346" stroke="var(--color-border)" />
          <path
            d="M164,255 H274 V209 H323 V255 H855 Q880,255 880,280 V294 Q880,310 899,310 H920"
            fill="none"
            stroke="var(--color-metal)"
            strokeWidth="15"
            strokeLinejoin="round"
          />
          <path
            d="M164,255 H274 V209 H323 V255 H855 Q880,255 880,280 V294 Q880,310 899,310 H920"
            fill="none"
            stroke="var(--color-fuel)"
            strokeOpacity={flowing ? 0.55 : 0.15}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <Hotspot label="Pipeline network" active={selected === "pipe"} onSelect={choose("pipe")}>
            <rect
              x="337"
              y="242"
              width="37"
              height="27"
              rx="4"
              fill="transparent"
              stroke={selected === "pipe" ? "var(--color-fuel)" : "none"}
            />
            <Label x={355} y={301}>
              Pipeline
            </Label>
            <rect x="325" y="280" width="60" height="30" fill="transparent" />
          </Hotspot>
          {[177, 227, 337, 443, 552, 636, 714, 812].map((x) => (
            <g key={x}>
              <rect x={x} y="244" width="5" height="22" rx="1" fill={`url(#${metal})`} />
              <circle cx={x + 2.5} cy="246" r="1.2" fill="var(--color-foreground)" />
              <circle cx={x + 2.5} cy="263" r="1.2" fill="var(--color-foreground)" />
            </g>
          ))}
          <Hotspot label="Fuel storage tank" active={selected === "tank"} onSelect={choose("tank")}>
            <path
              d="M45,121 Q45,105 101,105 Q157,105 157,121 V279 Q157,293 101,293 Q45,293 45,279 Z"
              fill={`url(#${metal})`}
              stroke={stroke("tank")}
              strokeWidth="2"
            />
            <rect
              x="45"
              y="167"
              width="112"
              height="126"
              fill={`url(#${liquid})`}
              clipPath={`url(#${tankClip})`}
            />
            <ellipse
              cx="101"
              cy="121"
              rx="56"
              ry="16"
              fill={`url(#${metal})`}
              stroke="var(--color-metal)"
            />
            <ellipse cx="101" cy="168" rx="55" ry="10" fill="var(--color-fuel)" opacity=".35" />
            <path
              d="M87,106 V95 H113 V106 M61,292 V332 M141,292 V332"
              fill="none"
              stroke="var(--color-metal)"
              strokeWidth="7"
            />
            <path d="M157,255 H177" stroke="var(--color-metal)" strokeWidth="14" />
            <path d="M157,255 H177" stroke="var(--color-fuel)" strokeWidth="6" opacity=".4" />
            <rect
              x="125"
              y="153"
              width="8"
              height="113"
              rx="3"
              fill="var(--color-background)"
              stroke="var(--color-foreground)"
            />
            <rect x="127" y="176" width="4" height="88" fill="var(--color-fuel)" opacity=".7" />
            <Label x={101} y={76}>
              Storage tank
            </Label>
            <Label x={101} y={315}>
              Supply held constant
            </Label>
          </Hotspot>
          <Hotspot
            label="Motor-driven transfer pump"
            active={selected === "pump"}
            onSelect={choose("pump")}
          >
            <path d="M219,332 H326 L335,341 H210 Z" fill="var(--color-metal)" />
            <path d="M241,307 V333 M301,282 V333" stroke="var(--color-metal)" strokeWidth="8" />
            <rect
              x="236"
              y="290"
              width="53"
              height="32"
              rx="7"
              fill={`url(#${metal})`}
              stroke={stroke("pump")}
              strokeWidth="2"
            />
            {[245, 252, 259, 266, 273].map((x) => (
              <line
                key={x}
                x1={x}
                y1="293"
                x2={x}
                y2="319"
                stroke="var(--color-secondary)"
                strokeWidth="2"
              />
            ))}
            <path d="M289,306 H311 V282" fill="none" stroke="var(--color-metal)" strokeWidth="6" />
            <path
              d="M274,225 C306,223 309,272 284,281 C251,291 242,270 248,253 C253,237 263,241 274,242 Z"
              fill={`url(#${metal})`}
              stroke={stroke("pump")}
              strokeWidth="2"
            />
            <circle
              cx="274"
              cy="255"
              r="19"
              fill="var(--color-background)"
              stroke="var(--color-metal)"
            />
            <g transform={`rotate(${machine.clock * 230} 274 255)`} data-pump-rotor>
              {[0, 120, 240].map((a) => (
                <path
                  key={a}
                  d="M274,255 Q284,243 287,256 Q284,262 274,255"
                  fill={pumpOn ? "var(--color-fuel)" : "var(--color-metal)"}
                  transform={`rotate(${a} 274 255)`}
                />
              ))}
            </g>
            <circle cx="274" cy="255" r="4" fill="var(--color-foreground)" />
            <circle
              cx="320"
              cy="307"
              r="4"
              fill={pumpOn ? "var(--color-fuel)" : "var(--color-muted-foreground)"}
            />
            <Label x={277} y={178}>
              Transfer pump
            </Label>
            <text
              x="277"
              y="193"
              textAnchor="middle"
              fontSize="10"
              fill="var(--color-muted-foreground)"
            >
              MOTOR + IMPELLER
            </text>
          </Hotspot>
          <Hotspot
            label="Pressure instruments"
            active={selected === "pressure"}
            onSelect={choose("pressure")}
          >
            <Gauge x={408} value={state.beforeFilter} name="Before filter" />
            <Gauge x={594} value={state.afterFilter} name="After filter" />
            {selected === "pressure" ? (
              <path
                d="M374,152 V80 H628 V152"
                fill="none"
                stroke="var(--color-fuel)"
                strokeDasharray="4 4"
              />
            ) : null}
          </Hotspot>
          <Hotspot
            label="Filtration unit"
            active={selected === "filter"}
            onSelect={choose("filter")}
          >
            <path
              d="M461,220 Q461,205 497,205 Q533,205 533,220 V289 Q533,307 497,307 Q461,307 461,289 Z"
              fill={`url(#${metal})`}
              stroke={stroke("filter")}
              strokeWidth="2"
            />
            <ellipse
              cx="497"
              cy="216"
              rx="36"
              ry="11"
              fill={`url(#${metal})`}
              stroke="var(--color-metal)"
            />
            <rect
              x="472"
              y="231"
              width="50"
              height="60"
              rx="4"
              fill="var(--color-background)"
              stroke="var(--color-metal)"
            />
            <rect
              x="484"
              y="237"
              width="25"
              height="48"
              rx="2"
              fill="var(--color-secondary)"
              stroke={restricted ? "var(--color-warning)" : "var(--color-fuel)"}
            />
            {[489, 494, 499, 504].map((x) => (
              <line key={x} x1={x} y1="239" x2={x} y2="283" stroke="var(--color-metal)" />
            ))}
            {(restricted ? [241, 248, 255, 262, 269, 276] : [247, 270]).map((y) => (
              <circle
                key={y}
                cx="480"
                cy={y}
                r={restricted ? 2.5 : 1.7}
                fill="var(--color-warning)"
              />
            ))}
            <path d="M477,306 V336 M517,306 V336" stroke="var(--color-metal)" strokeWidth="6" />
            <Label x={497} y={178}>
              Filter vessel
            </Label>
            <text
              x="497"
              y="193"
              textAnchor="middle"
              fontSize="10"
              fill={restricted ? "var(--color-warning)" : "var(--color-muted-foreground)"}
            >
              {restricted ? "MORE RESISTIVE" : "SECTIONED ELEMENT"}
            </text>
          </Hotspot>
          <Hotspot
            label="Isolation control valve"
            active={selected === "valve"}
            onSelect={choose("valve")}
          >
            <path
              d="M649,240 L666,232 H686 L703,240 V270 L686,278 H666 L649,270 Z"
              fill={`url(#${metal})`}
              stroke={stroke("valve")}
              strokeWidth="2"
            />
            <path d="M676,235 V207" stroke="var(--color-metal)" strokeWidth="5" />
            <path
              d={valveOpen ? "M652,207 H699" : "M676,207 V178"}
              stroke={valveOpen ? "var(--color-fuel)" : "var(--color-warning)"}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle
              cx="676"
              cy="255"
              r="14"
              fill="var(--color-background)"
              stroke="var(--color-metal)"
            />
            <rect
              x="663"
              y="251"
              width="26"
              height="8"
              rx="2"
              fill={valveOpen ? "var(--color-fuel)" : "var(--color-warning)"}
              transform={valveOpen ? undefined : "rotate(90 676 255)"}
            />
            <Label x={676} y={301}>
              Isolation valve
            </Label>
            <text
              x="676"
              y="319"
              textAnchor="middle"
              fontSize="11"
              fill={valveOpen ? "var(--color-fuel)" : "var(--color-warning)"}
            >
              {valveOpen ? "OPEN · BORE ALIGNED" : "CLOSED · PATH BLOCKED"}
            </text>
          </Hotspot>
          <Hotspot
            label="Flow measurement instrument"
            active={selected === "flow"}
            onSelect={choose("flow")}
          >
            <rect
              x="752"
              y="240"
              width="41"
              height="30"
              rx="8"
              fill={`url(#${metal})`}
              stroke={stroke("flow")}
              strokeWidth="2"
            />
            <path d="M772,241 V198" stroke="var(--color-metal)" strokeWidth="5" />
            <rect
              x="733"
              y="159"
              width="78"
              height="40"
              rx="5"
              fill={`url(#${metal})`}
              stroke={stroke("flow")}
            />
            <rect x="739" y="165" width="66" height="28" rx="2" fill="var(--color-background)" />
            <text x="772" y="184" textAnchor="middle" fontSize="12" fill="var(--color-fuel)">
              {!flowing ? "ZERO" : restricted ? "REDUCED" : "NORMAL"}
            </text>
            <Label x={772} y={137}>
              Flow meter
            </Label>
            <Label x={772} y={301}>
              Relative flow
            </Label>
          </Hotspot>
          <Hotspot
            label="Generic receiving endpoint"
            active={selected === "receiver"}
            onSelect={choose("receiver")}
          >
            <path
              d="M916,273 Q916,264 948,264 Q980,264 980,273 V325 Q980,335 948,335 Q916,335 916,325 Z"
              fill={`url(#${metal})`}
              stroke={stroke("receiver")}
              strokeWidth="2"
            />
            <ellipse
              cx="948"
              cy="273"
              rx="32"
              ry="9"
              fill={`url(#${metal})`}
              stroke="var(--color-metal)"
            />
            <path
              d="M931,264 V252 H957 V264"
              fill="none"
              stroke="var(--color-metal)"
              strokeWidth="4"
            />
            <rect x="926" y="297" width="43" height="24" rx="2" fill="var(--color-background)" />
            <text
              x="948"
              y="313"
              textAnchor="middle"
              fontSize="10"
              fill={flowing ? "var(--color-fuel)" : "var(--color-muted-foreground)"}
            >
              {flowing ? "RECEIVING" : "NO FLOW"}
            </text>
            <path
              d="M855,255 Q880,255 880,280 V294 Q880,310 899,310 H916"
              stroke="var(--color-metal)"
              strokeWidth="12"
              fill="none"
            />
            <path
              d="M855,255 Q880,255 880,280 V294 Q880,310 899,310 H916"
              stroke="var(--color-fuel)"
              strokeWidth="5"
              opacity={flowing ? 0.6 : 0.15}
              fill="none"
            />
            <Label x={934} y={212}>
              Generic receiver
            </Label>
            <text
              x="934"
              y="229"
              textAnchor="middle"
              fontSize="10"
              fill="var(--color-muted-foreground)"
            >
              FLEXIBLE CONNECTION
            </text>
          </Hotspot>
          {/* Same flow everywhere in this series path; no particles when blocked. */}
          {flowing
            ? Array.from({ length: 21 }, (_, i) => {
                const t = (i / 21 + ((machine.clock * state.flow * 0.13) % 1)) % 1;
                const [x, y] = pointOnPolyline(path, t);
                if (
                  (x > 245 && x < 323) ||
                  (x > 458 && x < 536) ||
                  (x > 646 && x < 706) ||
                  (x > 749 && x < 797)
                )
                  return null;
                const [nx, ny] = pointOnPolyline(path, Math.min(1, t + 0.004));
                return (
                  <path
                    key={i}
                    data-fuel-particle
                    d="M-3,-3 L1,0 L-3,3"
                    transform={`translate(${x} ${y}) rotate(${(Math.atan2(ny - y, nx - x) * 180) / Math.PI})`}
                    stroke="var(--color-fuel)"
                    strokeWidth="2"
                    fill="none"
                    pointerEvents="none"
                  />
                );
              })
            : null}
          <text x="24" y="377" fontSize="11" fill="var(--color-fuel)">
            ›› {flowing ? "Fuel flowing → receiver" : "Fuel present · stationary"}
          </text>
          <text x="350" y="377" fontSize="11" fill="var(--color-muted-foreground)">
            Pump: {pumpOn ? "turning" : "stopped"} · Valve: {valveOpen ? "open" : "closed"}
          </text>
          <text x="24" y="403" fontSize="10" fill="var(--color-muted-foreground)">
            Relative indications only · no pressures, capacities or equipment ratings
          </text>
        </svg>
      </div>
      <div className="grid gap-3 sm:grid-cols-3" aria-label="Relative fuel instrument readings">
        {[
          {
            label: "Pump pressure rise",
            value: state.discharge,
            text: !pumpOn
              ? "None"
              : !valveOpen
                ? "Highest · no transfer"
                : restricted
                  ? "Higher"
                  : "Established",
          },
          {
            label: "Transfer flow",
            value: state.flow,
            text: !flowing ? "Zero" : restricted ? "Reduced" : "Normal reference",
          },
          {
            label: "Filter pressure drop",
            value: state.filterDrop,
            text: !flowing ? "None · no flow" : restricted ? "Larger loss" : "Smaller loss",
          },
        ].map((reading) => (
          <div key={reading.label} className="rounded-md border border-border bg-card p-3">
            <p className="label-caps">{reading.label}</p>
            <p className="mt-1 text-sm">{reading.text}</p>
            <div
              role="meter"
              aria-label={reading.label}
              aria-valuemin={0}
              aria-valuemax={1}
              aria-valuenow={reading.value}
              aria-valuetext={reading.text}
              className="mt-2 h-1.5 overflow-hidden rounded bg-secondary"
            >
              <div className="h-full bg-fuel" style={{ width: `${reading.value * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="panel space-y-2 p-4" aria-live="polite">
        <p className="label-caps">Selected component</p>
        <h3 className="font-semibold">{active.name}</h3>
        <p className="text-sm leading-relaxed text-foreground/90">{active.what}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Principle: </strong>
          {active.principle}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">In this network: </strong>
          {active.interaction}
        </p>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Select equipment or instruments to explore their function.{" "}
        {machine.reducedMotion
          ? "Reduced motion: flow indicators and impeller remain still; readings still respond to controls. "
          : ""}
        This is an instantaneous steady-state teaching model with a constant supply and a
        lower-pressure receiver. It omits gravity transfer, trapped pressure, transients and heat
        buildup during blocked flow; it is not an operating procedure.
      </p>
    </div>
  );
}
