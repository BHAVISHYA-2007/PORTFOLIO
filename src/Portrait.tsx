import { Sticker, StickerHint } from "./Stickers";
import { CodeXml } from "lucide-react";
export function Portrait() {
  return (
    <div className="art">
      <div className="print">
        <svg
          viewBox="204 374 220 202"
          className="portrait"
          role="img"
          aria-label="Bhavishya Bhati speaking at a podium"
        >
          <defs>
            <path
              id="cut"
              d="M170 590L180 570Q186 541 195 535L201 531 214 527 231 525 248 520 263 520 274 515Q281 500 274 480Q264 476 268 457L267 439 270 427 279 416 291 407 307 400 319 399 334 406 348 413 357 424 362 440 361 451 355 457 351 471 345 494Q342 503 335 508L331 525 338 534 351 542 368 548 389 553 398 560 422 590Z"
            />
          </defs>
          <clipPath id="mask">
            <use href="#cut" />
          </clipPath>
          <use
            href="#cut"
            stroke="white"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <image
            href="./bhati.webp"
            width="648"
            height="972"
            clipPath="url(#mask)"
            style={{ filter: "grayscale(1) contrast(1.18)" }}
          />
          <path
            d="M228 460l5 13 14 5-14 4-5 15-4-15-14-4 14-5zM385 492l3 8 8 3-8 3-3 9-3-9-8-3 8-3z"
            fill="#171717"
          />
          <path
            d="M246 439l-15 -8m21 0-10-15m19 10-2-12"
            stroke="#171717"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <Sticker name="Smiley" styleName="faceKey">
        <svg className="smile" viewBox="0 0 100 100" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r="47"
            stroke="#171717"
            strokeWidth="3"
            fill="#ff5938"
          />
          <g fill="#171717">
            <ellipse cx="38" cy="38" rx="5" ry="12" />
            <ellipse cx="62" cy="38" rx="5" ry="12" />
          </g>
          <path
            d="M22 56Q50 98 78 56M18 59l8-6m48 0 8 6"
            stroke="#171717"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </Sticker>
      <Sticker name="Code" styleName="code">
        <CodeXml size="100%" strokeWidth={2.5} />
      </Sticker>
      <Sticker name="That’s me" styleName="note">
        that’s me!
        <svg viewBox="0 0 90 60">
          <path
            d="M4 5Q74 0 52 24T79 48M62 45l19 3-8-17"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </Sticker>
      <StickerHint />
    </div>
  );
}
