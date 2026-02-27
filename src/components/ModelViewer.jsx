'use client';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ViewerCanvas from './ViewerCanvas.jsx';
import AIPanel from './AIPanel.jsx';
import ARPanel from './ARPanel.jsx';
import Loader from './Loader.jsx';
import LearningHub from './LearningHub.jsx';
import Toolbar from './Toolbar.jsx';
import RotationControl from './RotationControl.jsx';
import AnnotationEditor from './AnnotationEditor.jsx';
import useDeviceProfile from '../hooks/useDeviceProfile.js';
import useAnalytics from '../hooks/useAnalytics.js';
import useAnnotations from '../hooks/useAnnotations.js';
import useGLTFModel from '../hooks/useGLTFModel.js';
import useFPS from '../hooks/useFPS.js';
import { restoreCameraState } from '../utils/camera.js';

const ENVIRONMENTS = ['city', 'studio', 'dawn', 'sunset', 'forest', 'night'];

export default function ModelViewer({ modelUrl, metadata, studentMode, onAnalytics, backgroundImage }) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraStateRef = useRef(null);
  const glRef = useRef(null);

  const { isMobile, dpr, quality } = useDeviceProfile();
  const track = useAnalytics(onAnalytics);
  const fps = useFPS();
  const { annotations, active, activeId, setActiveId } = useAnnotations(metadata);
  const { gltf, progress, error } = useGLTFModel(modelUrl);

  const [cameraMode, setCameraMode] = useState('perspective');
  const [wireframe, setWireframe] = useState(false);
  const [lighting, setLighting] = useState(true);
  const [transparency, setTransparency] = useState(1);
  const [environmentIndex, setEnvironmentIndex] = useState(0);
  const [aiOpen, setAiOpen] = useState(false);
  const [arOpen, setArOpen] = useState(false);
  const [showHints, setShowHints] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(!isMobile);
  const [isRotating, setIsRotating] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showAnnotationEditor, setShowAnnotationEditor] = useState(false);
  const [modelAnnotations, setModelAnnotations] = useState(annotations);

  const environment = ENVIRONMENTS[environmentIndex % ENVIRONMENTS.length];

  useEffect(() => {
    setInspectorOpen(!isMobile);
  }, [isMobile]);

  useEffect(() => {
    const start = Date.now();
    return () => {
      track('viewer.sessionEnd', { durationMs: Date.now() - start, modelUrl });
    };
  }, [track, modelUrl]);

  useEffect(() => {
    if (activeId) {
      track('annotation.select', { id: activeId, title: active?.title });
    }
  }, [activeId, active, track]);

  const arUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('ar', '1');
    url.searchParams.set('model', modelUrl || '');
    return url.toString();
  }, [modelUrl]);

  const handleReset = () => {
    restoreCameraState(controlsRef.current?.object, controlsRef.current, cameraStateRef.current);
    track('camera.reset');
  };

  const handleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
    track('viewer.fullscreen');
  };

  const handleScreenshot = () => {
    if (!glRef.current) return;
    const data = glRef.current.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = data;
    link.download = 'curio-model.png';
    link.click();
    track('viewer.screenshot');
  };

  const cameraMoveRef = useRef(0);
  const handleCameraMove = () => {
    const now = Date.now();
    if (now - cameraMoveRef.current > 1500) {
      track('camera.move');
      cameraMoveRef.current = now;
    }
  };

  const handleCameraEnd = () => {
    track('camera.interactionEnd');
  };

  const handleAddAnnotation = (annotation) => {
    const newAnnotations = [...modelAnnotations, annotation];
    setModelAnnotations(newAnnotations);
    track('annotation.added', { id: annotation.id, title: annotation.title });
  };

  const handleUpdateAnnotation = (id, updated) => {
    const newAnnotations = modelAnnotations.map((ann) =>
      ann.id === id ? { ...ann, ...updated } : ann
    );
    setModelAnnotations(newAnnotations);
    track('annotation.updated', { id });
  };

  const handleDeleteAnnotation = (id) => {
    const newAnnotations = modelAnnotations.filter((ann) => ann.id !== id);
    setModelAnnotations(newAnnotations);
    track('annotation.deleted', { id });
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full min-h-screen overflow-hidden ${backgroundImage ? 'bg-curio-900' : 'bg-atmosphere'}`}
    >
      {backgroundImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="absolute inset-0 bg-black/30" />
        </>
      )}
      <div className="absolute inset-0">
        <ViewerCanvas
          gltf={gltf}
          cameraMode={cameraMode}
          wireframe={wireframe}
          transparency={transparency}
          lighting={lighting}
          environment={environment}
          annotations={modelAnnotations}
          activeId={activeId}
          onSelectAnnotation={setActiveId}
          onModelReady={(model) => track('model.ready', { name: model?.name })}
          onCameraReady={(controls, state) => {
            controlsRef.current = controls;
            cameraStateRef.current = state;
          }}
          dpr={dpr}
          onCameraMove={handleCameraMove}
          onCameraEnd={handleCameraEnd}
          onCanvasReady={(gl) => {
            glRef.current = gl;
          }}
          rotationY={rotation}
        />
      </div>

      <div className="absolute inset-x-3 top-3 md:inset-x-6 md:top-6 z-20">
        <div className="glass-panel rounded-2xl px-4 py-3 md:px-5 md:py-4 flex items-start gap-3 md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-300">Curio Viewer</p>
            <h1 className="font-display text-lg md:text-2xl truncate">{metadata?.title || '3D Model'}</h1>
            <p className="hidden md:block text-sm text-white/70 max-w-2xl line-clamp-1">{metadata?.description}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-xs text-white/80">
              <span className="rounded-full bg-white/10 px-3 py-1">{studentMode || 'learn'}</span>
              <span className="rounded-full bg-white/10 px-3 py-1">{quality}</span>
              <span className="rounded-full bg-white/10 px-3 py-1">{fps} FPS</span>
            </div>
            <button
              className="floating-button rounded-xl px-3 py-2 text-xs"
              onClick={() => setInspectorOpen((prev) => !prev)}
            >
              {inspectorOpen ? '📚 Hide' : '📚 Learn'}
            </button>
            <button
              className="floating-button rounded-xl px-3 py-2 text-xs"
              onClick={handleFullscreen}
            >
              Fullscreen
            </button>
          </div>
        </div>
      </div>

      <Toolbar
        onReset={handleReset}
        onToggleFullscreen={handleFullscreen}
        onToggleCamera={() => {
          setCameraMode((prev) => (prev === 'perspective' ? 'orthographic' : 'perspective'));
          track('camera.toggle');
        }}
        onToggleWireframe={() => {
          setWireframe((prev) => !prev);
          track('viewer.wireframe');
        }}
        onToggleLighting={() => {
          setLighting((prev) => !prev);
          track('viewer.lighting');
        }}
        onToggleEnvironment={() => {
          setEnvironmentIndex((prev) => prev + 1);
          track('viewer.environment');
        }}
        onToggleTransparency={(value) => {
          setTransparency(value);
          track('viewer.transparency');
        }}
        onScreenshot={handleScreenshot}
        cameraMode={cameraMode}
        wireframe={wireframe}
        lighting={lighting}
        transparency={transparency}
        environment={environment}
      />

      <AnimatePresence>
        {inspectorOpen && (
          <motion.aside
            className="absolute right-3 top-24 bottom-3 md:right-6 md:top-28 md:bottom-6 z-20 w-80 flex flex-col"
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            <LearningHub
              metadata={metadata}
              annotations={modelAnnotations}
              activeAnnotationId={activeId}
              onSelectAnnotation={setActiveId}
              onClose={() => setInspectorOpen(false)}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      <AIPanel open={aiOpen} onClose={() => setAiOpen(false)} annotation={active} />
      <ARPanel open={arOpen} onClose={() => setArOpen(false)} arUrl={arUrl} />

      <AnimatePresence>
        {showAnnotationEditor && (
          <motion.div
            className="absolute left-3 bottom-3 md:left-6 md:bottom-6 z-20"
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            <AnnotationEditor
              annotations={modelAnnotations}
              onAdd={handleAddAnnotation}
              onUpdate={handleUpdateAnnotation}
              onDelete={handleDeleteAnnotation}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isRotating && (
          <motion.div
            className="absolute left-3 md:left-6 z-20"
            style={{ bottom: showAnnotationEditor ? 'calc(360px + 2rem)' : '2rem' }}
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            <RotationControl
              onRotationChange={setRotation}
              isRotating={isRotating}
              setIsRotating={setIsRotating}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute left-3 bottom-3 md:left-6 md:bottom-6 z-20 flex flex-col gap-2">
        <button
          className={`floating-button px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            isRotating ? 'bg-green-500/20 border border-green-400/40' : ''
          }`}
          onClick={() => setIsRotating(!isRotating)}
          title="360° Auto Rotation"
        >
          🔄 Rotate
        </button>
        <button
          className={`floating-button px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            showAnnotationEditor ? 'bg-yellow-500/20 border border-yellow-400/40' : ''
          }`}
          onClick={() => setShowAnnotationEditor(!showAnnotationEditor)}
          title="Manage Annotations"
        >
          📌 Edit
        </button>
      </div>

      <div className="absolute right-4 bottom-4 md:right-6 md:bottom-6 z-20 flex gap-2">
        <button
          className={`floating-button px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            aiOpen ? 'bg-purple-500/20 border border-purple-400/40' : ''
          }`}
          onClick={() => setAiOpen((prev) => !prev)}
          title="Ask AI"
        >
          ✨ AI
        </button>
        <button
          className={`floating-button px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            arOpen ? 'bg-blue-500/20 border border-blue-400/40' : ''
          }`}
          onClick={() => setArOpen((prev) => !prev)}
          title="AR Mode"
        >
          📱 AR
        </button>
      </div>

      <AnimatePresence>
        {showHints && (
          <motion.div
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 glass-panel rounded-2xl px-4 py-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <p className="text-xs text-white/80">
              Drag to rotate model | Scroll to zoom | Click hotspots to inspect
            </p>
            <button className="mt-2 text-[11px] text-cyan-300" onClick={() => setShowHints(false)}>
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="absolute inset-0 grid place-items-center z-30">
          <div className="glass-panel rounded-2xl px-6 py-4 text-sm text-red-200 max-w-sm">
            <p className="font-semibold mb-2">Failed to load model</p>
            <p className="text-xs text-red-100 font-mono break-words">
              {error?.message || 'Unknown error occurred'}
            </p>
            <p className="text-xs text-white/50 mt-3">
              Try uploading a .glb file instead or check the browser console for more details.
            </p>
          </div>
        </div>
      )}

      {progress < 100 && !error && (
        <Loader label="Loading immersive model" progress={progress} />
      )}
    </div>
  );
}
