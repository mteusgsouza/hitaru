import { Button } from '@hitaru/ui';
import { useState } from 'react';
import { FeedbackBox } from './FeedbackBox';

interface ConfirmDeleteProps {
  /** Ex.: "Apagar deck". */
  title: string;
  question: string;
  /** O que some e o que fica. */
  consequence: string;
  busy: boolean;
  onConfirm: () => void;
}

/** Apagar em dois toques, explicando antes o que se perde. */
export function ConfirmDelete({ title, question, consequence, busy, onConfirm }: ConfirmDeleteProps) {
  const [open, setOpen] = useState(false);
  if (!open) return <Button title={title} variant="ghost" disabled={busy} onPress={() => setOpen(true)} />;
  return (
    <>
      <FeedbackBox tone="error" title={question} message={`${consequence} Não dá para desfazer.`} />
      <Button title={`${title} para sempre`} variant="accent" loading={busy} onPress={onConfirm} />
      <Button title="Cancelar" variant="secondary" disabled={busy} onPress={() => setOpen(false)} />
    </>
  );
}
