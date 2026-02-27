'use client';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ARPanel({ open, onClose, arUrl }) {
  const [qr, setQr] = useState('');
  const [xrSupported, setXrSupported] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;

    const generate = async () => {
      try {
        const { toDataURL } = await import('qrcode');
        const url = await toDataURL(arUrl, { margin: 1, width: 220 });
        if (active) setQr(url);
      } catch (error) {
        if (active) setQr('');
      }
    };

    generate();

    if (navigator.xr && navigator.xr.isSessionSupported) {
      navigator.xr.isSessionSupported('immersive-ar').then((supported) => {
        if (active) setXrSupported(supported);
      });
    }

    return () => {
      active = false;
    };
  }, [open, arUrl]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute right-4 bottom-4 w-[260px] glass-panel rounded-3xl p-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm">Launch AR</h3>
            <button className="text-white/60 text-xs" onClick={onClose}>Close</button>
          </div>
          <div className="mt-3 bg-white/5 rounded-2xl p-3">
            {qr ? (
              <img src={qr} alt="AR QR" className="w-full rounded-xl" />
            ) : (
              <div className="text-xs text-white/60">Generating QR...</div>
            )}
            <p className="text-[11px] text-white/60 mt-2">Scan to open the AR experience on mobile.</p>
          </div>
          <div className="mt-3">
            <button
              className="w-full rounded-xl py-2 text-xs bg-cyan-500/80 hover:bg-cyan-500"
              disabled={!xrSupported}
              title={xrSupported ? 'Start AR' : 'WebXR not supported'}
            >
              {xrSupported ? 'Start WebXR AR' : 'WebXR Unsupported'}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
