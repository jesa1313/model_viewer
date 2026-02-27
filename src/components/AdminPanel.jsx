'use client';
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

const EMPTY_FORM = {
  id: '',
  title: '',
  description: '',
  modelUrl: '',
  backgroundImage: '',
  backgroundImageUrl: '',
  difficulty: 'medium',
  tags: ''
};

function toFormModel(model) {
  return {
    id: model?.id || '',
    title: model?.title || '',
    description: model?.description || '',
    modelUrl: model?.ModelURL || '',
    backgroundImage: model?.backgroundImage || '',
    backgroundImageUrl: model?.backgroundImageUrl || '',
    difficulty: model?.difficulty || 'medium',
    tags: Array.isArray(model?.tags) ? model.tags.join(', ') : ''
  };
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminPanel({
  models,
  selectedId,
  onSelect,
  onCreate,
  onUpdate,
  onDelete
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const selectedModel = useMemo(
    () => models.find((item) => item.id === selectedId) || null,
    [models, selectedId]
  );

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const title = form.title.trim();
    const modelUrl = form.modelUrl.trim();
    if (!title || !modelUrl) {
      setError('Title and Model URL are required.');
      return;
    }

    const normalizedId = (form.id || slugify(title) || `model-${Date.now()}`).trim();
    const payload = {
      id: normalizedId,
      title,
      description: form.description.trim(),
      ModelURL: modelUrl,
      backgroundImage: form.backgroundImage.trim() || form.backgroundImageUrl.trim(),
      difficulty: form.difficulty,
      tags: form.tags
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      annotations: editingId ? selectedModel?.annotations || [] : []
    };

    if (editingId) {
      onUpdate(editingId, payload);
      setEditingId(null);
    } else {
      if (models.some((item) => item.id === normalizedId)) {
        setError('Model ID already exists. Use a unique ID.');
        return;
      }
      onCreate(payload);
    }

    onSelect(payload.id);
    setForm(EMPTY_FORM);
  };

  const handleLocalModelUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log('[AdminPanel] No file selected');
      return;
    }

    // Check file size (100MB limit)
    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max 100MB.`);
      return;
    }

    // Check file extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['glb', 'gltf', 'obj'].includes(ext)) {
      setError('Please upload a .glb, .gltf, or .obj file');
      console.warn('[AdminPanel] Invalid file extension:', ext);
      return;
    }

    try {
      console.log('[AdminPanel] Creating blob URL for:', file.name, 'Size:', (file.size / 1024 / 1024).toFixed(2), 'MB');
      const localUrl = URL.createObjectURL(file);
      
      setForm((prev) => ({
        ...prev,
        modelUrl: localUrl,
        title: prev.title || file.name.replace(/\.[^/.]+$/, '')
      }));
      setError('');
      console.log('[AdminPanel] File ready. Blob URL:', localUrl);
    } catch (err) {
      console.error('[AdminPanel] Error creating blob URL:', err);
      setError('Failed to process file. Try another file.');
    }
    
    // Reset file input so same file can be selected again
    event.target.value = '';
  };

  const handleLocalBackgroundUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log('[AdminPanel] No background file selected');
      return;
    }

    // Check file size (50MB limit for images)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`Image too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max 50MB.`);
      return;
    }

    // Check file extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      setError('Please upload a .jpg, .png, or .webp image');
      console.warn('[AdminPanel] Invalid image extension:', ext);
      return;
    }

    try {
      console.log('[AdminPanel] Creating blob URL for background:', file.name, 'Size:', (file.size / 1024 / 1024).toFixed(2), 'MB');
      const localUrl = URL.createObjectURL(file);
      
      setForm((prev) => ({
        ...prev,
        backgroundImage: localUrl
      }));
      setError('');
      console.log('[AdminPanel] Background ready. Blob URL:', localUrl);
    } catch (err) {
      console.error('[AdminPanel] Error creating background blob URL:', err);
      setError('Failed to process background image. Try another file.');
    }
    
    // Reset file input so same file can be selected again
    event.target.value = '';
  };

  const startEdit = (model) => {
    setEditingId(model.id);
    setForm(toFormModel(model));
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  return (
    <aside className="glass-panel-lg rounded-3xl p-5 md:p-6 h-full overflow-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/10">
        <h2 className="panel-title text-cyan-300 text-base">
          ⚙️ Model Admin
        </h2>
        {editingId && (
          <button 
            className="text-xs text-cyan-300 hover:text-cyan-200 font-semibold transition"
            onClick={cancelEdit}
          >
            ✕ Cancel Edit
          </button>
        )}
      </div>

      {/* Models List */}
      <div className="space-y-2.5 mb-6 max-h-48 overflow-y-auto pr-2">
        <p className="text-xs text-white/50 font-semibold uppercase tracking-wider mb-3">Your Models</p>
        {models.map((model) => (
          <motion.div
            key={model.id}
            className={`rounded-lg border px-3.5 py-3 transition-all cursor-pointer ${
              model.id === selectedId 
                ? 'border-cyan-400/50 bg-cyan-500/15 shadow-lg shadow-cyan-500/10' 
                : 'border-white/15 bg-white/5 hover:bg-white/8 hover:border-white/25'
            }`}
            onClick={() => onSelect(model.id)}
            whileHover={{ scale: 1.01 }}
          >
            <p className="text-sm font-semibold text-white leading-tight">{model.title}</p>
            <p className="text-[11px] text-white/50 mt-1">{model.id}</p>
            <div className="mt-2.5 flex gap-1.5">
              <button 
                className="floating-button rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all hover:shadow-md" 
                onClick={(e) => { e.stopPropagation(); startEdit(model); }}
              >
                Edit
              </button>
              <button
                className="rounded-lg border border-red-400/40 bg-red-500/15 px-2.5 py-1 text-[11px] text-red-200 hover:bg-red-500/25 font-medium transition-all"
                onClick={(e) => { e.stopPropagation(); onDelete(model.id); }}
                disabled={models.length <= 1}
                title={models.length <= 1 ? 'Cannot delete the last model' : 'Delete this model'}
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Form */}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="border-t border-white/10 pt-4">
          <p className="text-xs uppercase tracking-wider text-cyan-300 font-bold mb-4 flex items-center gap-2">
            {editingId ? '✏️ Update Model' : '➕ Create New Model'}
          </p>

          {/* Basic Info Section */}
          <div className="space-y-3.5 mb-5">
            <input
              className="input-field w-full"
              placeholder="Model ID (auto-generated if empty)"
              value={form.id}
              onChange={(event) => handleChange('id', event.target.value)}
            />
            <input
              className="input-field w-full"
              placeholder="Title *"
              value={form.title}
              onChange={(event) => handleChange('title', event.target.value)}
              required
            />
            <textarea
              className="input-field w-full resize-none"
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(event) => handleChange('description', event.target.value)}
            />
          </div>

          {/* Model Upload Section */}
          <div className="space-y-3 mb-5 p-3.5 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 rounded-lg border border-cyan-400/30">
            <label className="text-xs text-cyan-300 font-bold uppercase tracking-wider flex items-center gap-2">
              📦 Model File *
            </label>
            <input
              className="input-field w-full"
              placeholder="Model URL (.glb/.gltf/.obj)"
              value={form.modelUrl}
              onChange={(event) => handleChange('modelUrl', event.target.value)}
              required
            />
            <div className="relative">
              <label htmlFor="file-upload" className="block text-xs text-cyan-300 font-semibold cursor-pointer hover:text-cyan-200 transition mb-2">
                📁 Or upload from computer
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".glb,.gltf,.obj"
                className="block w-full text-xs text-white/70 cursor-pointer 
                  file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 
                  file:bg-cyan-500/20 file:text-cyan-200 file:font-semibold
                  hover:file:bg-cyan-500/30 transition"
                onChange={handleLocalModelUpload}
              />
              <p className="mt-1.5 text-[10px] text-white/50">Supported: .glb • .gltf • .obj • Max ~100MB</p>
            </div>
          </div>

          {/* Background Section */}
          <div className="space-y-3 mb-5 p-3.5 bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-lg border border-purple-400/30">
            <label className="text-xs text-purple-300 font-bold uppercase tracking-wider flex items-center gap-2">
              🎨 Background (Optional)
            </label>
            <input
              className="input-field w-full"
              placeholder="Background Image URL"
              value={form.backgroundImage}
              onChange={(event) => handleChange('backgroundImage', event.target.value)}
            />
            <div className="relative">
              <label htmlFor="bg-upload" className="block text-xs text-purple-300 font-semibold cursor-pointer hover:text-purple-200 transition mb-2">
                📸 Or upload from computer
              </label>
              <input
                id="bg-upload"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="block w-full text-xs text-white/70 cursor-pointer
                  file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 
                  file:bg-purple-500/20 file:text-purple-200 file:font-semibold
                  hover:file:bg-purple-500/30 transition"
                onChange={handleLocalBackgroundUpload}
              />
              <p className="mt-1.5 text-[10px] text-white/50">Supported: .jpg • .png • .webp • Max ~50MB</p>
            </div>
            {form.backgroundImage && (
              <motion.div 
                className="rounded-lg border border-white/10 overflow-hidden mt-3" 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <p className="text-xs text-white/60 px-3 py-2 bg-white/5">Background Preview</p>
                <img
                  src={form.backgroundImage}
                  alt="Background"
                  className="w-full h-24 object-cover"
                />
                <button
                  type="button"
                  className="w-full px-3 py-1.5 text-xs text-red-200 hover:bg-red-500/10 transition font-medium"
                  onClick={() => handleChange('backgroundImage', '')}
                >
                  ✕ Clear Background
                </button>
              </motion.div>
            )}
          </div>

          {/* Metadata Section */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div>
              <label className="text-xs text-white/60 font-semibold block mb-2">Difficulty</label>
              <select
                className="input-field w-full"
                value={form.difficulty}
                onChange={(event) => handleChange('difficulty', event.target.value)}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-white/60 font-semibold block mb-2">Tags</label>
              <input
                className="input-field w-full"
                placeholder="anatomy, bio..."
                value={form.tags}
                onChange={(event) => handleChange('tags', event.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div 
            className="rounded-lg bg-red-500/15 border border-red-400/30 p-3"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs text-red-200 font-medium">{error}</p>
          </motion.div>
        )}

        {/* Submit Button */}
        <button 
          className="floating-button w-full rounded-lg py-3 text-sm font-bold transition-all hover:shadow-lg" 
          type="submit"
        >
          {editingId ? '✓ Update Model' : '+ Add Model'}
        </button>
      </form>
    </aside>
  );
}
