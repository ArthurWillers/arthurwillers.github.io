/**
 * Shared browser motion runtime for animated SVG icons (zero dependencies).
 *
 * - Pre-rendered static rest pose: icons at rest execute zero JS.
 * - Single shared cached script with delegated pointer/focus listeners.
 * - Color via currentColor / CSS variables (never hardcoded in JS).
 * - Trigger modes via data-icon-trigger="auto|parent|hover|click|none".
 * - Brand/product logos stay strictly static (no motion attrs).
 * - Stateful enter/leave hover by default: springs into a held hover pose on
 *   pointerenter/focusin (~440ms overshoot), holds while hovered, and eases
 *   smoothly back to rest on pointerleave/focusout (~320ms, zero overshoot).
 * - Mid-flight interruption: always retargets from live computed transform/opacity.
 * - One-shot actions reserved for click feedback (draw) or physical oscillation.
 * - Respects prefers-reduced-motion and fine-pointer hover gating.
 */
(() => {
  if (typeof window === "undefined" || window.__iconMotionInit) return;
  window.__iconMotionInit = true;

  const REDUCED = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE_POINTER = () => !window.matchMedia || window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const EASE_ENTER = "cubic-bezier(0.34, 1.56, 0.64, 1)"; // subtle spring overshoot into held hover pose
  const EASE_LEAVE = "cubic-bezier(0.33, 1, 0.68, 1)";    // clean ease-out back to rest, zero overshoot
  const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
  const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

  const STATEFUL_ACTIONS = new Set(["pose", "slide", "open", "rotate", "accent"]);

  function parseParts(svg) {
    try {
      return JSON.parse(svg.getAttribute("data-icon-motion") || "{}");
    } catch (_) {
      return {};
    }
  }

  function applyOrigin(el, origin) {
    el.style.transformBox = "view-box";
    if (origin) {
      const [ox, oy] = String(origin).trim().split(/\s+/);
      el.style.transformOrigin = `${ox}px ${oy}px`;
    } else {
      el.style.transformOrigin = "50% 50%";
    }
  }

  function buildTransform(p) {
    if (!p) return "none";
    const ops = [];
    const x = Number(p.x || 0);
    const y = Number(p.y || 0);
    if (x !== 0 || y !== 0) ops.push(`translate(${x}px, ${y}px)`);
    const angle = Number(p.angle ?? p.r ?? 0);
    if (angle !== 0) ops.push(`rotate(${angle}deg)`);
    const s = p.scale ?? p.s;
    const sx = p.sx ?? s;
    const sy = p.sy ?? s;
    if (sx !== undefined || sy !== undefined) {
      const vx = Number(sx ?? 1);
      const vy = Number(sy ?? 1);
      if (vx !== 1 || vy !== 1) ops.push(`scale(${vx}, ${vy})`);
    }
    return ops.length ? ops.join(" ") : "none";
  }

  function isStateful(action, cfg) {
    if (cfg.oneshot === true) return false;
    if (STATEFUL_ACTIONS.has(action)) return true;
    if (action === "spin" || action === "pulse") return true;
    return false;
  }

  function targetPose(action, cfg) {
    if (action === "open") {
      return {
        x: cfg.x || 0,
        y: cfg.y || 0,
        angle: cfg.angle ?? 14,
        sx: cfg.sx,
        sy: cfg.sy,
        opacity: cfg.opacity,
      };
    }
    if (action === "rotate") {
      return { x: cfg.x || 0, y: cfg.y || 0, angle: cfg.angle ?? 45, scale: cfg.scale, opacity: cfg.opacity };
    }
    if (action === "spin") {
      return { angle: cfg.angle ?? 180 };
    }
    if (action === "pulse") {
      return { scale: cfg.scale ?? 1.08 };
    }
    if (action === "accent") {
      return {
        x: cfg.x || 0,
        y: cfg.y || 0,
        angle: cfg.angle || 0,
        scale: cfg.scale ?? 1,
        opacity: cfg.opacity ?? 1,
      };
    }
    return {
      x: cfg.x || 0,
      y: cfg.y || 0,
      angle: cfg.angle ?? cfg.r ?? 0,
      scale: cfg.scale ?? cfg.s,
      sx: cfg.sx,
      sy: cfg.sy,
      opacity: cfg.opacity ?? cfg.a,
    };
  }

  function restPose(action, cfg) {
    if (cfg.rest && typeof cfg.rest === "object") return cfg.rest;
    if (action === "accent") return { scale: 0.85, opacity: 0.4 };
    return {};
  }

  function sampleImpulse(steps, hz = 1.8, z = 0.42) {
    const w = 2 * Math.PI * hz;
    const wd = w * Math.sqrt(Math.max(0.01, 1 - z * z));
    const vals = [];
    let peak = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const v = i === steps ? 0 : Math.exp(-z * w * t) * Math.sin(wd * t);
      if (Math.abs(v) > peak) peak = Math.abs(v);
      vals.push(v);
    }
    const norm = peak || 1;
    return vals.map((v) => v / norm);
  }

  function sampleSwing(steps, angle, cycles = 2.5) {
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = i === steps ? 0 : angle * (1 - p) * Math.sin(cycles * Math.PI * p);
      frames.push({ transform: `rotate(${a.toFixed(2)}deg)`, offset: p });
    }
    return frames;
  }

  const activeSet = new WeakSet();

  function playIcon(svg, active) {
    if (REDUCED()) return;
    const spec = parseParts(svg);
    const parts = spec.parts || {};
    const baseDur = Number(spec.duration || 440);
    const baseLeave = Number(spec.leaveDuration || Math.round(baseDur * 0.75));

    Object.entries(parts).forEach(([partName, cfg]) => {
      const nodes = svg.querySelectorAll(`[data-part="${CSS.escape(partName)}"]`);
      if (!nodes.length) return;

      const action = cfg.action || "pose";
      const dur = Number(cfg.duration || baseDur);
      const leaveDur = Number(cfg.leaveDuration || (cfg.duration ? Math.round(dur * 0.75) : baseLeave));
      const delay = Number(cfg.delay || 0);
      const angle = Number(cfg.angle ?? 12);

      nodes.forEach((el) => {
        applyOrigin(el, cfg.origin);
        const cs = getComputedStyle(el);
        const fromT = cs.transform && cs.transform !== "none" ? cs.transform : "none";
        const fromO = cs.opacity !== "" ? Number(cs.opacity) : 1;

        el.getAnimations().forEach((a) => a.cancel());

        // Stateful enter/leave hover poses (default): spring to pose and HOLD while hovered; ease back on leave
        if (isStateful(action, cfg)) {
          const target = targetPose(action, cfg);
          const rest = restPose(action, cfg);
          const hasOpacity = target.opacity !== undefined || rest.opacity !== undefined;

          const toT = active ? buildTransform(target) : buildTransform(rest);
          const toO = active ? Number(target.opacity ?? 1) : Number(rest.opacity ?? 1);

          const kfFrom = hasOpacity ? { transform: fromT, opacity: fromO } : { transform: fromT };
          const kfTo = hasOpacity ? { transform: toT, opacity: toO } : { transform: toT };
          const easing = active ? (cfg.easing || EASE_ENTER) : EASE_LEAVE;

          const anim = el.animate([kfFrom, kfTo], {
            duration: active ? dur : leaveDur,
            delay: active ? delay : 0,
            easing,
            fill: "forwards",
          });

          // Release WAAPI fill at rest when rest pose is identity so idle icons hold zero animations
          if (!active && toT === "none" && (!hasOpacity || toO === 1)) {
            anim.onfinish = () => {
              if (!activeSet.has(svg)) anim.cancel();
            };
          }
          return;
        }

        // Leave handling for one-shot actions: if interrupted mid-flight, glide smoothly back to rest
        if (!active) {
          if (fromT !== "none") {
            const anim = el.animate([{ transform: fromT }, { transform: "none" }], {
              duration: leaveDur,
              easing: EASE_LEAVE,
              fill: "forwards",
            });
            anim.onfinish = () => {
              if (!activeSet.has(svg)) anim.cancel();
            };
          }
          return;
        }

        // Explicit one-shot actions (click feedback or physical oscillation that settles to rest)
        if (action === "spin") {
          el.animate(
            [{ transform: "rotate(0deg)" }, { transform: `rotate(${Number(cfg.angle ?? 360)}deg)` }],
            { duration: dur, delay, easing: EASE_IN_OUT },
          );
        } else if (action === "pulse") {
          const s = Number(cfg.scale || 1.12);
          el.animate(
            [
              { transform: "scale(1)", offset: 0 },
              { transform: `scale(${s})`, offset: 0.42 },
              { transform: "scale(1)", offset: 1 },
            ],
            { duration: dur, delay, easing: EASE_OUT },
          );
        } else if (action === "swing" || action === "wiggle") {
          const cycles = Number(cfg.cycles || (action === "wiggle" ? 3 : 2.5));
          el.animate(sampleSwing(12, angle, cycles), { duration: dur, delay, easing: "linear" });
        } else if (action === "shake") {
          const dx = Number(cfg.x ?? 1.8);
          const samples = sampleImpulse(10, 2.4, 0.35);
          el.animate(
            samples.map((v, i) => ({
              transform: `translate(${(v * dx).toFixed(2)}px, 0px)`,
              offset: i / (samples.length - 1),
            })),
            { duration: dur, delay, easing: "linear" },
          );
        } else if (action === "bounce") {
          const dy = Number(cfg.y ?? -2.0);
          const samples = sampleImpulse(12, 1.8, 0.42);
          el.animate(
            samples.map((v, i) => ({
              transform: `translate(0px, ${(v * dy).toFixed(2)}px)`,
              offset: i / (samples.length - 1),
            })),
            { duration: dur, delay, easing: "linear" },
          );
        } else if (action === "draw") {
          const targets = el.matches("path,line,polyline,polygon,circle,rect")
            ? [el]
            : Array.from(el.querySelectorAll("path,line,polyline,polygon,circle,rect"));
          targets.forEach((shape) => {
            shape.setAttribute("pathLength", "1");
            shape.style.strokeDasharray = "1";
            shape.animate(
              [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }],
              { duration: dur, delay, easing: EASE_OUT },
            );
          });
        }
      });
    });
  }

  function findTriggerIcons(target) {
    if (!target || !(target instanceof Element)) return [];
    const results = [];
    if (target.matches("svg[data-icon-motion]")) {
      const mode = target.getAttribute("data-icon-trigger") || "auto";
      if (mode !== "none" && mode !== "click") results.push(target);
      return results;
    }
    const interactive = target.closest('a, button, [role="button"], [role="menuitem"], [role="tab"], [data-icon-group], form[data-local-search]');
    if (!interactive) return results;
    interactive.querySelectorAll("svg[data-icon-motion]").forEach((svg) => {
      const mode = svg.getAttribute("data-icon-trigger") || "auto";
      if (mode === "auto" || mode === "parent") results.push(svg);
    });
    return results;
  }

  function enter(e) {
    if (e.type === "pointerenter" && !FINE_POINTER()) return;
    findTriggerIcons(e.target).forEach((svg) => {
      if (activeSet.has(svg)) return;
      activeSet.add(svg);
      svg.setAttribute("data-icon-interacted", "1");
      playIcon(svg, true);
    });
  }

  function leave(e) {
    findTriggerIcons(e.target).forEach((svg) => {
      if (!activeSet.has(svg)) return;
      activeSet.delete(svg);
      playIcon(svg, false);
    });
  }

  document.addEventListener("pointerenter", enter, true);
  document.addEventListener("pointerleave", leave, true);
  document.addEventListener("focusin", enter, true);
  document.addEventListener("focusout", leave, true);

  // Public helper for explicit click-driven one-shot feedback (e.g. copy -> check draw)
  window.triggerIcon = function triggerIcon(svg) {
    if (!svg || REDUCED()) return;
    svg.setAttribute("data-icon-interacted", "1");
    playIcon(svg, true);
  };
})();
