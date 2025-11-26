// src/components/LatencyConnection.tsx
"use client";

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ServerInfo } from '../types';

function latLngToVector3(lat:number,lng:number,radius=2.01){
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x,y,z);
}

function colorForLatency(ms:number){
  if(ms < 80) return '#34D399';
  if(ms < 160) return '#F59E0B';
  return '#F43F5E';
}

export default function LatencyConnection({ from, to, latency, onClick }: { from:ServerInfo; to:ServerInfo; latency:number; onClick?:() => void }) {
  const start = useMemo(() => latLngToVector3(from.lat, from.lng), [from]);
  const end = useMemo(() => latLngToVector3(to.lat, to.lng), [to]);

  const curve = useMemo(() => {
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const midLen = mid.length();
    mid.normalize().multiplyScalar(midLen + 0.7);
    return new THREE.CatmullRomCurve3([start, mid, end]);
  }, [start, end]);

  const pulseRef = useRef<THREE.Mesh | null>(null);
  const color = colorForLatency(latency);

  useFrame(({ clock }) => {
    const speed = Math.max(6, 360 / Math.max(20, latency));
    const t = (clock.getElapsedTime() * speed) % 1;
    const p = curve.getPoint(t);
    if(pulseRef.current) pulseRef.current.position.copy(p);
  });

  const points = curve.getPoints(80);
  const geometry = new THREE.BufferGeometry().setFromPoints(points);

  return (
    <group onClick={onClick}>
      <line>
        <primitive attach="geometry" object={geometry} />
        <lineBasicMaterial attach="material" color={color} linewidth={2} transparent opacity={0.18} />
      </line>

      <line>
        <primitive attach="geometry" object={geometry} />
        <lineBasicMaterial attach="material" color={color} linewidth={2} transparent opacity={0.95} />
      </line>

      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color={color} emissive={new THREE.Color(color)} emissiveIntensity={1.3} metalness={0.2} roughness={0.25} />
      </mesh>
    </group>
  );
}
