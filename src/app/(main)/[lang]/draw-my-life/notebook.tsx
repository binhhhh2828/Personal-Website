"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { StoryChapter } from "@/lib/content/chapters";
import { notebookDrawings } from "@/lib/content/notebook-drawings";
import styles from "./notebook.module.css";

type NotebookCopy = {
  heading: string;
  subtitle: string;
  description: string;
  hint: string;
  chapters: string;
  previous: string;
  next: string;
  play: string;
  pause: string;
};

function Drawing({ id }: { id: string }) {
  const paths = notebookDrawings[id as keyof typeof notebookDrawings] ?? notebookDrawings.now;

  return (
    <svg className={styles.drawing} viewBox="0 0 400 300" aria-hidden="true">
      {paths.map(([path, style], index) => (
        <path
          key={path}
          d={path}
          pathLength={1}
          data-style={style}
          style={{ transitionDelay: `${index * 45}ms` }}
        />
      ))}
    </svg>
  );
}

function Arrow({ previous = false }: { previous?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d={previous ? "m11 4-5 5 5 5" : "m7 4 5 5-5 5"} stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function scrollToChapter(root: HTMLElement, index: number, last: number) {
  const stage = root.firstElementChild as HTMLElement;
  const top = parseFloat(getComputedStyle(stage).top) || 0;
  const travel = root.offsetHeight - stage.offsetHeight;

  window.scrollTo({
    top: window.scrollY + root.getBoundingClientRect().top - top + travel * index / last,
    behavior: "smooth",
  });
}

export function Notebook({ title, copy, chapters }: { title: string; copy: NotebookCopy; chapters: StoryChapter[] }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = chapters.length;

  useEffect(() => {
    const scroller = root.current;
    const sticky = stage.current;
    const clip = viewport.current;
    if (!scroller || !sticky || !clip || last === 0) return;

    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 600px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!scroller.hasAttribute("data-slides")) return;

      const travel = scroller.offsetHeight - sticky.offsetHeight;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const progress = Math.max(0, Math.min(1, (top - scroller.getBoundingClientRect().top) / travel));
      sticky.style.setProperty("--offset", `${-progress * last * clip.getBoundingClientRect().width}px`);
      sticky.style.setProperty("--progress", `${progress * 100}%`);
      setCurrent(Math.round(progress * last));
    };

    const queueUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const syncLayout = () => {
      const enhanced = motion.matches && clip.clientWidth > 0;
      scroller.toggleAttribute("data-slides", enhanced);
      if (!enhanced) setPlaying(false);
      queueUpdate();
    };

    const stop = () => setPlaying(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", syncLayout);
    motion.addEventListener("change", syncLayout);
    syncLayout();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", syncLayout);
      motion.removeEventListener("change", syncLayout);
    };
  }, [last]);

  useEffect(() => {
    if (!playing || !root.current) return;
    const scroller = root.current;
    const timer = window.setTimeout(() => {
      if (current === last) setPlaying(false);
      else scrollToChapter(scroller, current + 1, last);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [current, last, playing]);

  const go = (index: number) => {
    setPlaying(false);
    if (root.current) scrollToChapter(root.current, Math.max(0, Math.min(last, index)), last);
  };
  const chapterTitles = [title, ...chapters.map((chapter) => chapter.title)];

  return (
    <div ref={root} data-sketchbook className={styles.notebook} style={{ "--steps": last + 1 } as CSSProperties}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.toolbar}>
          <p className={styles.counter}>
            {String(current + 1).padStart(2, "0")} / {String(last + 1).padStart(2, "0")}
            <span>{chapterTitles[current]}</span>
          </p>
          <button
            type="button"
            className={styles.play}
            onClick={() => {
              if (playing) {
                setPlaying(false);
                return;
              }
              if (current === last && root.current) scrollToChapter(root.current, 0, last);
              setPlaying(true);
            }}
          >
            <span aria-hidden="true">{playing ? "Ⅱ" : "▸"}</span>
            {playing ? copy.pause : copy.play}
          </button>
        </div>
        <div ref={viewport} className={styles.viewport}>
          <div className={styles.track}>
            <section className={styles.spread} data-drawn={current >= 0} aria-labelledby="notebook-title">
              <Drawing id="cover" />
              <div className={styles.copy}>
                <p className={styles.label}>{title}</p>
                <h1 id="notebook-title">{copy.heading}<em>{copy.subtitle}</em></h1>
                <p className={styles.description}>{copy.description}</p>
                <p className={styles.hint}>{copy.hint} <span aria-hidden="true">↘</span></p>
              </div>
            </section>
            {chapters.map((chapter, index) => (
              <section
                key={chapter.id}
                className={styles.spread}
                data-drawn={current >= index + 1}
                aria-labelledby={`sketch-${chapter.id}`}
              >
                <Drawing id={chapter.id} />
                <div className={styles.copy}>
                  {chapter.eyebrow && <p className={styles.label}>{chapter.eyebrow}</p>}
                  <h2 id={`sketch-${chapter.id}`}>{chapter.title}</h2>
                  <p className={styles.description}>{chapter.summary}</p>
                </div>
              </section>
            ))}
          </div>
        </div>
        <nav
          className={styles.controls}
          aria-label={copy.chapters}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key];
            if (target === undefined) return;
            event.preventDefault();
            go(target);
          }}
        >
          <div className={styles.timeline}>
            <div className={styles.line} aria-hidden="true">
              <div />
              <svg viewBox="0 0 34 34" aria-hidden="true">
                <path d="M2 32 6 22 24 4 30 10 12 28Z" fill="#EADFC3" stroke="#211E1B" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="m20 8 6 6" stroke="#211E1B" strokeWidth="1.6" strokeLinecap="round" />
                <path d="m2 32 4-10 6 6Z" fill="#211E1B" />
              </svg>
            </div>
            {chapterTitles.map((label, index) => (
              <button
                key={index}
                type="button"
                className={styles.dot}
                aria-label={label}
                title={label}
                aria-current={current === index ? "step" : undefined}
                onClick={() => go(index)}
              />
            ))}
          </div>
          <div className={styles.arrows}>
            <button type="button" aria-label={copy.previous} disabled={current === 0} onClick={() => go(current - 1)}>
              <Arrow previous />
            </button>
            <button type="button" aria-label={copy.next} disabled={current === last} onClick={() => go(current + 1)}>
              <Arrow />
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
