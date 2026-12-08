import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AgentAvatar } from './AgentAvatar';
import { useCompanyStore } from '../state/useCompanyStore';

const departments = [
  { name: 'Reception', x: -8, z: -8, floor: 1 },
  { name: 'Engineering', x: 0, z: -6, floor: 3 },
  { name: 'Marketing', x: -6, z: 0, floor: 2 },
  { name: 'Sales', x: 6, z: 0, floor: 2 },
  { name: 'Finance', x: -6, z: 6, floor: 5 },
  { name: 'HR', x: 6, z: 6, floor: 5 },
  { name: 'CEO Office', x: 0, z: 8, floor: 6 },
  { name: 'R&D Lab', x: 8, z: -6, floor: 4 },
];

export const OfficeScene: React.FC = () => {
  const { agents, setAgents } = useCompanyStore();
  const ref = useRef<HTMLDivElement>(null!);

  useEffect(() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    scene.fog = new THREE.Fog(0x0a0a0a, 10, 50);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 6, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    ref.current!.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 1);
    dir.position.set(5, 10, 5);
    scene.add(dir);

    const grid = new THREE.GridHelper(40, 40, 0x222222, 0x111111);
    scene.add(grid);

    departments.forEach((d) => {
      const geo = new THREE.BoxGeometry(4, 0.2, 4);
      const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
      const floor = new THREE.Mesh(geo, mat);
      floor.position.set(d.x, d.floor * 3, d.z);
      scene.add(floor);

      const label = document.createElement('div');
      label.innerText = d.name;
      label.style.position = 'absolute';
      label.style.color = '#00ff88';
      label.style.fontFamily = 'monospace';
      label.style.fontSize = '14px';
      label.style.background = 'rgba(0,0,0,0.7)';
      label.style.padding = '2px 6px';
      label.style.borderRadius = '3px';
      label.style.pointerEvents = 'none';
      document.body.appendChild(label);

      const updateLabel = () => {
        const pos = new THREE.Vector3(d.x, d.floor * 3 + 1, d.z);
        const screen = pos.clone().project(camera);
        label.style.left = `${((screen.x * 0.5 + 0.5) * window.innerWidth) - 30}px`;
        label.style.top = `${(-(screen.y * 0.5 - 0.5) * window.innerHeight) - 10}px`;
      };
      const loop = () => {
        requestAnimationFrame(loop);
        updateLabel();
        renderer.render(scene, camera);
      };
      loop();
    });

    agents.forEach((a, i) => {
      const ang = (i / Math.max(agents.length, 1)) * Math.PI * 2;
      const r = 6;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 0.6), new THREE.MeshStandardMaterial({ color: 0x3388ff }));
      mesh.position.set(Math.cos(ang) * r, 1.5, Math.sin(ang) * r);
      scene.add(mesh);
    });

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    return () => {
      window.removeEventListener('resize', () => {});
      renderer.dispose();
    };
  }, [agents]);

  return <div ref={ref} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0 }} />;
};