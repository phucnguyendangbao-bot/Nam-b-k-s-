import React from "react";
import { Composition } from "remotion";
import { Intro, TOTAL } from "./Intro";
import { fontsReady } from "./fonts";

// Đợi phông chữ trước khi vẽ khung đầu (Remotion chờ các promise nạp phông tự động qua delayRender trong loadFont).
void fontsReady;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Intro" component={Intro} width={1920} height={1080} fps={30} durationInFrames={TOTAL} />
    <Composition id="IntroPortrait" component={Intro} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
  </>
);
