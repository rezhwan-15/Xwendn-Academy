export function CozyStudyIllustration({ className = 'w-full h-56' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 320"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wallGrad" x1="0" y1="0" x2="640" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#193b44" />
          <stop offset="60%" stopColor="#16313a" />
          <stop offset="100%" stopColor="#0f212b" />
        </linearGradient>
        <linearGradient id="nightSky" x1="360" y1="50" x2="360" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b1834" />
          <stop offset="100%" stopColor="#1a345c" />
        </linearGradient>
        <radialGradient id="lampGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(172 178) scale(170 140)">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="deskTop" x1="50" y1="220" x2="380" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5a3b2c" />
          <stop offset="100%" stopColor="#3b251c" />
        </linearGradient>
      </defs>

      {/* Room Wall */}
      <rect width="640" height="320" fill="url(#wallGrad)" />
      <path d="M325 0V320" stroke="#0d1e27" strokeWidth="4" />

      {/* Night Window */}
      <rect x="355" y="42" width="215" height="162" rx="6" fill="url(#nightSky)" stroke="#4c382e" strokeWidth="8" />
      {/* Window Stars */}
      <circle cx="385" cy="72" r="1.5" fill="#e2e8f0" />
      <circle cx="420" cy="60" r="1.2" fill="#fde68a" />
      <circle cx="458" cy="82" r="1.8" fill="#e2e8f0" />
      <circle cx="510" cy="66" r="1.4" fill="#fde68a" />
      <circle cx="542" cy="92" r="1.5" fill="#e2e8f0" />
      <circle cx="495" cy="108" r="1.2" fill="#cbd5e1" />
      {/* Distant Hills */}
      <path d="M359 170C395 148 430 155 468 168C502 152 536 150 566 164V200H359V170Z" fill="#132945" />
      <path d="M359 182C405 168 455 174 505 186C532 178 552 178 566 183V200H359V182Z" fill="#0f2036" />
      {/* Window Crossbars */}
      <line x1="462" y1="42" x2="462" y2="204" stroke="#4c382e" strokeWidth="6" />
      <line x1="355" y1="126" x2="570" y2="126" stroke="#4c382e" strokeWidth="5" />

      {/* Curtains */}
      <path d="M342 36H385C378 96 368 156 364 218H336L342 36Z" fill="#2c444c" stroke="#16262c" strokeWidth="2" />
      <path d="M540 36H584L590 218H560C556 156 547 96 540 36Z" fill="#2c444c" stroke="#16262c" strokeWidth="2" />
      <line x1="328" y1="34" x2="598" y2="34" stroke="#4c382e" strokeWidth="5" strokeLinecap="round" />

      {/* Wall Shelf & Books */}
      <rect x="115" y="64" width="150" height="8" rx="3" fill="#4f3529" />
      <rect x="128" y="28" width="14" height="36" rx="2" fill="#2d6a62" />
      <rect x="144" y="34" width="12" height="30" rx="2" fill="#7c4a38" />
      <rect x="158" y="24" width="15" height="40" rx="2" fill="#35586c" />
      <rect x="176" y="38" width="12" height="26" rx="2" fill="#8b6f47" />
      {/* Small plant on shelf */}
      <rect x="220" y="45" width="22" height="19" rx="3" fill="#5e4033" />
      <path d="M231 45C224 34 214 34 212 40C219 41 224 44 231 45Z" fill="#2f7d5d" />
      <path d="M231 45C237 32 248 33 250 40C243 41 237 44 231 45Z" fill="#3b9670" />

      {/* Hanging Plant */}
      <line x1="78" y1="0" x2="78" y2="54" stroke="#2f4d4f" strokeWidth="2" />
      <path d="M58 54H98L90 80H66L58 54Z" fill="#634535" />
      <path d="M62 56C46 66 42 86 46 102M74 58C68 78 68 96 72 112M88 57C98 72 104 92 100 108" stroke="#368768" strokeWidth="3.5" strokeLinecap="round" />

      {/* Fairy String Lights */}
      <path d="M180 72C225 110 275 115 322 72" stroke="#1e2d34" strokeWidth="1.5" />
      <circle cx="198" cy="87" r="3" fill="#fde68a" />
      <circle cx="228" cy="101" r="3.2" fill="#fcd34d" />
      <circle cx="262" cy="103" r="3" fill="#fde68a" />
      <circle cx="294" cy="91" r="3.2" fill="#fcd34d" />

      {/* Warm Lamp Ambient Glow */}
      <circle cx="172" cy="178" r="165" fill="url(#lampGlow)" />

      {/* Desk Surface */}
      <path d="M40 232L320 206L425 258L135 320H40V232Z" fill="url(#deskTop)" stroke="#291811" strokeWidth="3" />
      <path d="M135 320L425 258V320H135Z" fill="#2a1912" />

      {/* Desk Lamp */}
      <ellipse cx="114" cy="242" rx="22" ry="7" fill="#5e4b3c" stroke="#241a14" strokeWidth="2" />
      <path d="M114 240L94 185L146 142" stroke="#786150" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M138 134L174 152L156 174L126 154Z" fill="#8b6944" stroke="#2b1e16" strokeWidth="2.5" />
      <ellipse cx="152" cy="161" rx="11" ry="6" transform="rotate(34 152 161)" fill="#fde68a" />

      {/* Open Study Book on Desk */}
      <path d="M204 236L266 218L318 242L254 263L204 236Z" fill="#f1ece1" stroke="#3b2b22" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="262" y1="220" x2="254" y2="262" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M222 238L252 229M228 244L254 236M268 230L298 242M266 237L292 248" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />

      {/* Steaming Coffee Mug */}
      <rect x="158" y="218" width="24" height="24" rx="4" fill="#d6cbb8" stroke="#33251d" strokeWidth="2" />
      <path d="M182 224C189 224 189 235 182 235" stroke="#d6cbb8" strokeWidth="3" />
      <path d="M166 210C164 202 170 198 168 191M174 212C176 204 172 199 175 193" stroke="#e2e8f0" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />

      {/* Cozy Chair & Sleeping Cat */}
      <path d="M350 226C350 202 396 196 410 218L422 292H338L350 226Z" fill="#3a4c56" stroke="#182228" strokeWidth="3" />
      <ellipse cx="486" cy="288" rx="34" ry="15" fill="#233742" />
      <ellipse cx="486" cy="280" rx="22" ry="12" fill="#4f565d" stroke="#1f2428" strokeWidth="2" />
      <circle cx="470" cy="276" r="9" fill="#4f565d" stroke="#1f2428" strokeWidth="2" />
      <path d="M464 270L466 263L471 268M473 268L478 263L478 271" fill="#4f565d" stroke="#1f2428" strokeWidth="1.5" />
    </svg>
  );
}
