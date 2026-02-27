import * as THREE from 'three';

export function fitCameraToBounds(camera, controls, object, padding = 1.2) {
  if (!object) return;
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  let cameraZ = Math.abs(maxDim / (2 * Math.tan(fov / 2))) * padding;

  camera.position.set(center.x, center.y, center.z + cameraZ);
  camera.near = maxDim / 100;
  camera.far = maxDim * 100;
  camera.updateProjectionMatrix();

  if (controls) {
    controls.target.copy(center);
    controls.update();
  }
}

export function getDefaultCameraState(camera) {
  return {
    position: camera.position.clone(),
    rotation: camera.rotation.clone(),
    zoom: camera.zoom
  };
}

export function restoreCameraState(camera, controls, state) {
  if (!state) return;
  camera.position.copy(state.position);
  camera.rotation.copy(state.rotation);
  camera.zoom = state.zoom;
  camera.updateProjectionMatrix();
  if (controls) {
    controls.update();
  }
}
