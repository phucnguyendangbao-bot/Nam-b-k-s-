import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Scene, type SceneProps } from "./Scene";
import { Finale } from "./Finale";

/**
 * Intro Nam Bộ Ký Sự: sáu cảnh ảnh thật theo sáu chương của câu chuyện, mỗi cảnh một lời dẫn (tên chương trên web),
 * nối nhau bằng nhát hòa tan mềm; cảnh cuối về rạch dừa nước Mỹ Tho với tên web. Ảnh và ghi công lấy từ ảnh
 * đã có giấy phép của site (lib/story.ts và hồ sơ). Nhạc nền tổng hợp bằng code (scripts/music.py).
 */
export const SCENE = 60;
export const FADE = 18;
export const FINALE = 126;
export const TOTAL = 6 * SCENE + FINALE - 6 * FADE; // 378 khung = 12,6 giây ở 30 khung/giây

const scenes: Omit<SceneProps, "len">[] = [
  {
    img: "media/story-cu-lao-dung-nasa-iss.webp", position: "50% 50%", label: "Chương 1 · Nước", line: "Trước hết là nước.",
    credit: "Ảnh: NASA Johnson Space Center, phạm vi công cộng", move: { s: [1.22, 1.04], x: [0, 0], y: [0, 0] },
  },
  {
    img: "media/den-tho-nguyen-huu-canh-btdn.webp", position: "50% 38%", label: "Chương 2 · Dấu vết", line: "Những lớp đất biết kể.",
    credit: "Ảnh: Bùi Thụy Đào Nguyên, CC BY-SA 3.0", move: { s: [1, 1.06], x: [0, 0], y: [0, 0] }, mode: "frame",
  },
  {
    img: "media/story-cho-noi-cai-rang-astesana.webp", position: "50% 70%", label: "Chương 3 · Bến sông", line: "Đời sống họp lại bên bến.",
    credit: "Ảnh: Jean-Marc Astesana, CC BY-SA 2.0", move: { s: [1.1, 1.1], x: [2.5, -2.5], y: [0, 0] },
  },
  {
    img: "media/binh-thuy-house-daae-original.jpg", position: "50% 55%", label: "Chương 4 · Nếp nhà", line: "Từ bậc thềm vào gian nhà.",
    credit: "Ảnh: Daaé, phạm vi công cộng", move: { s: [1.22, 1.05], x: [0, 0], y: [0, 0] },
  },
  {
    img: "media/story-chua-doi-soc-trang-mai-lan.webp", position: "45% 50%", label: "Chương 5 · Mùa hội", line: "Khi các cộng đồng gặp nhau.",
    credit: "Ảnh: Mai Lan, CC BY-SA 2.0", move: { s: [1.1, 1.1], x: [-2.5, 2.5], y: [0, 0] },
  },
  {
    img: "media/tuc-ngu-huynh-tinh-cua-trang-6.jpg", position: "50% 0%", label: "Chương 6 · Tiếng nói", line: "Lời xưa còn trong lời nay.",
    credit: "Huỳnh Tịnh Của, 1897; bản quét Thư viện Quốc gia Việt Nam, phạm vi công cộng", move: { s: [1, 1.04], x: [0, 0], y: [0, 0] }, mode: "page",
  },
];

/** Hai dải đen trên dưới (khung điện ảnh) mở ra khi tới cảnh cuối. Chỉ ở khung ngang. */
const Bars: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (height > width) return null;
  const finaleAt = 6 * (SCENE - FADE);
  const h = interpolate(f, [finaleAt - 6, finaleAt + 24], [height * 0.11, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#04070c" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#04070c" }} />
    </AbsoluteFill>
  );
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#04070c" }}>
      <AbsoluteFill style={{ opacity: interpolate(f, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <TransitionSeries>
          {scenes.map((s) => (
            <React.Fragment key={s.img}>
              <TransitionSeries.Sequence name={s.label} durationInFrames={SCENE}>
                <Scene {...s} len={SCENE} />
              </TransitionSeries.Sequence>
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: FADE, easing: Easing.bezier(0.45, 0, 0.55, 1) })}
              />
            </React.Fragment>
          ))}
          <TransitionSeries.Sequence name="Nam Bộ Ký Sự" durationInFrames={FINALE}>
            <Finale len={FINALE} credit="Ảnh: Esin Üstün, CC BY 2.0" />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </AbsoluteFill>
      <Bars />
      <Audio src={staticFile("music.wav")} />
    </AbsoluteFill>
  );
};
