import type { Metadata, Viewport } from "next";
import type { MainLocale } from "@/config/i18n";
import { getStoryChapters } from "@/lib/content/chapters";
import { mainMetadata } from "@/lib/seo";
import { Notebook } from "./notebook";

const title = "Draw My Life";

const copy = {
  vi: {
    heading: "Cuộc đời mình,",
    subtitle: "qua vài nét bút.",
    description: "Từ những ngày ở Uông Bí đến lúc học IT ở KMA, đây là vài mẩu chuyện mình muốn giữ lại.",
    hint: "Cuộn để vẽ tiếp",
    chapters: "Các chương",
    previous: "Chương trước",
    next: "Chương sau",
    play: "Tự chạy",
    pause: "Dừng tự chạy",
  },
  en: {
    heading: "My life,",
    subtitle: "in a few pencil strokes.",
    description: "From growing up in Uông Bí to studying IT at KMA, these are a few stories I want to keep.",
    hint: "Scroll to keep drawing",
    chapters: "Chapters",
    previous: "Previous chapter",
    next: "Next chapter",
    play: "Autoplay",
    pause: "Pause autoplay",
  },
  zh: {
    heading: "我的人生，",
    subtitle: "用几笔画下来。",
    description: "从在汪秘长大的日子，到在 KMA 学习信息技术，这些小故事我想留下来。",
    hint: "向下滑动，继续画",
    chapters: "章节",
    previous: "上一章",
    next: "下一章",
    play: "自动播放",
    pause: "暂停播放",
  },
};

export const viewport: Viewport = { themeColor: "#F3EEE4" };

export async function generateMetadata({ params }: PageProps<"/[lang]/draw-my-life">): Promise<Metadata> {
  const lang = (await params).lang as MainLocale;
  return mainMetadata(lang, { title, description: copy[lang].description, path: "/draw-my-life" });
}

export default async function DrawMyLife({ params }: PageProps<"/[lang]/draw-my-life">) {
  const lang = (await params).lang as MainLocale;
  const chapters = getStoryChapters(lang).filter((chapter) => chapter.id !== "hello" && chapter.summary);

  return <Notebook title={title} copy={copy[lang]} chapters={chapters} />;
}
