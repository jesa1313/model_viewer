'use client';
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function AnnotationEditor({ annotations, onAdd, onUpdate, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    label: '',
    title: '',
    description: '',
    position: [0, 0, 0]
  });

  const handleEdit = (annotation) => {
    setEditingId(annotation.id);
    setForm({
      label: annotation.label,
      title: annotation.title,
      description: annotation.description || '',
      position: annotation.position || [0, 0, 0]
    });
  };

  const handleSave = () => {
    if (!form.title || !form.label) {
      alert('Title and Label are required');
      return;
    }

    if (editingId) {
      onUpdate(editingId, form);
      setEditingId(null);
    } else {
      onAdd({
        id: `ann-${Date.now()}`,
        ...form
      });
    }

    setForm({ label: '', title: '', description: '', position: [0, 0, 0] });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ label: '', title: '', description: '', position: [0, 0, 0] });
  };

  if (!isOpen) {
    return (
      <button
        className="floating-button px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
        onClick={() => setIsOpen(true)}
        title="Add or manage annotations"
      >
        <Plus size={16} />
        <span>Add Annotation</span>
      </button>
    );
  }

  return (
    <div className="glass-panel-lg rounded-3xl p-5 space-y-4 w-96 animate-fade-in-up shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="panel-title text-cyan-300">
          <Edit2 size={18} />
          {editingId ? 'Edit Annotation' : 'Add New Annotation'}
        </h3>
        <button
          className="p-2 hover:bg-white/10 rounded-lg transition text-white/70 hover:text-white"
          onClick={() => {
            setIsOpen(false);
            handleCancel();
          }}
          title="Close"
        >
          <X size={18} />
        </button>
      </div>

      <div className="divider"></div>

      <div className="space-y-3.5">
        {/* Label Input */}
        <div>
          <label className="text-xs text-cyan-300 font-semibold block mb-2 uppercase tracking-wider">Label (Number/Letter)</label>
          <input
            type="text"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            placeholder="e.g., 1, A, ★"
            className="input-field w-full"
          />
          <p className="text-[10px] text-white/50 mt-1">💡 How this point appears in the 3D view</p>
        </div>

        {/* Title Input */}
        <div>
          <label className="text-xs text-cyan-300 font-semibold block mb-2 uppercase tracking-wider">Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Left Ventricle, Mitral Valve"
            className="input-field w-full"
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="text-xs text-cyan-300 font-semibold block mb-2 uppercase tracking-wider">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Explain what this part does, its function, or key characteristics..."
            rows={4}
            className="input-field w-full resize-none"
          />
        </div>

        {/* Position Input */}
        <div>
          <label className="text-xs text-cyan-300 font-semibold block mb-2 uppercase tracking-wider">Position [X, Y, Z]</label>
          <div className="flex gap-2">
            {['X', 'Y', 'Z'].map((axis, idx) => (
              <div key={idx} className="flex-1">
                <input
                  type="number"
                  step="0.1"
                  value={form.position[idx]}
                  onChange={(e) => {
                    const newPos = [...form.position];
                    newPos[idx] = parseFloat(e.target.value) || 0;
                    setForm({ ...form, position: newPos });
                  }}
                  placeholder={axis}
                  className="input-field w-full text-center"
                />
                <span className="text-[10px] text-white/40 text-center block mt-0.5">{axis}</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-white/50 mt-1">📍 Coordinates where the annotation appears on the model</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          className="flex-1 floating-button px-4 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-lg"
          onClick={handleSave}
        >
          {editingId ? '✓ Update' : '+ Add'}
        </button>
        <button
          className="flex-1 px-4 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white hover:bg-white/20 font-semibold transition-all"
          onClick={handleCancel}
        >
          Cancel
        </button>
      </div>

      {/* Existing Annotations List */}
      {annotations && annotations.length > 0 && (
        <div>
          <div className="divider"></div>
          <p className="text-xs font-semibold text-cyan-300 mb-3 uppercase tracking-wider">Existing Annotations ({annotations.length})</p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-2">
            {annotations.map((ann) => (
              <div
                key={ann.id}
                className="card group hover:bg-white/12 hover:border-cyan-400/30"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-xs font-bold text-slate-900">
                    {ann.label}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm leading-tight">{ann.title}</p>
                    <p className="text-white/60 text-xs truncate mt-0.5">{ann.description || 'No description'}</p>
                  </div>
                  <div className="flex gap-1 ml-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      className="p-1.5 text-cyan-300 hover:bg-cyan-500/20 rounded transition"
                      onClick={() => handleEdit(ann)}
                      title="Edit annotation"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      className="p-1.5 text-red-300 hover:bg-red-500/20 rounded transition"
                      onClick={() => onDelete(ann.id)}
                      title="Delete annotation"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
