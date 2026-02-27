'use client';
import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import AnnotationLayer from './AnnotationLayer.jsx';
import { fitCameraToBounds, getDefaultCameraState } from '../utils/camera.js';

function ModelScene({
  gltf,
  wireframe,
  transparency,
  lighting,
  environment,
  annotations,
  activeId,
  onSelectAnnotation,
  onModelReady,
  onCameraReady,
  cameraMode,
  onCameraMove,
  onCameraEnd,
  rotationY = 0
}) {
  const controls = useRef();
  const groupRef = useRef();
  const dragStateRef = useRef({ dragging: false, x: 0, y: 0 });
  const mixerRef = useRef(null);
  const { camera, gl } = useThree();
  const defaultCamera = useRef(null);

  const model = useMemo(() => {
    if (!gltf) return null;
    return gltf.scene.clone(true);
  }, [gltf]);

  useEffect(() => {
    if (!model) return;
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = wireframe;
        child.material.transparent = transparency < 1;
        child.material.opacity = transparency;
        child.material.needsUpdate = true;
      }
    });
  }, [model, wireframe, transparency]);

  useEffect(() => {
    if (!model) return undefined;

    const clips = gltf?.animations || [];
    if (clips.length === 0) return undefined;

    const mixer = new THREE.AnimationMixer(model);
    mixerRef.current = mixer;

    const actions = clips.map((clip) => {
      const action = mixer.clipAction(clip);
      action.reset();
      action.play();
      return action;
    });

    let rafId = null;
    let last = performance.now();
    const tick = (time) => {
      const delta = Math.max(0, (time - last) / 1000);
      last = time;
      mixer.update(delta);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      actions.forEach((action) => action.stop());
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [gltf, model]);

  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.1;
  }, [gl]);

  useEffect(() => {
    if (!model || !groupRef.current) return;
    fitCameraToBounds(camera, controls.current, groupRef.current, 1.3);
    defaultCamera.current = getDefaultCameraState(camera);
    if (onModelReady) onModelReady(model);
    if (onCameraReady) onCameraReady(controls.current, defaultCamera.current);
  }, [model, camera, onModelReady, onCameraReady]);

  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = (rotationY * Math.PI) / 180;
  }, [rotationY]);

  useEffect(() => {
    if (cameraMode === 'orthographic') {
      camera.zoom = 80;
    } else {
      camera.zoom = 1;
    }
    camera.updateProjectionMatrix();
  }, [cameraMode, camera]);

  useEffect(() => {
    const canvas = gl.domElement;
    if (!canvas) return undefined;

    canvas.style.cursor = 'grab';

    const onPointerDown = (event) => {
      if (event.button !== 0) return;
      dragStateRef.current.dragging = true;
      dragStateRef.current.x = event.clientX;
      dragStateRef.current.y = event.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (event) => {
      if (!dragStateRef.current.dragging || !groupRef.current) return;
      const dx = event.clientX - dragStateRef.current.x;
      const dy = event.clientY - dragStateRef.current.y;

      groupRef.current.rotation.y += dx * 0.01;
      groupRef.current.rotation.x = THREE.MathUtils.clamp(
        groupRef.current.rotation.x + dy * 0.005,
        -Math.PI / 3,
        Math.PI / 3
      );

      dragStateRef.current.x = event.clientX;
      dragStateRef.current.y = event.clientY;
    };

    const onPointerUp = () => {
      dragStateRef.current.dragging = false;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvas.style.cursor = '';
    };
  }, [gl]);

  return (
    <>
      {lighting && (
        <>
          <ambientLight intensity={0.6} />
          <directionalLight position={[6, 8, 5]} intensity={1.1} />
          <pointLight position={[-6, -4, -4]} intensity={0.7} />
        </>
      )}
      <Environment preset={environment} />
      <OrbitControls
        ref={controls}
        enableDamping
        dampingFactor={0.08}
        enableRotate={false}
        enablePan={false}
        onChange={onCameraMove}
        onEnd={onCameraEnd}
      />
      {model && (
        <group ref={groupRef}>
          <primitive object={model} />
          <AnnotationLayer annotations={annotations} activeId={activeId} onSelect={onSelectAnnotation} />
        </group>
      )}
    </>
  );
}

export default function ViewerCanvas({
  gltf,
  cameraMode,
  wireframe,
  transparency,
  lighting,
  environment,
  annotations,
  activeId,
  onSelectAnnotation,
  onModelReady,
  onCameraReady,
  dpr,
  onCameraMove,
  onCameraEnd,
  onCanvasReady,
  rotationY = 0
}) {
  return (
    <Canvas
      key={cameraMode}
      className="w-full h-full"
      dpr={dpr}
      gl={{ antialias: true, alpha: true }}
      orthographic={cameraMode === 'orthographic'}
      camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 1000 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        if (onCanvasReady) onCanvasReady(gl);
      }}
    >
      <ModelScene
        gltf={gltf}
        wireframe={wireframe}
        transparency={transparency}
        lighting={lighting}
        environment={environment}
        annotations={annotations}
        activeId={activeId}
        onSelectAnnotation={onSelectAnnotation}
        onModelReady={onModelReady}
        onCameraReady={onCameraReady}
        cameraMode={cameraMode}
        onCameraMove={onCameraMove}
        onCameraEnd={onCameraEnd}
        rotationY={rotationY}
      />
    </Canvas>
  );
}
