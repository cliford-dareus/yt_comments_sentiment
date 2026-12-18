"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  MessageSquareText,
  Pause,
  Play,
  Reply,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createShowcaseRig, ShowcaseRig } from "./showcase-rig";
import {
  SHOWCASE_CHAPTERS,
  SHOWCASE_COMMENTS,
  ShowcaseChapterId,
  WORKFLOW_NODES,
} from "./types";

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    return /swiftshader|llvmpipe|software|subzero|lavapipe/i.test(renderer);
  } catch {
    return false;
  }
}

const NODE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  brief: Sparkles,
  clusters: Layers,
  replies: Reply,
  chat: MessageSquareText,
  health: Activity,
};

type InspectorTab = "structured" | "brief" | "json";
type TriageFilter = "all" | "Needs reply" | "Resolved";

interface HubAnchors {
  cx: number;
  cy: number;
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  bx: number;
  by: number;
}

const DEFAULT_ANCHORS: HubAnchors = {
  cx: 50,
  cy: 56,
  lx: 36,
  ly: 56,
  rx: 64,
  ry: 56,
  bx: 50,
  by: 64,
};

export function ShowcaseViewport() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<ShowcaseRig | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const [chapterIndex, setChapterIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeCommentIdx, setActiveCommentIdx] = useState(0);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("structured");
  const [triageFilter, setTriageFilter] = useState<TriageFilter>("all");
  const [selectedTriageId, setSelectedTriageId] = useState<string>("c2");
  const [hubAnchors, setHubAnchors] = useState<HubAnchors>(DEFAULT_ANCHORS);

  const chapter = SHOWCASE_CHAPTERS[chapterIndex];
  const chapterId: ShowcaseChapterId = chapter.id;
  const activeComment = SHOWCASE_COMMENTS[activeCommentIdx] ?? SHOWCASE_COMMENTS[0];

  const chapterIdRef = useRef<ShowcaseChapterId>(chapterId);
  chapterIdRef.current = chapterId;

  const filteredTriage = useMemo(() => {
    if (triageFilter === "all") return SHOWCASE_COMMENTS.slice(0, 5);
    return SHOWCASE_COMMENTS.filter((c) => c.status === triageFilter).slice(0, 5);
  }, [triageFilter]);

  const selectChapter = useCallback((index: number, pauseAuto = true) => {
    const safeIdx =
      ((index % SHOWCASE_CHAPTERS.length) + SHOWCASE_CHAPTERS.length) %
      SHOWCASE_CHAPTERS.length;
    setChapterIndex(safeIdx);
    rigRef.current?.setChapter(SHOWCASE_CHAPTERS[safeIdx].id);
    if (pauseAuto) setAutoPlay(false);
  }, []);

  const stepChapter = useCallback((delta: number) => {
    setChapterIndex((prev) => {
      const next =
        ((prev + delta) % SHOWCASE_CHAPTERS.length + SHOWCASE_CHAPTERS.length) %
        SHOWCASE_CHAPTERS.length;
      rigRef.current?.setChapter(SHOWCASE_CHAPTERS[next].id);
      return next;
    });
    setAutoPlay(false);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setAutoPlay(false);
    }
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setChapterIndex((prev) => {
        const next = (prev + 1) % SHOWCASE_CHAPTERS.length;
        rigRef.current?.setChapter(SHOWCASE_CHAPTERS[next].id);
        return next;
      });
    }, 6800);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  useEffect(() => {
    const container = canvasMountRef.current;
    const stageEl = stageRef.current;
    if (!container || !stageEl) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.innerHTML = "";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0D0F16");

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 0.04, width < 640 ? 11.2 : 8.55);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Precision dark-studio lighting rig: crisp cool key + vermilion rim + soft sky bounce
    const hemiLight = new THREE.HemisphereLight("#E2E8F0", "#181C28", 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#FFF8F2", 1.85);
    keyLight.position.set(4.5, 6.2, 6.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.bias = -0.0006;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#FF684A", 0.95);
    rimLight.position.set(-4.8, 2.2, -3.2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight("#93C5FD", 0.58);
    fillLight.position.set(-4.0, -1.2, 5.2);
    scene.add(fillLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const rig = createShowcaseRig(maxAniso);
    rig.setChapter(chapterIdRef.current);
    scene.add(rig.root);
    rigRef.current = rig;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    stageEl.addEventListener("pointermove", handlePointerMove, { passive: true });
    stageEl.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    const handleResize = () => {
      if (!renderer || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 11.4 : w < 960 ? 9.6 : 8.55;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let inView = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(stageEl);

    let tabVisible = !document.hidden;
    const handleVisibility = () => {
      tabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    let rafId = 0;
    let fenceTimer = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastReportedComment = -1;
    let lastAnchorUpdate = 0;

    const outC = { x: 50, y: 56 };
    const outL = { x: 36, y: 56 };
    const outR = { x: 64, y: 56 };
    const outB = { x: 50, y: 64 };

    function afterSoftwareDraw(cb: () => void) {
      const gl2 = gl as WebGL2RenderingContext;
      if (typeof gl2.fenceSync === "function") {
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl2.deleteSync(sync);
            return;
          }
          const status = sync
            ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS)
            : gl2.SIGNALED;
          if (status === gl2.SIGNALED) {
            if (sync) gl2.deleteSync(sync);
            fenceTimer = window.setTimeout(cb, 80);
          } else {
            fenceTimer = window.setTimeout(poll, 16);
          }
        };
        fenceTimer = window.setTimeout(poll, 16);
      } else {
        fenceTimer = window.setTimeout(cb, 120);
      }
    }

    function tick(now: number) {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (inView && tabVisible && !contextLost && renderer) {
        elapsed += dt;
        const result = rig.update(dt, elapsed, pointerX, pointerY, reducedMotion);

        if (result.activeCommentIndex !== lastReportedComment) {
          lastReportedComment = result.activeCommentIndex;
          setActiveCommentIdx(result.activeCommentIndex);
        }

        renderer.render(scene, camera);

        if (chapterIdRef.current === "workflow" && now - lastAnchorUpdate > 85) {
          lastAnchorUpdate = now;
          rig.getHubBoundsNDC(camera, outC, outL, outR, outB);
          setHubAnchors({
            cx: outC.x,
            cy: outC.y,
            lx: outL.x,
            ly: outL.y,
            rx: outR.x,
            ry: outR.y,
            bx: outB.x,
            by: outB.y,
          });
        }
      }

      if (isSoftwareGl) {
        afterSoftwareDraw(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fenceTimer);
      stageEl.removeEventListener("pointermove", handlePointerMove);
      stageEl.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      rig.dispose();
      envTarget.dispose();
      renderer?.dispose();
      rigRef.current = null;
      cameraRef.current = null;
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepChapter(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepChapter(-1);
    }
  };

  const progressPct = ((chapterIndex + 1) / SHOWCASE_CHAPTERS.length) * 100;

  const workflowPaths = useMemo(() => {
    return WORKFLOW_NODES.map((node) => {
      const targetX =
        node.anchorSide === "left"
          ? node.leftPct
          : node.anchorSide === "right"
            ? node.leftPct + 18
            : node.leftPct + 9;
      const targetY =
        node.anchorSide === "top" ? node.topPct : node.topPct + 4.5;

      const startX =
        node.anchorSide === "left"
          ? hubAnchors.rx
          : node.anchorSide === "right"
            ? hubAnchors.lx
            : hubAnchors.bx;
      const startY =
        node.anchorSide === "top" ? hubAnchors.by : hubAnchors.cy;

      const midX = (startX + targetX) * 0.5;
      const d =
        node.anchorSide === "top"
          ? `M ${startX.toFixed(2)} ${startY.toFixed(2)} C ${startX.toFixed(2)} ${(startY + 9).toFixed(2)}, ${targetX.toFixed(2)} ${(targetY - 9).toFixed(2)}, ${targetX.toFixed(2)} ${targetY.toFixed(2)}`
          : `M ${startX.toFixed(2)} ${startY.toFixed(2)} C ${midX.toFixed(2)} ${startY.toFixed(2)}, ${midX.toFixed(2)} ${targetY.toFixed(2)}, ${targetX.toFixed(2)} ${targetY.toFixed(2)}`;

      return {
        id: node.id,
        accent: node.accent,
        d,
        sx: startX,
        sy: startY,
        tx: targetX,
        ty: targetY,
      };
    });
  }, [hubAnchors]);

  const activeTriageComment =
    filteredTriage.find((c) => c.id === selectedTriageId) ?? filteredTriage[0];

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Comment.ai interactive 3D product showcase"
      className="relative h-[610px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#0D0F16] shadow-[0_32px_90px_-32px_rgba(0,0,0,0.85)] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5233]/60 sm:h-[650px] lg:h-[700px]"
    >
      {/* Top precision hairline accent */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[1px] bg-gradient-to-r from-transparent via-[#FF5233]/70 to-transparent"
        aria-hidden="true"
      />

      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-0"
        aria-hidden="true"
      />

      {webglUnavailable && (
        <div className="absolute inset-0 z-0 flex items-center justify-end bg-gradient-to-br from-[#0A0B0F] via-[#12151E] to-[#1A1415] pr-10">
          <div className="hidden w-[340px] space-y-3 rounded-2xl border border-white/10 bg-[#FAFBFD] p-5 shadow-2xl md:block">
            {SHOWCASE_COMMENTS.slice(0, 3).map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{c.handle}</span>
                  <span
                    className="font-mono text-[11px] font-semibold"
                    style={{ color: c.sentimentTone }}
                  >
                    {c.sentiment} · {Math.round(c.confidence * 100)}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {c.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Right-edge vertical progress rail */}
      <div
        className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 sm:flex"
        aria-label="Showcase progress"
      >
        <div className="relative h-40 w-[3px] overflow-hidden rounded-full bg-white/15">
          <div
            className="absolute left-0 top-0 w-full rounded-full bg-[#FF5233] transition-all duration-500 ease-out"
            style={{ height: `${progressPct}%` }}
          />
        </div>
        <span className="font-mono text-[10px] font-semibold tabular-nums text-slate-400">
          {chapter.index}
        </span>
      </div>

      {/* Chapter DOM overlays (solid high-contrast dark panels, zero backdrop-blur) */}
      <div className="pointer-events-none relative z-20 h-full w-full pb-16">
        {chapterId === "overview" && (
          <div className="flex h-full flex-col justify-between p-6 sm:p-10 lg:p-12">
            <div className="grid h-full grid-cols-1 items-center lg:grid-cols-12">
              <div className="pointer-events-auto max-w-lg lg:col-span-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
                  {chapter.kicker}
                </p>
                <h1 className="mt-3 text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[58px]">
                  {chapter.headlinePrimary}
                  <span className="block text-slate-500">
                    {chapter.headlineSecondary}
                  </span>
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
                  {chapter.description}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button
                    asChild
                    size="lg"
                    className="h-11 rounded-full bg-[#FF5233] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(255,82,51,0.7)] hover:bg-[#E84122] whitespace-nowrap shrink-0"
                  >
                    <Link href="/auth" className="inline-flex items-center gap-2">
                      Get started free
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-11 rounded-full border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-slate-100 hover:border-white/30 hover:bg-white/[0.08] hover:text-white whitespace-nowrap shrink-0"
                  >
                    <a href="#features">See capabilities</a>
                  </Button>
                </div>
              </div>

              <div className="relative hidden h-full lg:col-span-6 lg:block">
                <div className="absolute right-[9%] top-[18%] rounded-xl border border-white/12 bg-[#12151E]/95 px-3.5 py-2 shadow-xl">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FF5233]">
                    Upper feed
                  </p>
                  <p className="text-xs font-medium text-slate-100">
                    YouTube comments
                  </p>
                </div>
                <div className="absolute right-[5%] bottom-[21%] rounded-xl border border-white/12 bg-[#12151E]/95 px-3.5 py-2 shadow-xl">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#18C98F]">
                    Active thread
                  </p>
                  <p className="text-xs font-medium text-slate-100">
                    {activeComment.handle} · {activeComment.sentiment}
                  </p>
                </div>
              </div>
            </div>

            <div className="pointer-events-auto flex max-w-xl flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-5">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Sample scan
                </p>
                <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">
                  1,248{" "}
                  <span className="text-sm font-medium text-slate-400">
                    comments
                  </span>
                </p>
              </div>

              <div className="min-w-[220px] flex-1">
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span className="font-mono tabular-nums text-[#18C98F]">
                    68% Positive
                  </span>
                  <span className="font-mono tabular-nums text-[#38BDF8]">
                    21% Questions
                  </span>
                  <span className="font-mono tabular-nums text-[#FF5233]">
                    11% Critical
                  </span>
                </div>
                <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-[#18C98F]" style={{ width: "68%" }} />
                  <div className="h-full bg-[#38BDF8]" style={{ width: "21%" }} />
                  <div className="h-full bg-[#FF5233]" style={{ width: "11%" }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {chapterId === "sweep" && (
          <div className="flex h-full flex-col justify-between p-6 sm:p-10 lg:p-12">
            <div className="max-w-sm">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
                {chapter.kicker}
              </p>
              <h2 className="mt-2.5 text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[60px]">
                {chapter.headlinePrimary}
              </h2>
            </div>

            <div className="ml-auto max-w-md text-right">
              <h2 className="text-4xl font-semibold leading-[1.04] tracking-tight text-[#FF5233] sm:text-5xl lg:text-[60px]">
                {chapter.headlineSecondary}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {chapter.description}
              </p>
            </div>
          </div>
        )}

        {chapterId === "extract" && (
          <div className="grid h-full grid-cols-1 items-center gap-6 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="hidden lg:col-span-5 lg:flex lg:h-full lg:flex-col lg:justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
                  Optical parser
                </p>
                <p className="mt-1 text-xs font-medium text-slate-300">
                  Live feed scanning thread{" "}
                  <span className="font-mono font-semibold tabular-nums text-white">
                    {activeComment.handle}
                  </span>
                </p>
              </div>
              <p className="max-w-xs text-xs text-slate-500">
                Every comment is scored for polarity, confidence, theme cluster,
                and reply urgency.
              </p>
            </div>

            <div className="pointer-events-auto lg:col-span-7">
              <div className="mb-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
                  {chapter.kicker}
                </p>
                <h2 className="mt-1.5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                  {chapter.headlinePrimary}{" "}
                  <span className="text-slate-500">
                    {chapter.headlineSecondary}
                  </span>
                </h2>
              </div>

              <div className="overflow-hidden rounded-[22px] border border-white/12 bg-[#12151E]/95 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-5 py-3">
                  <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
                    {(
                      [
                        { id: "structured", label: "Structured" },
                        { id: "brief", label: "Reply draft" },
                        { id: "json", label: "JSON" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setInspectorTab(t.id)}
                        className={`rounded-full px-3.5 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                          inspectorTab === t.id
                            ? "bg-[#FF5233] text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-medium tabular-nums text-slate-400">
                    {activeComment.handle} · {activeComment.timestamp}
                  </span>
                </div>

                <div className="min-h-[250px] p-5">
                  {inspectorTab === "structured" && (
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                          style={{
                            backgroundColor: activeComment.avatarBg,
                            color: activeComment.avatarInk,
                          }}
                        >
                          {activeComment.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-relaxed text-slate-100">
                            “{activeComment.text}”
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {activeComment.summary}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                            Sentiment
                          </p>
                          <p
                            className="mt-1 text-sm font-semibold"
                            style={{ color: activeComment.sentimentTone }}
                          >
                            {activeComment.sentiment}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                            Confidence
                          </p>
                          <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">
                            {Math.round(activeComment.confidence * 100)}%
                          </p>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                            Theme
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {activeComment.category}
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Signal confidence</span>
                          <span className="font-mono font-semibold tabular-nums text-slate-200">
                            {activeComment.likes} likes · {activeComment.suggestedAction}
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.round(activeComment.confidence * 100)}%`,
                              backgroundColor: activeComment.sentimentTone,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {inspectorTab === "brief" && (
                    <div className="space-y-4">
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FF5233]">
                          Recommended action
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {activeComment.suggestedAction}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#FF5233]/25 bg-[#FF5233]/[0.08] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FF8A70]">
                          On-brand reply draft
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-100">
                          {activeComment.draftReply}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Grounded in video: {activeComment.videoTitle}</span>
                        <span className="font-semibold text-slate-200">
                          {activeComment.status}
                        </span>
                      </div>
                    </div>
                  )}

                  {inspectorTab === "json" && (
                    <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#08090D] p-4 font-mono text-xs leading-relaxed text-slate-200">
{`{
  "author": "${activeComment.handle}",
  "sentiment": "${activeComment.sentiment.toLowerCase()}",
  "confidence": ${activeComment.confidence.toFixed(2)},
  "theme": "${activeComment.category}",
  "likes": ${activeComment.likes},
  "status": "${activeComment.status}",
  "action": "${activeComment.suggestedAction}"
}`}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {chapterId === "triage" && (
          <div className="flex h-full flex-col justify-center p-6 sm:p-10 lg:p-12">
            <div className="pointer-events-auto max-w-4xl">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
                    {chapter.kicker}
                  </p>
                  <h2 className="mt-1.5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                    {chapter.headlinePrimary}{" "}
                    <span className="text-slate-500">
                      {chapter.headlineSecondary}
                    </span>
                  </h2>
                </div>

                <div className="flex items-center gap-1 rounded-full border border-white/12 bg-[#12151E]/95 p-1">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "Needs reply", label: "Needs reply" },
                      { id: "Resolved", label: "Resolved" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTriageFilter(f.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                        triageFilter === f.id
                          ? "bg-[#FF5233] text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-[22px] border border-white/12 bg-[#12151E]/95 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-white/[0.03] font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        <th className="px-4 py-2.5">Author</th>
                        <th className="px-4 py-2.5">Comment</th>
                        <th className="hidden px-4 py-2.5 sm:table-cell">Theme</th>
                        <th className="px-4 py-2.5">Tone</th>
                        <th className="px-4 py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredTriage.map((item) => {
                        const isSelected = activeTriageComment?.id === item.id;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setSelectedTriageId(item.id)}
                            className={`cursor-pointer transition ${
                              isSelected
                                ? "bg-[#FF5233]/[0.11]"
                                : "hover:bg-white/[0.03]"
                            }`}
                          >
                            <td className="whitespace-nowrap px-4 py-3 font-medium text-white">
                              {item.handle}
                            </td>
                            <td className="max-w-[280px] truncate px-4 py-3 text-slate-300">
                              {item.text}
                            </td>
                            <td className="hidden whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-400 sm:table-cell">
                              {item.category}
                            </td>
                            <td
                              className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold tabular-nums"
                              style={{ color: item.sentimentTone }}
                            >
                              {item.sentiment} · {Math.round(item.confidence * 100)}%
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold">
                              <span
                                className={
                                  item.status === "Needs reply"
                                    ? "text-[#FF8A70]"
                                    : "text-[#18C98F]"
                                }
                              >
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {activeTriageComment && (
                  <div className="flex flex-col justify-between gap-2 border-t border-white/[0.08] bg-white/[0.025] px-4 py-3 sm:flex-row sm:items-center">
                    <p className="min-w-0 truncate text-xs text-slate-300">
                      <span className="font-semibold text-white">
                        Suggested reply:
                      </span>{" "}
                      “{activeTriageComment.draftReply}”
                    </p>
                    <Link
                      href="/auth"
                      className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#FF5233] hover:text-[#FF785E]"
                    >
                      Open inbox →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {chapterId === "workflow" && (
          <div className="relative h-full w-full p-6 sm:p-10 lg:p-12">
            <div className="relative z-10 max-w-sm">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
                {chapter.kicker}
              </p>
              <h2 className="mt-2 text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl">
                {chapter.headlinePrimary}{" "}
                <span className="block text-slate-500">
                  {chapter.headlineSecondary}
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {chapter.description}
              </p>
            </div>

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
              aria-hidden="true"
            >
              {workflowPaths.map((p) => (
                <g key={p.id}>
                  <path
                    d={p.d}
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="0.34"
                    strokeDasharray="1.1 0.9"
                  />
                  <path
                    d={p.d}
                    fill="none"
                    stroke={p.accent}
                    strokeWidth="0.38"
                    strokeOpacity="0.82"
                  />
                  <circle cx={p.sx} cy={p.sy} r="0.65" fill={p.accent} />
                  <circle cx={p.tx} cy={p.ty} r="0.65" fill={p.accent} />
                </g>
              ))}
            </svg>

            <div className="hidden md:block">
              {WORKFLOW_NODES.map((node) => {
                const Icon = NODE_ICONS[node.id] ?? Sparkles;
                return (
                  <div
                    key={node.id}
                    className="pointer-events-auto absolute flex items-center gap-3 rounded-2xl border border-white/12 bg-[#12151E]/95 px-3.5 py-2.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)] transition hover:-translate-y-0.5 hover:border-white/30"
                    style={{ left: `${node.leftPct}%`, top: `${node.topPct}%` }}
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: node.softBg, color: node.accent }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="leading-tight">
                      <p className="whitespace-nowrap text-xs font-semibold text-white">
                        {node.label}
                      </p>
                      <p className="whitespace-nowrap text-[11px] text-slate-400">
                        {node.meta}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pointer-events-auto mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 md:hidden">
              {WORKFLOW_NODES.map((node) => {
                const Icon = NODE_ICONS[node.id] ?? Sparkles;
                return (
                  <div
                    key={node.id}
                    className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#12151E]/95 px-3 py-2"
                  >
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: node.softBg, color: node.accent }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {node.label}
                      </p>
                      <p className="text-[10px] text-slate-400">{node.meta}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom single-line chapter navigation bar */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0B0D13]/95 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SHOWCASE_CHAPTERS.map((item, idx) => {
            const isActive = idx === chapterIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectChapter(idx, true)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#FF5233] text-white"
                    : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    isActive ? "text-orange-100" : "text-slate-500"
                  }`}
                >
                  {item.index}
                </span>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? "Pause tour" : "Play tour"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
          >
            {autoPlay ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => stepChapter(-1)}
            aria-label="Previous chapter"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => stepChapter(1)}
            aria-label="Next chapter"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
