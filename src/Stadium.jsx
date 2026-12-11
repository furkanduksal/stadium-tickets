import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { seats, sections } from './seating.js';

const overview = new THREE.Vector3(49, 41, 50);
const overviewTarget = new THREE.Vector3(0, 0, 0);
const colors = { empty: 0x9fcfae, taken: 0x53645f, chosen: 0xeaff79 };

function box(parent, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function buildPitch(scene) {
  const marking = new THREE.MeshBasicMaterial({ color: 0xe5efcb, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    box(scene, [3.8, .06, 25], [-17.1 + i * 3.8, -.03, 0],
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x4e8c51 : 0x427d47 }));
  }
  for (const z of [-11.8, 11.8]) box(scene, [36, .018, .08], [0, .022, z], marking);
  for (const x of [-18, 0, 18]) box(scene, [.08, .018, 23.6], [x, .022, 0], marking);
  const circle = new THREE.Mesh(new THREE.RingGeometry(3.05, 3.13, 64), marking);
  circle.rotation.x = -Math.PI / 2;
  circle.position.y = .03;
  scene.add(circle);
  for (const sign of [-1, 1]) {
    for (const [depth, halfWidth] of [[5.8, 6.6], [2.1, 3.5]]) {
      box(scene, [.08, .018, halfWidth * 2], [sign * (18 - depth), .022, 0], marking);
      for (const z of [-halfWidth, halfWidth]) {
        box(scene, [depth, .018, .08], [sign * (18 - depth / 2), .022, z], marking);
      }
    }
    for (const z of [-1.8, 1.8]) box(scene, [.08, 1.15, .08], [sign * 18, .575, z], marking);
    box(scene, [.08, .08, 3.68], [sign * 18, 1.15, 0], marking);
  }
}

function buildStadium(scene) {
  const shell = new THREE.MeshStandardMaterial({ color: 0x303d3c });
  const step = new THREE.MeshStandardMaterial({ color: 0x647471 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x929e93 });
  const seatGeometry = new THREE.BoxGeometry(.87, .29, .7);
  const backGeometry = new THREE.BoxGeometry(.87, .6, .14);
  const materials = Object.fromEntries(Object.entries(colors).map(([key, color]) =>
    [key, new THREE.MeshStandardMaterial({ color })]));
  const groups = new Map();
  const targets = [];
  const seatMeshes = new Map();

  box(scene, [64, .65, 51], [0, -.48, 0], shell);
  box(scene, [46, .08, 30], [0, -.09, 0], trim);
  buildPitch(scene);

  for (const section of sections) {
    const group = new THREE.Group();
    group.rotation.y = section.angle;
    scene.add(group);
    groups.set(section.id, group);
    const accent = new THREE.MeshStandardMaterial({ color: section.color });
    box(group, [section.span + 2, .4, .22], [0, .27, section.depth - .15], accent);
    box(group, [section.span + 2, .75, .33], [0, 3.7, section.depth + 6.85], accent);
    for (let row = 0; row < 6; row++) {
      const height = .38 + row * .58;
      const terrace = box(group, [section.span + 2, height, 1.12],
        [0, height / 2, section.depth + .6 + row * 1.12], row % 2 ? shell : step);
      terrace.userData = { section: section.id };
      targets.push(terrace);
    }
    for (const seat of seats.filter(item => item.section === section.id)) {
      const material = seat.taken ? materials.taken : materials.empty;
      const base = new THREE.Mesh(seatGeometry, material);
      const back = new THREE.Mesh(backGeometry, material);
      base.position.set(seat.x, seat.y, seat.z);
      back.position.set(seat.x, seat.y + .23, seat.z + .29);
      for (const mesh of [base, back]) {
        mesh.userData = { section: section.id, seat };
        group.add(mesh);
        targets.push(mesh);
      }
      seatMeshes.set(seat.id, [base, back]);
    }
  }

  for (const x of [-27, 27]) {
    for (const z of [-21, 21]) {
      box(scene, [3.5, .3, 3.5], [x, .06, z], trim);
      box(scene, [.24, 10, .24], [x, 5, z], shell);
      box(scene, [2.5, .44, .72], [x, 10, z],
        new THREE.MeshStandardMaterial({ color: 0xdaf4dd, emissive: 0xaac1a6, emissiveIntensity: .55 }));
    }
  }
  scene.updateMatrixWorld(true);
  return { groups, targets, seatMeshes, materials };
}

export default function Stadium({ section, seat, booked, view, onSection, onSeat }) {
  const mount = useRef(null);
  const engine = useRef(null);
  const current = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  current.current = { section, onSection, onSeat };

  useEffect(() => {
    const host = mount.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x182722);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, .08, 180);
    camera.position.copy(overview);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 8;
    controls.maxDistance = 108;
    controls.maxPolarAngle = Math.PI / 2 - .05;
    controls.target.copy(overviewTarget);
    controls.update();
    scene.add(new THREE.HemisphereLight(0xe4f0ff, 0x61745f, 2));
    const sunlight = new THREE.DirectionalLight(0xfff3d8, 2.1);
    sunlight.position.set(26, 46, 12);
    scene.add(sunlight);

    const model = buildStadium(scene);
    const raycaster = new THREE.Raycaster();
    const data = { ...model, camera, controls, flight: null };
    engine.current = data;
    let down = null;
    function pointerDown(event) {
      if (event.button === 0) down = [event.clientX, event.clientY];
    }
    function pointerUp(event) {
      const start = down;
      down = null;
      if (!start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5 || data.flight) return;
      const rect = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2(
        (event.clientX - rect.left) / rect.width * 2 - 1,
        1 - (event.clientY - rect.top) / rect.height * 2
      ), camera);
      const hit = raycaster.intersectObjects(model.targets, false)[0]?.object.userData;
      if (!hit) return;
      const state = current.current;
      if (state.section?.id !== hit.section) state.onSection(hit.section);
      else if (hit.seat) state.onSeat(hit.seat);
    }
    function resize() {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.fov = camera.aspect < 1.2 ? Math.min(64, 44 * 1.2 / camera.aspect) : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    renderer.domElement.addEventListener('pointerdown', pointerDown);
    renderer.domElement.addEventListener('pointerup', pointerUp);
    renderer.setAnimationLoop(now => {
      const flight = data.flight;
      if (flight) {
        const t = Math.max(0, Math.min(1, (now - flight.start) / flight.duration));
        const eased = t * t * (3 - 2 * t);
        camera.position.lerpVectors(flight.from, flight.to, eased);
        camera.position.y += Math.sin(Math.PI * t) * flight.lift;
        const target = new THREE.Vector3().lerpVectors(flight.lookFrom, flight.lookTo, eased);
        camera.lookAt(target);
        if (t === 1) {
          controls.target.copy(target);
          controls.enabled = flight.orbit;
          if (flight.orbit) controls.update();
          data.flight = null;
        }
      }
      renderer.render(scene, camera);
    });

    return () => {
      observer.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();
      const geometries = new Set();
      const materials = new Set(Object.values(model.materials));
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    const data = engine.current;
    if (!data) return;
    for (const item of seats) {
      const key = item.id === seat?.id ? 'chosen' : item.taken || booked.includes(item.id) ? 'taken' : 'empty';
      for (const mesh of data.seatMeshes.get(item.id)) mesh.material = data.materials[key];
    }
  }, [seat, booked]);

  useEffect(() => {
    const data = engine.current;
    if (!data) return;
    const group = section && data.groups.get(section.id);
    const seatView = seat && view === 'seat';
    const to = overview.clone();
    const lookTo = overviewTarget.clone();
    if (group && seatView) {
      to.set(seat.x, seat.y + 1.22, seat.z);
      group.localToWorld(to);
    } else if (group) {
      // View the selected stand from above the pitch so its rows face the camera.
      to.set(2, 20, section.depth - 16);
      lookTo.set(0, 1.5, section.depth + 3.2);
      group.localToWorld(to);
      group.localToWorld(lookTo);
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const direction = data.camera.getWorldDirection(new THREE.Vector3());
    const lookFrom = data.controls.enabled
      ? data.controls.target.clone()
      : data.camera.position.clone().addScaledVector(direction, 20);
    data.controls.enabled = false;
    data.flight = {
      start: performance.now(),
      duration: reduced ? 1 : 1050,
      lift: reduced ? 0 : seatView ? 4 : 5,
      from: data.camera.position.clone(),
      to, lookFrom, lookTo, orbit: !group
    };
  }, [section, seat, view]);

  return (
    <div className="model" ref={mount} role="img" aria-label="3D model of Riverbank Arena">
      {unavailable && <p className="fallback">3D view is unavailable on this device. Choose a stand and seat using the ticket panel.</p>}
    </div>
  );
}
