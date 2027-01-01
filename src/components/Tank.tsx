import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function Tank({ percent }: { percent: number }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const paint = (name: string) => "url(#" + id + name + ")";
  const y = 222 - 1.94 * percent;
  return (
    <svg className="tank" role="img" aria-label={Math.round(percent) + "%"} viewBox="0 0 245 260">
      <defs>
        <linearGradient id={id + "glass"}>
          {["#83b6ed", "#d0e6fc", "#f7fcff", "#ebf5ff", "#d3eafd", "#fdffff", "#a1c6ee"].map((c, i) => (
            <stop key={c} offset={[0, 0.04, 0.18, 0.5, 0.83, 0.94, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + "blue"} x2="0" y2="1">
          <stop stopColor="#26d7ff" />
          <stop offset=".55" stopColor="#168cfc" />
          <stop offset="1" stopColor="#0553d6" />
        </linearGradient>
        <linearGradient id={id + "shine"}>
          <stop stopColor="#064cb6" stopOpacity=".48" />
          <stop offset=".16" stopColor="white" stopOpacity=".18" />
          <stop offset=".5" stopColor="white" stopOpacity="0" />
          <stop offset=".94" stopColor="#1058dd" stopOpacity=".2" />
          <stop offset="1" stopColor="#033288" stopOpacity=".42" />
        </linearGradient>
        <radialGradient id={id + "shade"}>
          <stop stopColor="#648bcb" stopOpacity=".45" />
          <stop offset="1" stopColor="#91b7f6" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + "cup"}>
          <path d="M31 29H209V220C209 249 31 249 31 220Z" />
        </clipPath>
      </defs>
      <ellipse cx="120" cy="238" rx="119" ry="21" fill={paint("shade")} />
      <path d="M27 28V222C27 254 213 254 213 222V28" fill={paint("glass")} stroke="#91b7e1" strokeWidth="2" />
      <g clipPath={paint("cup")} opacity={percent === 0 ? 0 : 1}>
        <motion.g initial={reduce ? false : { y: 222 }} animate={{ y }} transition={{ duration: 1 }}>
          <rect width="180" height={245 - y} x="30" fill={paint("blue")} />
          <ellipse cx="120" rx="90" ry="15" fill="#4cdaff" />
          <path fill="#087dff" opacity=".65">
            <animate
              attributeName="d"
              dur="5s"
              repeatCount={reduce ? 1 : "indefinite"}
              values="M30 0Q65 -15 120 1T210 0V18H30Z;M30 0Q65 14 120 0T210 0V18H30Z;M30 0Q65 -15 120 1T210 0V18H30Z"
            />
          </path>
          <path fill="#20bffe" stroke="#8ceeff" strokeWidth="1.5">
            <animate
              attributeName="d"
              dur="4s"
              repeatCount={reduce ? 1 : "indefinite"}
              values="M30 0Q65 19 120 4T210 0Q120 35 30 0;M30 0Q65 -9 120 4T210 0Q120 35 30 0;M30 0Q65 19 120 4T210 0Q120 35 30 0"
            />
          </path>
          {Array.from({ length: 26 }, (_, i) => (
            <circle
              key={i}
              cx={38 + ((i * 37) % 164)}
              cy={16 + ((i * 17) % 48)}
              r={0.8 + (i % 4) * 0.55}
              fill="#bbf5ff"
              opacity=".58"
            >
              <animate
                attributeName="opacity"
                values=".15;.7;.15"
                dur={2 + (i % 5) + "s"}
                repeatCount={reduce ? 1 : "indefinite"}
              />
            </circle>
          ))}
          <rect x="30" width="180" height="230" fill={paint("shine")} />
        </motion.g>
        <path d="M43 31V223M191 32V225" stroke="#fff" strokeWidth="7" opacity=".39" />
        <path d="M52 32V228" stroke="white" strokeWidth="2" opacity=".66" />
      </g>
      <ellipse cx="120" cy="28" rx="93" ry="20" fill={paint("glass")} stroke="#86b1df" strokeWidth="2" />
      <ellipse cx="120" cy="28" rx="86" ry="15" fill="#d5e7fb" stroke="white" strokeWidth="2" />
      <path d="M36 29Q117 3 204 29" stroke="#a2c8ee" strokeWidth="3" fill="none" />
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          d={"M205 " + (53 + 13 * i) + "h-" + (i % 3 === 0 ? 19 : 10)}
          stroke="#436eaa"
          opacity=".65"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      <text
        x="116"
        y="145"
        textAnchor="middle"
        fontSize="47"
        fontWeight="780"
        letterSpacing="-2.3"
        fill={percent >= 40 ? "#082f63" : "#124599"}
        stroke="#e0f4ff"
        strokeWidth="2"
        paintOrder="stroke"
      >
        {Math.round(percent)}%
      </text>
    </svg>
  );
}
