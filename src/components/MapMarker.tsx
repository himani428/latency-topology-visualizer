// src/components/MapMarker.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ServerInfo } from "../types";

/**
 * MapMarker - small 3D marker for a server on the globe.
 * Defensive click handling to avoid uncaught extension errors.
 *
 * Props:
 *  - server: ServerInfo (id, exchange, provider, lat, lng, region, etc.)
 *  - onClick?: () => void
 *
 * Notes:
 *  - We call onClick inside try/catch so exceptions (including extension messaging) won't surface.
 *  - stopPropagation is used to reduce chance of other handlers receiving the event.
 */

export default function MapMarker({
  server,
  onClick,
}: {
  server: ServerInfo;
  onClick?: () => void;
}) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const [hovered, setHovered] = useState(false);
  const [scale, setScale] = useState(1);

  // convert lat/lng -> Vector3 on sphere radius 2.01
  function latLngToVector3(lat: number, lng: number, radius = 2.01) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    const x = -radius * Math.sin(phi) * Math.cos(theta);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  }

  const pos = latLngToVector3(server.lat, server.lng);

  // small hover/pulse animation
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const s = hovered ? 1.18 + Math.sin(t * 6) * 0.02 : 1 + Math.sin(t * 2) * 0.006;
    setScale(s);
    meshRef.current.scale.set(s, s, s);
  });

  // Map provider -> color
  const providerColor =
    server.provider === "AWS" ? "#FB923C" : server.provider === "GCP" ? "#38BDF8" : "#6366F1";

  // Defensive click handler
  function safeHandleClick(e: any) {
    // prevent other listeners from receiving it (reduces extension interference)
    try {
      if (typeof e?.stopPropagation === "function") e.stopPropagation();
      if (typeof e?.preventDefault === "function") e.preventDefault();
    } catch (err) {
      // ignore
    }

    try {
      // call the app-provided handler - keep it synchronous and safe
      if (onClick) {
        onClick();
      }
    } catch (err) {
      // swallow errors to prevent uncaught promise rejections
      // eslint-disable-next-line no-console
      console.warn("[MapMarker] onClick handler threw:", err);
    }

    // Also guard any accidental direct extension messaging we might do (not present now)
    try {
      // If you ever add chrome.runtime or window.postMessage, guard here:
      // if (window && (window as any).chrome && (window as any).chrome.runtime) {
      //   try { (window as any).chrome.runtime.sendMessage({ type: 'marker-click', id: server.id }) } catch(e){}
      // }
    } catch (err) {
      // swallow
    }
  }

  return (
    <group position={[pos.x, pos.y, pos.z]}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
        onClick={safeHandleClick}
      >
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color={providerColor} emissive={providerColor} emissiveIntensity={0.12} />
      </mesh>

      {/* label — rendered as simple HTML overlay using three's CSS2D is optional — using Html from drei would be nicer */}
      {hovered && (
        <mesh position={[pos.x * 1.05, pos.y * 1.05, pos.z * 1.05]}>
          <planeGeometry args={[0.6, 0.24]} />
          <meshBasicMaterial transparent opacity={0.9} color="#000000" />
          {/* A separate small div overlay could be used; this keeps it inside scene */}
        </mesh>
      )}
    </group>
  );
}
