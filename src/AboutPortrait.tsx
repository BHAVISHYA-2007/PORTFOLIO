const source = "./media/13.webp";
// The path follows the original portrait in a 600 × 800 coordinate system.
export function AboutPortrait() {
  return (
    <svg
      className="aboutPrint"
      viewBox="0 155 600 600"
      role="img"
      aria-label="Bhavishya Bhati in color against a black-and-white architectural backdrop"
    >
      <defs>
        <path
          id="portraitEdge"
          d="M-10 805V699L0 684 Q17 648 54 614 L58 602 Q83 598 112 595 Q146 592 182 579 L224 572 Q224 555 241 548 L245 526 L225 522 Q214 521 216 500 L218 464 221 431 212 426 Q205 421 210 398 Q212 387 232 379 L230 374 Q226 365 233 345 Q237 328 253 321 Q273 303 310 305 L331 307 369 314 386 325 393 325 Q418 336 417 365 L431 371 436 382 433 385 439 393 436 394 440 410 436 409 432 438 420 455 Q420 478 404 489 L391 513 365 541 362 560 Q371 566 374 579 Q400 582 417 611 L495 631 502 638 511 638 516 651 Q545 671 561 699 L566 704 Q583 742 592 769 L611 782 611 805Z"
        />
        <clipPath id="personOnly">
          <use href="#portraitEdge" />
        </clipPath>
        <pattern
          id="inkDots"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r=".8" fill="#080808" />
        </pattern>
      </defs>
      <image
        href={source}
        width="600"
        height="800"
        style={{ filter: "grayscale(1) brightness(.71) contrast(1.22)" }}
      />
      <rect
        y="155"
        width="600"
        height="600"
        fill="url(#inkDots)"
        opacity=".42"
      />
      <g className="liftPortrait">
        <use
          href="#portraitEdge"
          transform="translate(8 5)"
          stroke="var(--lime)"
          strokeLinejoin="round"
          strokeWidth="16"
        />
        <use
          href="#portraitEdge"
          stroke="#fffaf1"
          strokeLinejoin="round"
          strokeWidth="10"
        />
        <image
          href={source}
          width="600"
          height="800"
          clipPath="url(#personOnly)"
          style={{ filter: "saturate(1.24) contrast(1.05)" }}
        />
      </g>
      <g stroke="#141414" strokeWidth="3" strokeLinejoin="round">
        <path
          fill="var(--lime)"
          d="M116 345Q120 388 152 390Q120 393 116 434Q112 393 80 390Q112 388 116 345Z"
        />
        <path
          fill="var(--lav)"
          d="M505 258Q508 290 532 292Q508 294 505 325Q502 294 478 292Q502 290 505 258Z"
        />
      </g>
    </svg>
  );
}
