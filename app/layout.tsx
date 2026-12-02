import type { Metadata, Viewport } from "next";
import "./design/fonts.css";
import "./design/tokens.css";
import "./design/base.css";
import "./design/components.css";
import "./design/chrome.css";
import "./design/home.css";
import "./design/content.css";
import "./design/map.css";
import "./design/festivals.css";
import "./design/story.css";
import "./design/narrative.css";
import "./design/heritage.css";
import "./design/motion.css";
import "./tour.css";
import "./design/journey.css";
import "./design/scenes.css";
import "./design/flow.css";
import "./design/backdrop.css";
import "./design/scroll.css";
import "./design/type.css";
import "./design/atlas.css";
import { Backdrop } from '@/components/interactive/backdrop';
import { Header,Footer } from '@/components/site';
import { ensureSeed,viewer,publicContents } from '@/lib/static-data';
import { siteUrl } from '@/lib/site-url';
import { CommandPalette } from '@/components/interactive/command-palette';
import { RevealObserver } from '@/components/interactive/reveal';
import { PageTransitions } from '@/components/interactive/page-transitions';
import { NarrativeMotion } from '@/components/interactive/narrative-motion';
import { ImageFade } from '@/components/interactive/image-fade';
import { Intro, INTRO_GATE } from '@/components/interactive/intro';

export const metadata: Metadata = {
  metadataBase:new URL(siteUrl),
  title:{default:'Nam Bộ Ký Sự — Hành trình qua miền di sản',template:'%s | Nam Bộ Ký Sự'},
  description:'Khám phá văn hóa, địa danh và ký ức Nam Bộ qua những hồ sơ có nguồn tư liệu và trạng thái kiểm chứng rõ ràng.',
  openGraph:{type:'website',locale:'vi_VN',title:'Nam Bộ Ký Sự',description:'Một vùng đất — Ngàn câu chuyện — Muôn hành trình.'},
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export const viewport: Viewport = { themeColor: '#FFFFFF', width: 'device-width', initialScale: 1 };
export const dynamic='force-dynamic';
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user=null;let unavailable=false;let total=0;
  try{await ensureSeed();user=await viewer();total=(await publicContents()).length;}catch{unavailable=true;}
  const structuredData=JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Nam Bộ Ký Sự',url:siteUrl,inLanguage:'vi',description:'Thư viện văn hóa có nguồn tư liệu và trạng thái kiểm chứng.'}).replace(/</g,'\\u003c');
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        {/* Quyết định có chiếu màn mở đầu hay không trước khi trang vẽ (chỉ trang chủ, lần đầu mỗi phiên). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
        {/* Bật chuyển trang ngay từ dòng đầu của <head>, trước mọi stylesheet, để trang mới luôn nhận chuyển cảnh. */}
        <style>{"@view-transition{navigation:auto}@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}"}</style>
        <link rel="preload" href="/fonts/be-vietnam-pro-latin-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/be-vietnam-pro-vietnamese-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/be-vietnam-pro-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Tiêu đề trang (Charm 700) nằm trong màn đầu ở mọi trang: nạp sớm để chữ không nhảy khi phông về muộn. */}
        <link rel="preload" href="/fonts/playfair-display-latin-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/playfair-display-vietnamese-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body><Backdrop/><Intro total={total}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData}}/><Header user={user}/>{unavailable&&<p className="notice error">Cơ sở dữ liệu chưa sẵn sàng. Vui lòng kiểm tra kết nối và migrations.</p>}{children}<Footer user={user}/><CommandPalette/><RevealObserver/><NarrativeMotion/><PageTransitions/><ImageFade/></body>
    </html>
  );
}
