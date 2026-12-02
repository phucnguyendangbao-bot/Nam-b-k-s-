import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Move = { s: [number, number]; x: [number, number]; y: [number, number] };

export type SceneProps = {
  img: string;
  position: string;
  label: string;
  line: string;
  credit: string;
  move: Move;
  /** "page": ảnh dọc (trang sách) đặt như tờ giấy trên nền tối, máy lia dọc theo trang. */
  /** "frame": ảnh dọc độ phân giải vừa phải đặt nguyên khung, nền là chính ảnh ấy mờ và tối, để không phải phóng to làm nhòe. */
  mode?: "cover" | "page" | "frame";
  /** Số khung của cảnh (gồm cả phần chồng chuyển cảnh). */
  len: number;
};

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Một cảnh: ảnh thật, máy trôi chậm suốt cảnh; nhãn chương rồi lời dẫn hiện từng chữ. */
export const Scene: React.FC<SceneProps> = ({ img, position, label, line, credit, move, mode = "cover", len }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const sceneLen = len;
  const words = line.split(" ");
  const u = Math.min(width, height) / 1080; // đơn vị theo cạnh ngắn

  return (
    <AbsoluteFill style={{ backgroundColor: "#07101d", overflow: "hidden" }}>
      {mode === "frame" && !portrait ? (
        <AbsoluteFill>
          <Img src={staticFile(img)} style={{ position: "absolute", inset: "-6%", width: "112%", height: "112%", objectFit: "cover", filter: "blur(38px) brightness(.45) saturate(.8)" }} />
          <Img
            src={staticFile(img)}
            style={{
              position: "absolute",
              right: "6%",
              top: "7%",
              height: "86%",
              boxShadow: "0 40px 90px rgba(0,0,0,.55)",
              borderRadius: 6,
              filter: "saturate(0.92) contrast(1.06) sepia(0.06)",
              scale: interpolate(frame, [0, sceneLen], move.s, { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        </AbsoluteFill>
      ) : mode === "cover" || mode === "frame" ? (
        <Img
          src={staticFile(img)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: position,
            filter: "saturate(0.92) contrast(1.06) sepia(0.06)",
            scale: interpolate(frame, [0, sceneLen], move.s, { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(
              frame,
              [0, sceneLen],
              [`${move.x[0]}% ${move.y[0]}%`, `${move.x[1]}% ${move.y[1]}%`],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            ),
          }}
        />
      ) : (
        <AbsoluteFill style={{ background: "radial-gradient(80% 80% at 50% 40%, #2a2218, #0b0a08)" }}>
          <Img
            src={staticFile(img)}
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: portrait ? "88%" : "46%",
              marginLeft: portrait ? "-44%" : "-23%",
              boxShadow: "0 40px 90px rgba(0,0,0,.6)",
              rotate: "-1.2deg",
              filter: "sepia(0.18) contrast(1.05)",
              translate: interpolate(frame, [0, sceneLen], [`0px ${-0.05 * height}px`, `0px ${-0.42 * height}px`], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              scale: interpolate(frame, [0, sceneLen], move.s, { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        </AbsoluteFill>
      )}
      {/* lớp tối để chữ nổi + viền tối kiểu ống kính */}
      <AbsoluteFill
        style={{
          background: portrait
            ? "linear-gradient(180deg, rgba(6,10,18,.35) 0%, rgba(6,10,18,0) 30%, rgba(6,10,18,.1) 50%, rgba(6,10,18,.82) 100%)"
            : "linear-gradient(90deg, rgba(6,10,18,.72) 0%, rgba(6,10,18,.25) 45%, rgba(6,10,18,0) 70%), linear-gradient(0deg, rgba(6,10,18,.55), rgba(6,10,18,0) 40%)",
        }}
      />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${220 * u}px rgba(0,0,0,.55)` }} />

      <div
        style={{
          position: "absolute",
          left: portrait ? 130 * u : 150 * u,
          right: portrait ? 130 * u : undefined,
          bottom: portrait ? 360 * u : 230 * u,
          maxWidth: portrait ? undefined : (mode === "frame" ? 960 : 1560) * u,
          color: "#F6F1E6",
        }}
      >
        <div
          style={{
            fontFamily: "Be Vietnam Pro",
            fontWeight: 700,
            fontSize: 28 * u,
            letterSpacing: "0.04em",
            color: "#F3C969",
            display: "flex",
            alignItems: "center",
            gap: 18 * u,
            opacity: interpolate(frame, [2, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }),
            translate: interpolate(frame, [2, 20], ["0px 14px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease,
            }),
          }}
        >
          <span
            style={{
              display: "inline-block",
              height: 2,
              background: "#F3C969",
              width: interpolate(frame, [2, 24], [0, 64 * u], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }),
            }}
          />
          {label}
        </div>
        <div
          style={{
            fontFamily: "Playfair Display",
            fontWeight: 700,
            fontSize: (portrait ? 86 : mode === "frame" ? 80 : 98) * u,
            lineHeight: 1.12,
            marginTop: 14 * u,
            textShadow: "0 4px 40px rgba(0,0,0,.45)",
          }}
        >
          {words.map((w, i) => (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "0.24em",
                opacity: interpolate(frame, [6 + i * 2.5, 18 + i * 2.5], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: ease,
                }),
                translate: interpolate(frame, [6 + i * 2.5, 22 + i * 2.5], ["0px 26px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: ease,
                }),
                filter: `blur(${interpolate(frame, [6 + i * 2.5, 18 + i * 2.5], [8, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}px)`,
              }}
            >
              {w}
            </span>
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: (portrait ? 130 : 60) * u,
          top: (portrait ? 60 : 150) * u,
          fontFamily: "Be Vietnam Pro",
          fontWeight: 500,
          fontSize: 17 * u,
          color: "rgba(246,241,230,.72)",
          opacity: interpolate(frame, [10, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        {credit}
      </div>
    </AbsoluteFill>
  );
};
