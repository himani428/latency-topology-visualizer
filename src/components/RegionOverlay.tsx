// src/components/RegionOverlay.tsx
"use client";

import React, { useMemo, useState } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { ServerInfo } from "../types";

function latLngToVector3(lat:number,lng:number,radius=2.01){
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x,y,z);
}

export default function RegionOverlay({ lat, lng, color = '#ffffff', label, servers = [] as ServerInfo[] }: { lat:number; lng:number; color?:string; label?:string; servers?:ServerInfo[] }) {
  const ref = React.useRef<any>(null);
  const [open, setOpen] = useState(false);
  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.0008;
  });
  const pos = latLngToVector3(lat, lng, 2.02);
  const count = servers.length;
  return (
    <group position={pos}>
      <mesh ref={ref} rotation={[Math.PI/2,0,0]} onClick={() => setOpen(s => !s)}>
        <ringGeometry args={[0.03, 0.08, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>

      <Html distanceFactor={8} center transform>
        <div style={{ background: "rgba(6,10,16,0.8)", color: "#eaf4ff", padding: 8, borderRadius: 8, minWidth: 120, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>
          <div style={{ fontWeight: 700 }}>{label}</div>
          <div style={{ fontSize: 12, color: "#93a4b8", marginTop: 6 }}>{count} servers</div>
        </div>
      </Html>
    </group>
  );
}
