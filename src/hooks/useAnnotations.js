import { useMemo, useState } from 'react';

export default function useAnnotations(metadata) {
  const annotations = useMemo(() => metadata?.annotations || [], [metadata]);
  const [activeId, setActiveId] = useState(annotations[0]?.id || null);
  const active = useMemo(
    () => annotations.find((item) => item.id === activeId) || null,
    [annotations, activeId]
  );

  return {
    annotations,
    active,
    activeId,
    setActiveId
  };
}
