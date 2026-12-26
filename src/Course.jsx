import React from "react";
// Decorative landscape, independent of hole geography.
export default function Course() {
  return (
    <svg
      className="course"
      aria-hidden="true"
      viewBox="0 0 360 220"
      preserveAspectRatio="xMaxYMid slice"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#75cbb2" />
          <stop offset="1" stopColor="#fee488" />
        </linearGradient>
        <linearGradient id="fog">
          <stop stopColor="#103f35" />
          <stop offset="1" stopColor="#103f35" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="stripe"
          width="46"
          height="28"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="46" height="28" fill="#77b85a" />
          <rect width="23" height="28" fill="#90c961" />
        </pattern>
        <path id="tree" d="M0 0L-3 9H-2L-5 16H-3L-7 24H7L3 16H5L2 9H3Z" />
      </defs>
      <rect width="360" height="220" fill="url(#sky)" />
      <circle cx="252" cy="54" r="32" fill="#fff4bb" />
      <path
        d="M0 108Q71 92 119 54T229 72Q288 110 360 49V164H0"
        fill="#72ad8a"
      />
      <path d="M0 120Q81 47 159 90T283 85Q340 46 360 59V130H0" fill="#448f75" />
      {Array.from({ length: 56 }, (_, i) => (
        <use
          key={i}
          href="#tree"
          transform={
            "translate(" +
            i * 7 +
            " " +
            (92 + 10 * Math.sin(i * 0.3) - i * 0.35) +
            ") scale(" +
            (0.6 + (i % 7) * 0.11) +
            ")"
          }
          fill="#23674e"
        />
      ))}
      <path d="M0 103Q200 128 360 90V220H0" fill="#398453" />
      <path d="M0 127Q160 109 360 135V220H0" fill="#80cabb" />
      <path
        d="M0 124Q100 171 226 123Q338 89 372 118L370 153Q118 175 350 222H0"
        fill="url(#stripe)"
      />
      <ellipse cx="270" cy="135" rx="73" ry="17" fill="#a9d667" />
      <ellipse cx="270" cy="132" rx="70" ry="15" fill="#c3e279" />
      <path
        d="M324 141Q358 130 365 138V151Q295 156 324 141M162 166Q209 149 225 159T197 167T162 166"
        fill="#f9e3a9"
      />
      <path d="M270 132L229 141L260 131" fill="#82b057" />
      <ellipse cx="270" cy="132" rx="5" ry="2" fill="#1a503b" />
      <path d="M270 132V64" stroke="#fffee7" strokeWidth="3" />
      <path d="M271 64Q282 58 307 69Q289 70 271 81" fill="#ef583b" />
      <path d="M0 192Q178 249 360 168V225H0" fill="#246d47" />
      {[335, 356, 150, 180].map((x, i) => (
        <use
          key={x}
          href="#tree"
          transform={
            "translate(" +
            x +
            " " +
            (111 + (i % 2) * 24) +
            ") scale(" +
            (3.5 - i * 0.45) +
            ")"
          }
          fill="#124f3d"
        />
      ))}
      <rect width="215" height="220" fill="url(#fog)" />
    </svg>
  );
}
