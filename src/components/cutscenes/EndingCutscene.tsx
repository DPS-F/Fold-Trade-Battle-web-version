import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function EndingCutscene({ type }: { type: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    // Прозрачный фон для сцены
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(300, 300);
    mountRef.current.appendChild(renderer.domElement);

    // Свет
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(5, 5, 5);
    scene.add(dir);

    // Создаем объект в зависимости от концовки
    let mesh: THREE.Mesh | THREE.Group;

    if (type === 'level_12') {
      // Золотая корона (торус + конусы)
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2 });
      const base = new THREE.Mesh(new THREE.TorusGeometry(1, 0.2, 16, 32), mat);
      base.rotation.x = Math.PI / 2;
      group.add(base);
      
      for (let i = 0; i < 5; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 4), mat);
        const angle = (i / 5) * Math.PI * 2;
        spike.position.set(Math.cos(angle) * 1, 0.4, Math.sin(angle) * 1);
        group.add(spike);
      }
      mesh = group;
    } else if (type === 'all_visas') {
      // Парящие карты
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0xfaf3e0, roughness: 0.8, side: THREE.DoubleSide });
      for (let i = 0; i < 10; i++) {
        const card = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, 0.05), mat);
        card.position.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
        card.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(card);
      }
      mesh = group;
    } else if (type === 'all_achievements') {
      // Звезда (Октаэдр)
      const mat = new THREE.MeshStandardMaterial({ color: 0x4a90e2, metalness: 0.5, roughness: 0.1, wireframe: true });
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), mat);
    } else {
      // Истинная концовка: Бумажный корабль
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: THREE.DoubleSide });
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), mat);
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), mat);
      sail.position.set(0, 1, 0);
      group.add(hull);
      group.add(sail);
      mesh = group;
    }

    scene.add(mesh);

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      mesh.rotation.y += 0.01;
      mesh.rotation.x += 0.005;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(reqId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [type]);

  return <div ref={mountRef} style={{ width: 300, height: 300, margin: '0 auto', display: 'flex', justifyContent: 'center' }} />;
}