import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useCompanyStore } from '../state/useCompanyStore';

interface AgentAvatarProps {
  agent: any;
  x: number;
  y: number;
  z: number;
}

export const AgentAvatar: React.FC<AgentAvatarProps> = ({ agent, x, y, z }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { updateAgentState } = useCompanyStore();

  useEffect(() => {
    const geometry = new THREE.BoxGeometry(0.6, 1.2, 0.6);
    const color = agent.state === 'WORKING' ? 0x00ff88 : agent.state === 'BLOCKED' ? 0xff4444 : 0x3388ff;
    const material = new THREE.MeshStandardMaterial({ color });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    meshRef.current = mesh;

    const label = document.createElement('div');
    label.innerText = `${agent.name}\n${agent.role}`;
    label.style.position = 'absolute';
    label.style.color = '#fff';
    label.style.fontFamily = 'sans-serif';
    label.style.fontSize = '12px';
    label.style.background = 'rgba(0,0,0,0.6)';
    label.style.padding = '4px 8px';
    label.style.borderRadius = '4px';
    label.style.pointerEvents = 'none';
    document.body.appendChild(label);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 6, 12);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    const scene = new THREE.Scene();
    scene.add(mesh);

    const update = () => {
      if (!meshRef.current) return;
      const pos = meshRef.current.position.clone();
      pos.y += 1.5;
      const screenPos = pos.project(camera);
      const width = window.innerWidth;
      const height = window.innerHeight;
      label.style.left = `${((screenPos.x * 0.5 + 0.5) * width) - 40}px`;
      label.style.top = `${(-(screenPos.y * 0.5 - 0.5) * height) - 20}px`;
    };

    const animate = () => {
      requestAnimationFrame(animate);
      update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      document.body.removeChild(label);
    };
  }, []);

  return <></>;
};