import type { AnkiImportPreview, FieldMapping, ImportAnkiResult } from '@hitaru/core';
import { useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';

export type FieldRole = keyof FieldMapping;

/** Escolher o arquivo → conferir os campos → importar. */
export function useAnkiImport() {
  const { files, previewAnkiImport, importAnkiPackage } = useServices();
  const [preview, setPreview] = useState<AnkiImportPreview | null>(null);
  const [mappings, setMappings] = useState<ReadonlyMap<number, FieldMapping>>(new Map());
  const [result, setResult] = useState<ImportAnkiResult | null>(null);
  const { run, error, busy } = useAction();

  const pick = () =>
    run(async () => {
      const file = await files.pick();
      if (!file) return;
      const next = await previewAnkiImport.execute(file.bytes);
      setMappings(new Map(next.noteTypes.map((t) => [t.id, t.mapping])));
      setPreview(next);
      setResult(null);
    });

  /** Um campo só pode ter um papel: ao escolhê-lo, ele deixa o papel que tinha. */
  const setField = (typeId: number, role: FieldRole, field: number | null) => {
    const current = mappings.get(typeId);
    if (!current || (role === 'expression' && field === null)) return;
    const { expression, reading, meaning } = current;
    const free = (value: number | null) => (value === field ? null : value);
    const next = { expression, reading: free(reading), meaning: free(meaning), [role]: field };
    setMappings(new Map(mappings).set(typeId, next));
  };

  const confirm = () =>
    run(async () => {
      if (!preview) return;
      setResult(await importAnkiPackage.execute({ pkg: preview.pkg, mappings, userId: LOCAL_USER_ID }));
      setPreview(null);
    });

  return { preview, mappings, result, error, busy, pick, setField, confirm };
}

export type AnkiImportState = ReturnType<typeof useAnkiImport>;
