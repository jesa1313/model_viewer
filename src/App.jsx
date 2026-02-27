import React, { useEffect, useMemo, useState } from 'react';
import ModelViewer from './components/ModelViewer.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import sampleMetadata from './data/sample-metadata.json';

const STORAGE_KEY = 'curio-models-v1';

function defaultModels() {
  return [
    {
      id: 'sample-heart',
      ...sampleMetadata
    }
  ];
}

export default function App() {
  const [models, setModels] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultModels();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultModels();
    } catch {
      return defaultModels();
    }
  });
  const [selectedId, setSelectedId] = useState(models[0]?.id || null);

  useEffect(() => {
    const persistableModels = models.filter((model) => !String(model?.ModelURL || '').startsWith('blob:'));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistableModels));
  }, [models]);

  useEffect(() => {
    if (!models.some((model) => model.id === selectedId)) {
      setSelectedId(models[0]?.id || null);
    }
  }, [models, selectedId]);

  const selectedModel = useMemo(
    () => models.find((model) => model.id === selectedId) || models[0] || null,
    [models, selectedId]
  );

  const handleCreateModel = (newModel) => {
    setModels((prev) => [...prev, newModel]);
  };

  const handleUpdateModel = (currentId, nextModel) => {
    setModels((prev) => prev.map((model) => (model.id === currentId ? { ...model, ...nextModel } : model)));
    if (currentId !== nextModel.id) {
      setSelectedId(nextModel.id);
    }
  };

  const handleDeleteModel = (id) => {
    setModels((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((model) => model.id !== id);
    });
  };

  return (
    <div className="min-h-screen bg-curio-900 text-white font-body p-3 md:p-4">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-4 min-h-[calc(100vh-1.5rem)] md:min-h-[calc(100vh-2rem)]">
        <div className="min-h-[70vh] xl:min-h-0">
          <ModelViewer
            modelUrl={selectedModel?.ModelURL}
            metadata={selectedModel}
            studentMode="learn"
            backgroundImage={selectedModel?.backgroundImage}
            onAnalytics={(event) => {
              console.log('[Analytics]', event);
            }}
          />
        </div>

        <AdminPanel
          models={models}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onCreate={handleCreateModel}
          onUpdate={handleUpdateModel}
          onDelete={handleDeleteModel}
        />
      </div>
    </div>
  );
}
