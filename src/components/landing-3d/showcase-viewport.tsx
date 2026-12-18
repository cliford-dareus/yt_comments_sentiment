"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import {
  applyFinishPreset,
  buildShowcaseMaterials,
  disposeShowcaseMaterials,
  type ShowcaseMaterialSet,
} from "./materials";
import { buildSentimentShowcase } from "./scene-models";
import {
  FINISH_PRESETS,
  MODE_METADATA,
  type FinishPreset,
  type InspectablePart,
  type ShowcaseMode,
} from "./types";

const _targetCameraPos = new THREE.Vector3();
const _targetOrbitLook = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

const SW_GL_RE =
  /swiftshader|llvmpipe|software|mesa offscreen|angle.*swiftshader/i;

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement("canvas");
    const gl =
      probeCanvas.getContext("webgl2") ||
      probeCanvas.getContext("webgl") ||
      (probeCanvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return true;

    let rendererStr = "";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? "");
    }
    if (!rendererStr) {
      rendererStr = String(gl.getParameter(gl.RENDERER) ?? "");
    }
    const loseExt = gl.getExtension("WEBGL_lose_context");
    if (loseExt) {
      loseExt.loseContext();
    }
    return SW_GL_RE.test(rendererStr);
  } catch {
    return true;
  }
}

export function ShowcaseViewport() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<ShowcaseMode>("core");
  const [finish, setFinish] = useState<FinishPreset>("studio");
  const [explode, setExplode] = useState<number>(0);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [hoveredPart, setHoveredPart] = useState<InspectablePart | null>(null);
  const [selectedPart, setSelectedPart] = useState<InspectablePart | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const modeRef = useRef<ShowcaseMode>(mode);
  const explodeRef = useRef<number>(explode);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const cameraAnimatingRef = useRef<boolean>(false);
  const desiredCamPosRef = useRef<[number, number, number]>(
    MODE_METADATA.core.cameraPos
  );
  const desiredTargetRef = useRef<[number, number, number]>(
    MODE_METADATA.core.target
  );
  const isFirstModeEffectRef = useRef<boolean>(true);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const materialsRef = useRef<ShowcaseMaterialSet | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    const preset = MODE_METADATA[mode];
    desiredCamPosRef.current = preset.cameraPos;
    desiredTargetRef.current = preset.target;
    if (isFirstModeEffectRef.current) {
      isFirstModeEffectRef.current = false;
      return;
    }
    cameraAnimatingRef.current = true;
  }, [mode]);

  useEffect(() => {
    explodeRef.current = explode;
  }, [explode]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    if (materialsRef.current) {
      applyFinishPreset(materialsRef.current, finish);
    }
    if (sceneRef.current) {
      const hex = FINISH_PRESETS[finish].horizonHex;
      sceneRef.current.background = new THREE.Color(hex);
      sceneRef.current.fog = new THREE.FogExp2(hex, 0.026);
    }
  }, [finish]);

  const handleResetView = useCallback(() => {
    setSelectedPart(null);
    setExplode(0);
    setMode("core");
    desiredCamPosRef.current = MODE_METADATA.core.cameraPos;
    desiredTargetRef.current = MODE_METADATA.core.target;
    cameraAnimatingRef.current = true;
    setAutoOrbit(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "h" || e.key === "H") {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setAutoOrbit(false);
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? "low-power" : "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const maxPixelRatio = isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxPixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "pan-y";

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const width = Math.max(mount.clientWidth, 320);
    const height = Math.max(mount.clientHeight, 320);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    const initialHorizon = FINISH_PRESETS.studio.horizonHex;
    scene.background = new THREE.Color(initialHorizon);
    scene.fog = new THREE.FogExp2(initialHorizon, 0.026);
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight("#E0E7FF", "#CBD5E1", 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#FFF7ED", 2.05);
    keyLight.position.set(4.5, 6.8, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#A78BFA", 1.15);
    rimLight.position.set(-4.8, 3.6, -4.4);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxTop = new THREE.RectAreaLight("#FFFFFF", 2.2, 5.2, 5.2);
      softboxTop.position.set(0, 6.4, 0.4);
      softboxTop.lookAt(0, 1.3, 0);
      scene.add(softboxTop);

      const softboxSide = new THREE.RectAreaLight("#38BDF8", 1.35, 3.6, 2.4);
      softboxSide.position.set(-5.2, 2.4, 2.8);
      softboxSide.lookAt(0, 1.4, 0);
      scene.add(softboxSide);
    }

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(...MODE_METADATA.core.cameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...MODE_METADATA.core.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 4.2;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotateSpeed = 0.72;
    controls.update();

    const handleControlStart = () => {
      cameraAnimatingRef.current = false;
    };
    controls.addEventListener("start", handleControlStart);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const materials = buildShowcaseMaterials(isSoftwareGl, maxAniso);
    materialsRef.current = materials;
    applyFinishPreset(materials, "studio");

    const rig = buildSentimentShowcase(materials);
    scene.add(rig.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 280);
      const h = Math.max(Math.round(entry.contentRect.height), 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(mount);

    let lastRaycastMs = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const pickPart = (clientX: number, clientY: number): InspectablePart | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(rig.interactiveTargets, false);
      if (hits.length === 0) return null;
      const hitObj = hits[0].object;
      return (hitObj.userData?.inspect as InspectablePart | undefined) ?? null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 48) return;
      lastRaycastMs = now;
      const part = pickPart(e.clientX, e.clientY);
      renderer.domElement.style.cursor = part ? "pointer" : "grab";
      setHoveredPart((prev) => (prev?.id === part?.id ? prev : part));
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerUp = (e: PointerEvent) => {
      renderer.domElement.style.cursor = "grab";
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 6) return;
      const part = pickPart(e.clientX, e.clientY);
      if (part) {
        setSelectedPart(part);
        desiredTargetRef.current = part.target;
        desiredCamPosRef.current = part.cameraOffset;
        cameraAnimatingRef.current = true;
      }
    };

    const onPointerLeave = () => {
      setHoveredPart(null);
      renderer.domElement.style.cursor = "grab";
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener(
      "webglcontextrestored",
      onContextRestored
    );

    let isDocumentVisible = !document.hidden;
    let isInViewport = true;

    const onVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(mount);

    let rafId = 0;
    let swTimerId: number | null = null;
    let disposed = false;
    let lastTime: number | null = null;
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync
            ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
            : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            swTimerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            swTimerId = window.setTimeout(cb, 80);
          }
        };
        swTimerId = window.setTimeout(poll, 5);
      } else {
        swTimerId = window.setTimeout(cb, 80);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;

      if (contextLost || !isDocumentVisible || !isInViewport) {
        lastTime = null;
        swTimerId = window.setTimeout(() => {
          if (!disposed) {
            rafId = window.requestAnimationFrame(tick);
          }
        }, 150);
        return;
      }

      const rawDelta =
        lastTime === null
          ? 0
          : Math.max(0, Math.min((now - lastTime) / 1000, 0.08));
      lastTime = now;

      const delta = prefersReducedMotion ? 0.008 : rawDelta;
      if (!prefersReducedMotion) {
        elapsed += delta;
      }

      rig.update(elapsed, delta, explodeRef.current, modeRef.current);

      if (cameraAnimatingRef.current) {
        _targetCameraPos.set(...desiredCamPosRef.current);
        _targetOrbitLook.set(...desiredTargetRef.current);

        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _targetCameraPos.x,
          5.5,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          _targetCameraPos.y,
          5.5,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          _targetCameraPos.z,
          5.5,
          delta
        );

        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          _targetOrbitLook.x,
          6,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          _targetOrbitLook.y,
          6,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          _targetOrbitLook.z,
          6,
          delta
        );

        if (
          camera.position.distanceTo(_targetCameraPos) < 0.03 &&
          controls.target.distanceTo(_targetOrbitLook) < 0.02
        ) {
          cameraAnimatingRef.current = false;
        }
      }

      controls.autoRotate =
        autoOrbitRef.current &&
        !prefersReducedMotion &&
        !cameraAnimatingRef.current;
      controls.update();

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed) {
            rafId = window.requestAnimationFrame(tick);
          }
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (swTimerId !== null) {
        window.clearTimeout(swTimerId);
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controls.removeEventListener("start", handleControlStart);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost
      );
      renderer.domElement.removeEventListener(
        "webglcontextrestored",
        onContextRestored
      );
      controls.dispose();
      rig.dispose();
      disposeShowcaseMaterials(materials);
      envTarget.dispose();
      renderer.dispose();
      sceneRef.current = null;
      materialsRef.current = null;
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeInspector = hoveredPart ?? selectedPart;
  const activeModeInfo = MODE_METADATA[mode];
  const readoutTitle = activeInspector
    ? activeInspector.label
    : activeModeInfo.title;
  const readoutMetric = activeInspector
    ? activeInspector.metric
    : activeModeInfo.metric;
  const readoutSummary = activeInspector
    ? activeInspector.summary
    : activeModeInfo.summary;

  return (
    <div
      ref={containerRef}
      className="relative h-[500px] w-full overflow-hidden rounded-[24px] border border-slate-200/90 bg-[#EDF0F7] shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)] sm:h-[560px] lg:h-[600px]"
    >
      <div
        ref={canvasMountRef}
        className="h-full w-full"
        aria-label="Interactive 3D Comment.ai Sentiment Prism showcase"
      />

      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#EDF0F7] px-6 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7C5CFC]/10 text-[#7C5CFC]">
            <Layers className="h-8 w-8" />
          </div>
          <p className="text-base font-semibold text-slate-900">
            Interactive 3D Sentiment Prism
          </p>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">
            Your browser has hardware-accelerated 3D disabled. Sign in to explore
            live sentiment scoring, theme clusters, and reply triage.
          </p>
        </div>
      )}

      {/* Top-left non-blocking quiet readout (solid translucent surface, NO backdrop-blur) */}
      <div className="pointer-events-none absolute left-4 top-4 right-4 flex items-start justify-between gap-4 sm:left-5 sm:top-5">
        <div className="max-w-sm rounded-2xl border border-slate-200/90 bg-[#FFFFFF]/[0.94] px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="text-[#7C5CFC]">
              {activeInspector ? activeInspector.category : activeModeInfo.label}
            </span>
            <span>·</span>
            <span className="font-mono tabular-nums text-slate-700">
              {readoutMetric}
            </span>
          </div>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">
            {readoutTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {readoutSummary}
          </p>
        </div>

        <p className="hidden rounded-xl border border-slate-200/80 bg-[#FFFFFF]/[0.92] px-3 py-1.5 text-xs font-medium text-slate-500 sm:block">
          Drag to orbit · Scroll to zoom · Click a layer to inspect
        </p>
      </div>

      {/* Collapsible bottom control dock (solid surface, zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 z-20 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900 whitespace-nowrap shrink-0"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Hide controls
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Show controls
            </>
          )}
        </button>

        {dockOpen && (
          <div className="w-full rounded-2xl border border-slate-200/90 bg-[#FFFFFF]/[0.96] p-3 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.2)] sm:px-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
                role="tablist"
                aria-label="3D Showcase Layers"
              >
                {(Object.keys(MODE_METADATA) as ShowcaseMode[]).map((key) => {
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedPart(null);
                        setMode(key);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                        active
                          ? "bg-[#7C5CFC] text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {MODE_METADATA[key].label}
                    </button>
                  );
                })}
              </div>

              <label className="flex min-w-[155px] flex-1 items-center gap-2.5 text-xs font-medium text-slate-600 sm:max-w-[210px]">
                <span className="whitespace-nowrap shrink-0">Explode</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explode}
                  onChange={(e) => setExplode(parseFloat(e.target.value))}
                  aria-label="Explode 3D layers"
                  className="h-1.5 w-full cursor-pointer accent-[#7C5CFC]"
                />
                <span className="w-9 text-right font-mono text-[11px] tabular-nums text-slate-500">
                  {Math.round(explode * 100)}%
                </span>
              </label>

              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2 py-1"
                  aria-label="Material finish"
                >
                  {(Object.keys(FINISH_PRESETS) as FinishPreset[]).map(
                    (presetKey) => {
                      const preset = FINISH_PRESETS[presetKey];
                      const active = finish === presetKey;
                      return (
                        <button
                          key={presetKey}
                          type="button"
                          onClick={() => setFinish(presetKey)}
                          title={preset.label}
                          aria-label={preset.label}
                          aria-pressed={active}
                          className={`h-4 w-4 rounded-full border transition ${
                            active
                              ? "scale-110 border-slate-900 ring-2 ring-[#7C5CFC]/40"
                              : "border-slate-300 hover:scale-105"
                          }`}
                          style={{ backgroundColor: preset.swatch }}
                        />
                      );
                    }
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setAutoOrbit((prev) => !prev)}
                  title={autoOrbit ? "Pause rotation" : "Resume rotation"}
                  aria-label={autoOrbit ? "Pause rotation" : "Resume rotation"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 shrink-0"
                >
                  {autoOrbit ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  title="Reset camera and layers"
                  aria-label="Reset camera and layers"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
