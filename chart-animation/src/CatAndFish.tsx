import { CalculateMetadataFunction, Composition, Easing, interpolate, useCurrentFrame } from "remotion";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => ({});

export const CatAndFishComposition = () => (
  <Composition
    id="CatAndFish"
    component={CatAndFish}
    durationInFrames={150}
    fps={30}
    width={1280}
    height={720}
    calculateMetadata={calculateMetadata}
  />
);

export const CatAndFish: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const fishX = interpolate(frame, [0, 48, 76, 104, 150], [1120, 666, 650, 650, 1120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const fishOpacity = interpolate(frame, [0, 18, 55, 67, 74, 150], [1, 1, 1, 0, 0, 0], {
    extrapolateRight: "clamp",
  });
  const headTilt = interpolate(frame, [0, 45, 55, 68, 78, 150], [0, 0, -7, 8, 0, 0], {
    extrapolateRight: "clamp",
  });
  const chew = frame > 78 && frame < 125 ? Math.sin(frame * 1.1) * 3 : 0;
  const tailWag = Math.sin(frame / 8) * 9;
  const blink = frame % 73 > 68 && frame % 73 < 72;
  const fishEaten = frame >= 68;
  const fishBob = Math.sin(frame / 6) * 8;

  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wall" x2="0" y2="1">
          <stop stopColor="#f8e8d4" />
          <stop offset="1" stopColor="#f3d4b8" />
        </linearGradient>
        <linearGradient id="fur" x2=".85" y2="1">
          <stop stopColor="#fff3d9" />
          <stop offset="1" stopColor="#e7b878" />
        </linearGradient>
        <linearGradient id="fish" x2="1" y2="1">
          <stop stopColor="#ffbf62" />
          <stop offset="1" stopColor="#f07847" />
        </linearGradient>
        <filter id="shadow" x="-.2" y="-.3" width="1.4" height="1.7">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      <rect width="1280" height="720" fill="url(#wall)" />
      <circle cx="1080" cy="112" r="54" fill="#ffd88f" opacity=".55" />
      <rect y="520" width="1280" height="200" fill="#c68f61" />
      <path d="M0 538H1280" stroke="#a9724e" strokeWidth="7" opacity=".6" />
      <path d="M155 720V540M625 720V540M1040 720V540" stroke="#ad7955" strokeWidth="3" opacity=".35" />
      <ellipse cx="560" cy="641" rx="310" ry="34" fill="#795b49" opacity=".22" filter="url(#shadow)" />
      <ellipse cx="560" cy="638" rx="280" ry="22" fill="#fff1d8" opacity=".35" />

      <g transform={`translate(${fishX} ${463 + fishBob})`} opacity={fishOpacity}>
        <path d="M-10 0Q-33-29-59-26Q-45 0-59 26Q-31 27-10 0Z" fill="#ed8651" />
        <ellipse rx="51" ry="30" fill="url(#fish)" />
        <path d="M-5-25Q14-47 31-42L24-19M-5 25Q13 43 31 42L24 18" fill="#f7a452" />
        <path d="M-10-5Q1-17 12-5Q1 5-10-5Z" fill="#ffd98e" opacity=".9" />
        <circle cx="28" cy="-7" r="4.5" fill="#342a27" />
        <circle cx="29.5" cy="-8.5" r="1.4" fill="white" />
        <path d="M46 2l9 4-9 4" fill="none" stroke="#9d503a" strokeWidth="2" strokeLinecap="round" />
        <path d="M-42-17l-8-15m-2 37-8 14" stroke="#ffe1a3" strokeWidth="2" opacity=".7" />
      </g>

      <g transform={`translate(0 ${-Math.abs(Math.sin(frame / 18)) * 7})`}>
        <path d={`M790 601C900 582 ${900 + tailWag} 474 ${832 + tailWag} 487C792 495 807 550 854 536`} fill="none" stroke="#dfa968" strokeWidth="43" strokeLinecap="round" />
        <path d={`M790 594C885 576 ${887 + tailWag} 487 ${839 + tailWag} 492`} fill="none" stroke="#fff0d6" strokeWidth="24" strokeLinecap="round" />

        <ellipse cx="564" cy="592" rx="234" ry="112" fill="url(#fur)" />
        <path d="M362 584Q385 507 449 527Q485 542 458 581Q426 617 362 584Z" fill="#d49a5d" opacity=".85" />
        <path d="M474 661q-13-35 18-41q39 2 43 42M632 662q-5-39 28-42q39 7 35 43" fill="#f6dfbd" />
        <path d="M491 658q13-12 25 0m145 0q13-12 26 0" fill="none" stroke="#be8860" strokeWidth="4" strokeLinecap="round" />

        <g transform={`translate(0 ${chew})`}>
          <g transform={`rotate(${headTilt} 570 415)`}>
            <path d="M405 326Q383 196 424 210Q475 221 497 283Z" fill="url(#fur)" stroke="#c8945a" strokeWidth="7" />
            <path d="M420 278Q414 235 429 239Q451 248 466 284Z" fill="#e99e91" />
            <path d="M621 282Q654 205 694 214Q728 221 690 340Z" fill="url(#fur)" stroke="#c8945a" strokeWidth="7" />
            <path d="M656 278Q676 238 692 244Q700 252 680 292Z" fill="#e99e91" />

            <ellipse cx="559" cy="409" rx="169" ry="139" fill="url(#fur)" stroke="#c8945a" strokeWidth="7" />
            <path d="M475 307Q503 326 518 374Q473 355 440 376Q443 331 475 307Z" fill="#ce9255" />
            <path d="M630 305Q601 326 592 374Q637 353 669 375Q665 332 630 305Z" fill="#ce9255" />
            <path d="M541 312l19-23 19 23" fill="#fff4db" opacity=".8" />

            {fishEaten ? (
              <g fill="none" stroke="#513b33" strokeWidth="5" strokeLinecap="round">
                <path d={blink ? "M477 400q18 3 30 0" : "M478 398q12 18 25 0"} />
                <path d={blink ? "M612 400q18 3 30 0" : "M614 398q12 18 25 0"} />
              </g>
            ) : (
              <g fill="#44332d">
                <ellipse cx="493" cy="397" rx="12" ry="17" />
                <ellipse cx="623" cy="397" rx="12" ry="17" />
                <circle cx="497" cy="391" r="4" fill="white" />
                <circle cx="627" cy="391" r="4" fill="white" />
              </g>
            )}
            <ellipse cx="559" cy="435" rx="10" ry="7" fill="#bb7568" />
            <path d="M559 442q-14 16-28 0m28 0q14 16 28 0" fill="none" stroke="#775146" strokeWidth="4" strokeLinecap="round" />
            <path d="M446 438l-43-6m45 18-44 8m271-20 43-6m-45 18 44 8" stroke="#a97b5b" strokeWidth="3" strokeLinecap="round" />
            {fishEaten && frame < 112 && <path d="M553 457q6 10 12 0" fill="#e88d86" stroke="#c86e6c" strokeWidth="2" />}
          </g>
        </g>
      </g>

      {fishEaten && frame < 105 && (
        <g fill="#fff8e8" opacity={interpolate(frame, [78, 100, 105], [0, 1, 0], { extrapolateRight: "clamp" })}>
          <path d="M699 337q10-18 20 0q-10 19-20 0Z" />
          <path d="M736 365q8-14 16 0q-8 15-16 0Z" />
          <path d="M706 393q6-11 12 0q-6 12-12 0Z" />
        </g>
      )}

      <g fontFamily="Arial, sans-serif">
        <text x="84" y="104" fill="#a26d48" fontSize="17" fontWeight="700" letterSpacing="5">A LITTLE TREAT</text>
        <text x="82" y="157" fill="#583f35" fontSize="38" fontWeight="700">Fish for me?</text>
        <path d="M86 180h68" stroke="#e2a461" strokeWidth="5" strokeLinecap="round" />
        <text x="1170" y="655" fill="#815e48" fontSize="16" textAnchor="end" letterSpacing="3">NOM NOM ♡</text>
      </g>
    </svg>
  );
};
