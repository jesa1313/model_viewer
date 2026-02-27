import { useEffect, useState } from 'react';
import { getCachedModel, setCachedModel } from '../utils/modelCache.js';

export default function useGLTFModel(url) {
  const [state, setState] = useState({
    gltf: null,
    progress: 0,
    error: null
  });

  useEffect(() => {
    if (!url) return;
    let active = true;

    const cached = getCachedModel(url);
    if (cached) {
      setState({ gltf: cached, progress: 100, error: null });
      return;
    }

    setState({ gltf: null, progress: 0, error: null });

    const isOBJ = url.includes('.obj');

    const load = async () => {
      try {
        if (isOBJ) {
          // Load OBJ file
          await loadOBJ(url, active, setState);
        } else {
          // Load GLTF/GLB file
          await loadGLTF(url, active, setState);
        }
      } catch (error) {
        if (!active) return;
        console.error('[useGLTFModel] Error:', error?.message || error);
        const errorMessage = error?.message || 'Failed to load model';
        setState({ gltf: null, progress: 0, error: { message: errorMessage, originalError: error } });
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [url]);

  return state;
}

async function loadOBJ(url, active, setState) {
  console.log('[useGLTFModel] Loading OBJ model:', url);

  const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
  const loader = new OBJLoader();

  if (url.startsWith('blob:')) {
    // Handle blob URLs for OBJ
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    
    const text = await response.text();
    console.log('[useGLTFModel] Fetched OBJ blob, size:', (text.length / 1024).toFixed(2), 'KB');

    try {
      const group = loader.parse(text);
      if (!active) return;
      
      // Wrap OBJ group in a compatible scene structure
      const gltf = {
        scene: group,
        scenes: [group],
        animations: [],
        asset: { version: '2.0' }
      };

      console.log('[useGLTFModel] OBJ model parsed successfully');
      setCachedModel(url, gltf);
      setState({ gltf, progress: 100, error: null });
    } catch (parseError) {
      throw new Error(`Failed to parse OBJ: ${parseError.message}`);
    }
  } else {
    // Handle regular URLs for OBJ
    loader.load(
      url,
      (group) => {
        if (!active) return;
        
        // Wrap OBJ group in a compatible scene structure
        const gltf = {
          scene: group,
          scenes: [group],
          animations: [],
          asset: { version: '2.0' }
        };

        console.log('[useGLTFModel] OBJ model loaded successfully');
        setCachedModel(url, gltf);
        setState({ gltf, progress: 100, error: null });
      },
      (event) => {
        if (!active) return;
        if (event.total) {
          const progress = Math.round((event.loaded / event.total) * 100);
          console.log('[useGLTFModel] OBJ loading progress:', progress + '%');
          setState((prev) => ({ ...prev, progress }));
        }
      },
      (error) => {
        if (!active) return;
        console.error('[useGLTFModel] Failed to load OBJ:', url, error);
        const errorMessage = error?.message || 'Unable to load OBJ model';
        setState({ gltf: null, progress: 0, error: { message: errorMessage, originalError: error } });
      }
    );
  }
}

async function loadGLTF(url, active, setState) {
  console.log('[useGLTFModel] Loading GLTF model:', url);

  const [{ GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }] = await Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/loaders/DRACOLoader.js'),
    import('three/examples/jsm/libs/meshopt_decoder.module.js')
  ]);

  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/v1/decoders/');
  loader.setDRACOLoader(draco);
  loader.setMeshoptDecoder(MeshoptDecoder);

  if (url.startsWith('blob:')) {
    // Handle blob URLs for GLTF/GLB
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    
    const arrayBuffer = await response.arrayBuffer();
    const fileType = url.includes('.gltf') ? 'gltf' : 'glb';
    
    console.log('[useGLTFModel] Fetched blob, parsing as', fileType, 'Size:', (arrayBuffer.byteLength / 1024 / 1024).toFixed(2), 'MB');
    
    try {
      const gltf = await loader.parseAsync(arrayBuffer, url);
      if (!active) return;
      console.log('[useGLTFModel] GLTF model parsed successfully');
      setCachedModel(url, gltf);
      setState({ gltf, progress: 100, error: null });
    } catch (parseError) {
      throw new Error(`Failed to parse model: ${parseError.message}`);
    }
  } else {
    // Handle regular URLs for GLTF/GLB
    loader.load(
      url,
      (gltf) => {
        if (!active) return;
        console.log('[useGLTFModel] GLTF model loaded successfully');
        setCachedModel(url, gltf);
        setState({ gltf, progress: 100, error: null });
      },
      (event) => {
        if (!active) return;
        if (event.total) {
          const progress = Math.round((event.loaded / event.total) * 100);
          console.log('[useGLTFModel] GLTF loading progress:', progress + '%');
          setState((prev) => ({ ...prev, progress }));
        }
      },
      (error) => {
        if (!active) return;
        console.error('[useGLTFModel] Failed to load GLTF:', url, error);
        const errorMessage = error?.message || 'Unable to load model file';
        setState({ gltf: null, progress: 0, error: { message: errorMessage, originalError: error } });
      }
    );
  }
}
