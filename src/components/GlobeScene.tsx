// src/components/GlobeScene.tsx
"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useRealtimeLatency, useServers } from "../hooks/useLatency";
import MapMarker from "./MapMarker";
import LatencyConnection from "./LatencyConnection";
import RegionOverlay from "./RegionOverlay";
import HeatmapLayer from "./HeatmapLayer";
import { ServerInfo } from "../types";
import ErrorBoundary from "../components/ErrorBoundary";

/*
  Behavior:
   - Try public texture first (/textures/land_ocean_2048.jpg)
   - Then fallback to online ThreeJS hosted texture
   - If everything fails fall back to shaded sphere
*/

const PUBLIC_TEXTURE = "/textures/land_ocean_2048.jpg";
const ONLINE_FALLBACK = "https://threejs.org/examples/textures/land_ocean_2048.jpg";

function EarthGlobe() {
  const [texture, setTexture] = useState<THREE.Texture | null | "loading">(
    "loading"
  );

  useEffect(() => {
    let mounted = true;
    const loader = new THREE.TextureLoader();

    const tryLoad = (url: string) =>
      new Promise<THREE.Texture>((resolve, reject) =>
        loader.load(
          url,
          (tex) => resolve(tex),
          undefined,
          (err) => reject(err)
        )
      );

    (async () => {
      try {
        const t = await tryLoad(PUBLIC_TEXTURE);
        if (!mounted) return;
        // try to set encoding where available — wrap in try
        try {
          (t as any).needsUpdate = true;
          if ((THREE as any).sRGBEncoding) (t as any).encoding = (THREE as any).sRGBEncoding;
        } catch {}
        setTexture(t);
        return;
      } catch (err) {
        // try online fallback
      }

      try {
        const t2 = await tryLoad(ONLINE_FALLBACK);
        if (!mounted) return;
        try {
          (t2 as any).needsUpdate = true;
          if ((THREE as any).sRGBEncoding) (t2 as any).encoding = (THREE as any).sRGBEncoding;
        } catch {}
        setTexture(t2);
        return;
      } catch (err) {
        // fail: fallback to shaded
        setTexture(null);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  if (texture && texture !== "loading") {
    return (
      <group>
        <mesh>
          <sphereGeometry args={[2, 64, 64]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.9}
            metalness={0.03}
            side={THREE.FrontSide}
          />
        </mesh>

        <mesh scale={[1.02, 1.02, 1.02]}>
          {/* subtle atmosphere halo */}
          {/* @ts-ignore */}
          <meshBasicMaterial
            blending={THREE.AdditiveBlending}
            transparent
            opacity={0.06}
            color="#7dd3fc"
            depthWrite={false}
            side={THREE.FrontSide}
          />
        </mesh>
      </group>
    );
  }

  // fallback shaded globe
  return (
    <group>
      <mesh>
        <sphereGeometry args={[2, 48, 48]} />
        <meshPhongMaterial color="#0b2a40" shininess={18} specular="#123344" />
      </mesh>
      <mesh scale={[1.02, 1.02, 1.02]}>
        {/* @ts-ignore */}
        <meshBasicMaterial
          blending={THREE.AdditiveBlending}
          transparent
          opacity={0.06}
          color="#4dd0e1"
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}

/* convert lat/lng to vector on sphere surface */
export function latLngToVector3(lat: number, lng: number, radius = 2.01) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export default function GlobeScene({
  onSelectPair,
  filters,
}: {
  onSelectPair?: (p: { from: string; to: string }) => void;
  filters?: any;
}) {
  const servers = useServers();
  const { samples } = useRealtimeLatency();

  const serverMap = useMemo(() => {
    const m: Record<string, ServerInfo> = {};
    for (const s of servers) m[s.id] = s;
    return m;
  }, [servers]);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 900;

  const heatValues = useMemo(() => {
    const hv: Record<string, number> = {};
    for (const s of samples) {
      hv[s.from] = (hv[s.from] || 0) + s.latencyMs;
      hv[s.to] = (hv[s.to] || 0) + s.latencyMs;
    }
    return hv;
  }, [samples]);

  const visibleSamples = useMemo(() => {
    if (!filters?.layers?.realtime) return [];
    let arr = [...samples];
    if (isMobile) arr = arr.slice(0, 12);
    if (filters?.providers?.length) {
      arr = arr.filter((s) => {
        const a = serverMap[s.from];
        const b = serverMap[s.to];
        return (
          filters.providers.includes(a?.provider) ||
          filters.providers.includes(b?.provider)
        );
      });
    }
    if (filters?.query) {
      const q = filters.query.toLowerCase();
      arr = arr.filter((s) => {
        const a = serverMap[s.from];
        const b = serverMap[s.to];
        return (
          a?.exchange.toLowerCase().includes(q) ||
          b?.exchange.toLowerCase().includes(q) ||
          (a?.region || "").toLowerCase().includes(q) ||
          (b?.region || "").toLowerCase().includes(q)
        );
      });
    }
    return arr;
  }, [samples, filters, serverMap, isMobile]);

  const regions = [
    { provider: "AWS", lat: 39, lng: -97, code: "us-east-1" },
    { provider: "GCP", lat: 50, lng: 8, code: "europe-west1" },
    { provider: "Azure", lat: 1.35, lng: 103.8, code: "asia-southeast2" },
  ];

  return (
    <div className="globe-canvas-wrap" style={{ height: "64vh", width: "100%" }}>
      <Canvas camera={{ position: [0, 0, 6.5], fov: 42 }} className="globe-canvas" shadows>
        {/* stronger ambient so map texture shows up in both light/dark themes */}
        <ambientLight intensity={0.65} />
        <hemisphereLight args={["#dfeeff", "#071225", 0.18]} />
        <pointLight position={[0, 6, 8]} intensity={0.6} />
        <directionalLight position={[6, 4, 3]} intensity={0.9} />

        <Suspense fallback={null}>
          <EarthGlobe />

          {filters?.layers?.heatmap && <HeatmapLayer servers={servers} heatValues={heatValues} />}

          {filters?.layers?.regions &&
            regions.map((r, i) => (
              <RegionOverlay
                key={i}
                lat={r.lat}
                lng={r.lng}
                color={
                  r.provider === "AWS" ? "#FB923C" : r.provider === "GCP" ? "#38BDF8" : "#6366F1"
                }
                label={`${r.provider} • ${r.code}`}
                servers={servers.filter((s) => s.provider === r.provider)}
              />
            ))}

          {servers
            .filter((s) => !filters?.providers?.length || filters.providers.includes(s.provider))
            .filter((s) => !filters?.query || s.exchange.toLowerCase().includes(filters.query.toLowerCase()))
            .map((s) => (
              <MapMarker key={s.id} server={s} />
            ))}

          {visibleSamples.map((sample, idx) => {
            const a = serverMap[sample.from];
            const b = serverMap[sample.to];
            if (!a || !b) return null;
            return (
              <LatencyConnection
                key={idx}
                from={a}
                to={b}
                latency={sample.latencyMs}
                onClick={() => onSelectPair?.({ from: a.id, to: b.id })}
              />
            );
          })}
        </Suspense>

        <Stars radius={isMobile ? 40 : 80} depth={40} count={isMobile ? 150 : 700} factor={isMobile ? 2 : 5} fade />

        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          enableDamping
          dampingFactor={0.08}
          autoRotate={false}
          autoRotateSpeed={0.06}
        />
      </Canvas>
    </div>
  );
}
