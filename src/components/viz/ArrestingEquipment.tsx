import { Hotspot } from "@/components/VizFrame";

type Props = {
  angle: number;
  dissipated: number;
  moving: boolean;
  open: boolean;
  onToggle: () => void;
};

/** Illustrative rotary hydraulic brake, NOT a BAK-12 friction-brake cutaway.
 * Rotor and stator blades are schematic: their count/profile are not verified.
 * Payout reel and absorber rotor share a shaft and exactly the same rotation.
 */
export function ArrestingEquipment({ angle, dissipated, moving, open, onToggle }: Props) {
  return (
    <g>
      <rect x="246" y="462" width="338" height="12" rx="3" fill="var(--color-metal)" />
      <path
        d="M285,425 V464 M350,425 V464 M485,442 V464 M540,442 V464"
        stroke="var(--color-metal)"
        strokeWidth="9"
      />
      <Hotspot
        label={open ? "Close arresting equipment cutaway" : "Inspect arresting equipment"}
        active={open}
        onSelect={onToggle}
      >
        <rect x="250" y="325" width="326" height="135" rx="12" fill="transparent" />
        <circle
          cx="320"
          cy="390"
          r="48"
          fill="var(--color-secondary)"
          stroke="var(--color-metal)"
          strokeWidth="3"
        />
        <circle
          cx="320"
          cy="390"
          r="42"
          fill="var(--color-background)"
          stroke="var(--color-metal)"
          strokeWidth="4"
        />
        <g transform={`rotate(${angle} 320 390)`} data-payout-reel>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path
              key={a}
              d="M320,390 H355"
              stroke="var(--color-metal)"
              strokeWidth="5"
              transform={`rotate(${a} 320 390)`}
            />
          ))}
          <circle cx="320" cy="354" r="3" fill="var(--color-warning)" />
        </g>
        <path d="M320,390 H510" stroke="var(--color-metal)" strokeWidth="12" />
        <rect
          x="396"
          y="379"
          width="18"
          height="22"
          rx="3"
          fill="var(--color-secondary)"
          stroke="var(--color-metal)"
        />
        <circle
          cx="510"
          cy="390"
          r="58"
          fill="var(--color-secondary)"
          stroke={open ? "var(--color-hydraulic)" : "var(--color-metal)"}
          strokeWidth="4"
        />
        <circle
          cx="510"
          cy="390"
          r="50"
          fill={open ? "var(--color-hydraulic-dim)" : "var(--color-card)"}
        />
        {open ? (
          <>
            {/* Fixed casing vanes stay stationary; fluid resists the rotating rotor. */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path
                key={a}
                d="M510,341 L504,354 H516 Z"
                transform={`rotate(${a} 510 390)`}
                fill="var(--color-metal)"
              />
            ))}
            <g transform={`rotate(${angle} 510 390)`} data-absorber-rotor>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <path
                  key={a}
                  d="M510,390 Q535,371 545,385 L535,397 Z"
                  transform={`rotate(${a} 510 390)`}
                  fill="var(--color-foreground)"
                  opacity=".8"
                />
              ))}
            </g>
            {moving ? (
              <g transform={`rotate(${angle * 0.55} 510 390)`} data-brake-fluid>
                {[0, 90, 180, 270].map((a) => (
                  <circle
                    key={a}
                    cx="510"
                    cy="351"
                    r="2"
                    fill="var(--color-hydraulic)"
                    transform={`rotate(${a} 510 390)`}
                  />
                ))}
              </g>
            ) : null}
            <path
              d="M544,431 l8,8 M532,438 l3,10 M554,420 l10,4"
              stroke="var(--color-warning)"
              strokeWidth="2"
              opacity={dissipated}
            />
          </>
        ) : (
          <>
            <circle
              cx="510"
              cy="390"
              r="24"
              fill="var(--color-secondary)"
              stroke="var(--color-metal)"
              strokeWidth="2"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <circle
                key={a}
                cx="510"
                cy="343"
                r="2.5"
                fill="var(--color-metal)"
                transform={`rotate(${a} 510 390)`}
              />
            ))}
          </>
        )}
        <circle cx="510" cy="390" r="8" fill="var(--color-metal)" />
        <circle cx="320" cy="390" r="9" fill="var(--color-metal)" />
      </Hotspot>
      <text x="320" y="493" textAnchor="middle" fontSize="11" fill="var(--color-foreground)">
        Payout reel
      </text>
      <text x="408" y="411" textAnchor="middle" fontSize="9" fill="var(--color-muted-foreground)">
        SHAFT LINK
      </text>
      <text x="510" y="493" textAnchor="middle" fontSize="11" fill="var(--color-foreground)">
        {open ? "Rotor + fixed casing + fluid" : "Hydraulic brake housing"}
      </text>
      <text x="250" y="317" fontSize="11" fill="var(--color-muted-foreground)">
        CONCEPTUAL ROTARY HYDRAULIC ABSORBER
      </text>
      <Hotspot
        label={open ? "Return to external equipment view" : "Reveal internal mechanism"}
        active={open}
        onSelect={onToggle}
      >
        <rect
          x="632"
          y="344"
          width="226"
          height="32"
          rx="5"
          fill="var(--color-secondary)"
          stroke="var(--color-border)"
        />
        <text x="745" y="365" textAnchor="middle" fontSize="12" fill="var(--color-foreground)">
          {open ? "Return to external view" : "Click equipment to see inside"}
        </text>
      </Hotspot>
      {open ? (
        <>
          <text x="632" y="405" fontSize="12" fill="var(--color-hydraulic)">
            Fluid resistance opposes rotor motion
          </text>
          <text x="632" y="425" fontSize="12" fill="var(--color-warning)">
            Mechanical energy → heat in fluid
          </text>
          <text x="632" y="449" fontSize="10" fill="var(--color-muted-foreground)">
            Schematic vanes; not equipment-specific internals
          </text>
        </>
      ) : null}
    </g>
  );
}
