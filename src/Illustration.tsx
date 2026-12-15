const black = "#171717",
  paper = "#fffaf1";
export function Illustration({ i }: { i: number }) {
  return (
    <svg
      viewBox="0 0 600 320"
      width="100%"
      className="drawing"
      aria-hidden
      fill={paper}
      stroke={black}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g fill={black} stroke="none">
        <path d="M100 96q0 26 22 26-22 0-22 26 0-26-22-26 22 0 22-26M514 172q0 35 26 35-26 0-26 35 0-35-26-35 26 0 26-35" />
      </g>
      {i === 0 && (
        <>
          <g strokeWidth="6">
            {Array.from({ length: 49 }, (_, j) => {
              const h =
                10 + Math.abs(Math.sin(j * 0.38)) * Math.min(j, 48 - j) * 4;
              return (
                <path
                  className="wave"
                  style={{ animationDelay: -j * 0.12 + "s" }}
                  key={j}
                  d={"M" + (60 + j * 10) + " " + (160 - h) + "v" + h * 2}
                />
              );
            })}
          </g>
          <g transform="rotate(10 300 160)">
            <rect
              x="229"
              y="28"
              width="158"
              height="282"
              rx="25"
              fill={black}
            />
            <rect x="220" y="20" width="158" height="282" rx="25" />
            <path d="M280 36h38M280 286h38" strokeWidth="7" />
            <circle cx="300" cy="160" r="62" fill="#c6ff4d" />
            <rect x="284" y="116" width="32" height="59" rx="16" fill={black} />
            <path
              fill="none"
              d="M270 154a30 30 0 0 0 60 0m-30 30v18m-14 0h28"
              strokeWidth="7"
            />
          </g>
        </>
      )}
      {i === 1 && (
        <g transform="skewY(-6) translate(0 26)">
          <path
            d="M108 260h360M152 260v-87h36v87m225 0V130h33v130"
            fill="#ff5938"
          />
          <path d="M183 260l32-41h166l40 41z" fill={black} />
          <path d="M252 254V111h95v143z" />
          <rect x="193" y="52" width="236" height="151" rx="9" fill={black} />
          <rect x="177" y="42" width="236" height="151" rx="9" />
          <path d="M194 58h202v116H194z" fill="#c9b8ff" />
          <path
            d="M246 98l49-25 49 25zM248 151h94m-83-40v26m24-26v26m24-26v26m24-26v26"
            strokeWidth="7"
          />
        </g>
      )}
      {i === 2 && (
        <g transform="rotate(-9 300 160)">
          {Array.from({ length: 14 }, (_, j) => (
            <path
              key={j}
              d={"M" + (168 + j * 20) + " 42v236"}
              strokeWidth="10"
            />
          ))}
          <rect x="130" y="67" width="350" height="200" rx="12" fill={black} />
          <rect
            x="120"
            y="54"
            width="350"
            height="200"
            rx="12"
            fill="#c9b8ff"
          />
          <rect x="139" y="72" width="240" height="164" rx="6" fill={black} />
          <path d="M226 101l87 53-87 53z" fill="#c6ff4d" />
          <circle cx="423" cy="111" r="23" />
          <circle cx="423" cy="181" r="23" fill="#ff5938" />
          <path d="M406 224h34" />
        </g>
      )}
      {i === 4 && (
        <>
          <g fill="none">
            {[36, 70, 108, 139].map((r) => (
              <circle
                key={r}
                cx="300"
                cy="160"
                r={r}
                strokeDasharray="4 8"
                strokeWidth="2"
              />
            ))}
            <path d="M105 213l78-78 93 44 87-88 97 32" strokeWidth="8" />
          </g>
          {[
            [105, 213],
            [183, 135],
            [276, 179],
            [363, 91],
            [460, 123],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="16" fill="#ff5938" />
          ))}
          <circle cx="276" cy="179" r="91" fill="none" strokeWidth="15" />
          <path d="M348 239l66 56" strokeWidth="24" />
        </>
      )}
      {i === 5 && (
        <g transform="rotate(-9 300 160)">
          <path
            fill={black}
            d="M132 83h363v52a32 32 0 0 0 0 64v52H132v-52a32 32 0 0 0 0-64z"
          />
          <path d="M122 72h363v52a32 32 0 0 0 0 64v52H122v-52a32 32 0 0 0 0-64z" />
          <path d="M385 72v168" strokeDasharray="5 9" />
          <path
            d="M219 122l-38 34 38 34m85 0 38-34-38-34m-25-10-36 88"
            strokeWidth="14"
            fill="none"
          />
          {[402, 414, 433, 440].map((x, j) => (
            <path key={x} d={"M" + x + " 103v106"} strokeWidth={j * 2 + 2} />
          ))}
        </g>
      )}
    </svg>
  );
}
