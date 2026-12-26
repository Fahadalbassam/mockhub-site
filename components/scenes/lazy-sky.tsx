"use client"

import dynamic from "next/dynamic"

/* The Rihlati sky loads as its own chunk; its box (set by the page) holds the space meanwhile. */
export const RihlatiSky = dynamic(() => import("@/components/scenes/rihlati-sky").then((m) => m.RihlatiSky), { ssr: false, loading: () => <div className="sk-wait aspect-[16/9] bg-[var(--hp-bg)] lg:absolute lg:inset-0 lg:aspect-auto" /> })
