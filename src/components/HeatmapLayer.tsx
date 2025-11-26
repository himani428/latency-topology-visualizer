// src/components/HeatmapLayer.tsx
"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { ServerInfo } from "../types";

function latLngToVector3(lat:number,lng:number,radius=2.02){
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x,y,z);
}

export default function HeatmapLayer({ servers, heatValues } : { servers: ServerInfo[]; heatValues: Record<string, number> }) {
  // heatValues: map serverId -> intensity (0..1)
  const rings = useMemo(() => {
    return servers.map(s => {
      const intensity = Math.min(1, (heatValues[s.id] ?? 0)/300); // normalize
      return { server: s, intensity };
    });
  }, [servers, heatValues]);

  return (
    <group>
      {rings.map((r) => {
        const pos = latLngToVector3(r.server.lat, r.server.lng, 2.02);
        const scale = 0.02 + r.intensity * 0.18;
        const color = new THREE.Color().setHSL(0.05 * (1 - r.intensity), 0.9, 0.5); // red-ish
        return (
          <group key={r.server.id} position={pos}>
            <mesh rotation={[Math.PI/2,0,0]} scale={[scale, scale, scale]}>
              <ringGeometry args={[0.05, 0.2, 64]} />
              <meshBasicMaterial color={color} transparent opacity={0.12 + r.intensity * 0.3} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
