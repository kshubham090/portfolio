import React, { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Activity,
  Clock3,
  Dna,
  Watch,
  ClipboardList,
  FolderOpen,
  Scale,
  MessageCircleMore,
} from "lucide-react";
import { devices } from "./content";
const iconMap = {
  timeline: Clock3,
  assistant: MessageCircleMore,
  dna: Dna,
  watch: Watch,
  clipboard: ClipboardList,
  folder: FolderOpen,
  check: CheckCircle2,
  balance: Scale,
};
export const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;
const integrationAssets = [
  "whoop.svg",
  "oura.svg",
  "ultrahuman-icon.png",
  "strava.svg",
  "health-connect-icon.png",
];
export function IntegrationBrand({ index, compact = false }) {
  const d = devices[index];
  const src = integrationAssets[index];
  return (
    <span
      className={`integration-brand integration-brand-${index} ${compact ? "integration-brand-compact" : ""}`}
      role="img"
      aria-label={d.name}
    >
      {src ? (
        <img
          src={asset(
            compact && index < 4
              ? [
                  "whoop-icon.png",
                  "oura-icon.png",
                  "ultrahuman-icon.png",
                  "strava-icon.png",
                ][index]
              : src,
          )}
          alt=""
          width={index === 4 ? 32 : 130}
          height="32"
          loading="eager"
        />
      ) : (
        <span className="ultrahuman-mark">
          U<span />
        </span>
      )}
      {(index === 2 || index === 4) && !compact && <span>{d.brand}</span>}
    </span>
  );
}
export const portal = import.meta.env.BASE_URL + "portal/today";
export function Icon({ name, size = 20, ...props }) {
  const C = iconMap[name] || Activity;
  return <C size={size} strokeWidth={1.6} aria-hidden="true" {...props} />;
}
export function Brand({ dark = false }) {
  return (
    <a
      className={`brand ${dark ? "brand-dark" : ""}`}
      href={import.meta.env.BASE_URL}
      aria-label="LifeAtlas homepage"
    >
      <img
        src={asset("lifeatlas-logo.svg")}
        alt="LifeAtlas"
        width="168"
        height="32"
      />
    </a>
  );
}
export function ButtonLink({
  children,
  href = portal,
  light = false,
  outline = false,
  className = "",
  ...props
}) {
  return (
    <a
      className={`button ${light ? "button-white" : ""} ${outline ? "button-outline" : ""} ${className}`}
      href={href}
      {...props}
    >
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
}
export function ParallaxImage({
  src,
  mobileSrc,
  alt = "",
  className = "",
  priority = false,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!node || reduce.matches) return;
        const box = node.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        const amount = Math.max(
          -35,
          Math.min(35, (innerHeight / 2 - box.top - box.height / 2) * 0.075),
        );
        node.style.setProperty("--parallax-y", `${amount}px`);
      });
    };
    addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      removeEventListener("scroll", update);
      cancelAnimationFrame(raf);
    };
  }, []);
  const image = (
    <img
      ref={mobileSrc ? undefined : ref}
      className={mobileSrc ? undefined : `parallax-image ${className}`}
      src={asset(src)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
  return mobileSrc ? (
    <picture ref={ref} className={`parallax-image ${className}`}>
      <source media="(max-width: 760px)" srcSet={asset(mobileSrc)} />
      {image}
    </picture>
  ) : image;
}
