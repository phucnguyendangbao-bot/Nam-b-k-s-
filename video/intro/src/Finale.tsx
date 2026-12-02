import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Cảnh cuối: rạch dừa nước Mỹ Tho — chính ảnh mở đầu trang chủ. Tên “Nam Bộ Ký Sự” viết ra như nét bút,
 * nét vàng kéo dưới, dòng đề từ hiện nối nhau. Những khung cuối gỡ dần lớp tối và chữ, ảnh dừng ở đúng khung
 * và vị trí của ảnh mở đầu trên web (object-position 42% 60%, tỉ lệ 1) để web hòa vào trang chủ không vấp.
 */
export const Finale: React.FC<{ len: number; credit: string }> = ({ len, credit }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const u = Math.min(width, height) / 1080;
  const out = interpolate(f, [len - 34, len - 4], [1, 0], { ...c, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const tags = ["Một vùng đất", "Ngàn câu chuyện", "Muôn hành trình"];

  return (
    <AbsoluteFill style={{ backgroundColor: "#07101d" }}>
      <Img
        src={staticFile("media/story-kenh-my-tho-esin-ustun.webp")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "42% 60%",
          scale: interpolate(f, [0, len - 6], [1.16, 1], { ...c, easing: Easing.bezier(0.33, 0, 0.2, 1) }),
          filter: `saturate(${interpolate(f, [0, len - 30, len - 4], [0.75, 0.85, 1], c)}) sepia(${interpolate(f, [len - 30, len - 4], [0.12, 0], c)})`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: out,
          background:
            "linear-gradient(180deg, rgba(22,15,10,.72) 0%, rgba(22,15,10,.38) 45%, rgba(22,15,10,.7) 100%), radial-gradient(70% 45% at 50% 100%, rgba(243,201,105,.35), rgba(224,90,58,.12) 45%, rgba(0,0,0,0) 75%)",
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out, color: "#F6F1E6" }}>
        <div style={{ position: "relative", textAlign: "center" }}>
          <div
            style={{
              fontFamily: "Playfair Display",
              fontWeight: 700,
              fontSize: (portrait ? 124 : 150) * u,
              lineHeight: 1.1,
              padding: `0 ${0.12 * 150 * u}px ${0.16 * 150 * u}px`,
              textShadow: "0 6px 50px rgba(0,0,0,.5)",
              clipPath: `inset(-30% ${interpolate(f, [12, 62], [100, -6], { ...c, easing: Easing.bezier(0.45, 0.05, 0.2, 1) })}% -40% -6%)`,
              whiteSpace: portrait ? "normal" : "nowrap",
            }}
          >
            Nam Bộ Ký Sự
          </div>
          <div
            style={{
              height: 3 * u,
              margin: "0 auto",
              background: "linear-gradient(90deg, rgba(243,201,105,0), #F3C969 20%, #F3C969 80%, rgba(243,201,105,0))",
              width: `${interpolate(f, [48, 84], [0, 64], { ...c, easing: ease })}%`,
            }}
          />
          <div
            style={{
              marginTop: 30 * u,
              fontFamily: "Be Vietnam Pro",
              fontWeight: 500,
              fontSize: 27 * u,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: `${8 * u}px ${26 * u}px`,
            }}
          >
            {tags.map((t, i) => (
              <span
                key={t}
                style={{
                  opacity: interpolate(f, [66 + i * 7, 86 + i * 7], [0, 1], { ...c, easing: ease }),
                  translate: interpolate(f, [66 + i * 7, 90 + i * 7], ["0px 12px", "0px 0px"], { ...c, easing: ease }),
                }}
              >
                {t}
                {i < tags.length - 1 && <span style={{ marginLeft: 26 * u, color: "#F3C969" }}>·</span>}
              </span>
            ))}
          </div>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          right: (portrait ? 130 : 60) * u,
          top: (portrait ? 60 : 150) * u,
          fontFamily: "Be Vietnam Pro",
          fontWeight: 500,
          fontSize: 17 * u,
          color: "rgba(246,241,230,.72)",
          opacity: out,
        }}
      >
        {credit}
      </div>
    </AbsoluteFill>
  );
};
