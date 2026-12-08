import {
  CalculateMetadataFunction,
  Composition,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => ({});

export const MyComposition = () => (
  <Composition
    id="FiveBarChart"
    component={MyComponent}
    durationInFrames={150}
    fps={30}
    width={1280}
    height={720}
    calculateMetadata={calculateMetadata}
  />
);

export const MyComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const bars = [
    { label: "JAN", value: 42, color: "#55d6be" },
    { label: "FEB", value: 68, color: "#55d6be" },
    { label: "MAR", value: 51, color: "#55d6be" },
    { label: "APR", value: 86, color: "#c3f36b" },
    { label: "MAY", value: 63, color: "#55d6be" },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: "74px 100px",
        boxSizing: "border-box",
        background: "#101411",
        color: "#f1f5ee",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ color: "#c3f36b", fontSize: 16, fontWeight: 700, letterSpacing: 4 }}>
        MONTHLY PERFORMANCE
      </div>
      <div style={{ marginTop: 12, fontSize: 52, fontWeight: 700, letterSpacing: -2 }}>
        Small steps add up.
      </div>
      <div style={{ marginTop: 10, fontSize: 18, color: "#8d978d" }}>
        A five-month snapshot <span style={{ color: "#596359" }}>·</span> Example data
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          height: 340,
          marginTop: 48,
          borderBottom: "1px solid #414b41",
        }}
      >
        {[25, 50, 75, 100].map((tick) => (
          <div
            key={tick}
            style={{
              position: "absolute",
              bottom: `${tick * 2.8}px`,
              left: 0,
              right: 0,
              height: 1,
              background: "#283029",
            }}
          />
        ))}
        {bars.map((bar, index) => {
          const progress = interpolate(frame, [index * 7, index * 7 + 32], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });

          return (
            <div
              key={bar.label}
              style={{
                zIndex: 1,
                width: 126,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              <div
                style={{
                  marginBottom: 12,
                  color: index === 3 ? "#c3f36b" : "#d5ddd2",
                  fontSize: 21,
                  fontWeight: 700,
                  opacity: progress,
                }}
              >
                {Math.round(bar.value * progress)}
              </div>
              <div
                style={{
                  width: 82,
                  height: `${bar.value * 2.8 * progress}px`,
                  minHeight: 2,
                  borderRadius: "8px 8px 0 0",
                  background: `linear-gradient(180deg, ${bar.color}, ${bar.color}a6)`,
                  boxShadow: index === 3 ? "0 0 36px #c3f36b26" : "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: -34,
                  color: "#899389",
                  fontSize: 14,
                  letterSpacing: 2,
                }}
              >
                {bar.label}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginTop: 58,
          color: "#7f8b7f",
          fontSize: 14,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: 8, background: "#c3f36b" }} />
        <span>Peak month: APR</span>
        <span style={{ marginLeft: "auto", letterSpacing: 2 }}>01 — 05 / 05</span>
      </div>
    </div>
  );
};
