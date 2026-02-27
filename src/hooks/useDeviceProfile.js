import { useMemo } from 'react';

export default function useDeviceProfile() {
  return useMemo(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const memory = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    const quality = isMobile || memory <= 4 ? 'low' : memory >= 8 && cores >= 8 ? 'high' : 'mid';
    const dpr = quality === 'low' ? 1 : quality === 'mid' ? Math.min(1.5, window.devicePixelRatio) : Math.min(2, window.devicePixelRatio);
    return { isTouch, isMobile, memory, cores, quality, dpr };
  }, []);
}
