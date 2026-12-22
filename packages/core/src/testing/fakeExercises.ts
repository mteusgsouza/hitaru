import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import type { SpeechOutcome, SpeechRecognizer } from '../exercises/SpeechRecognizer';

/** Sabe escrever qualquer kana ou kanji. */
export class FakeHandwriting implements HandwritingLibrary {
  canWrite = (text: string) => /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+$/u.test(text);
}

/** "Ouve" as respostas preparadas, uma por chamada. */
export class FakeSpeechRecognizer implements SpeechRecognizer {
  available = true;
  stopped = 0;
  constructor(readonly outcomes: SpeechOutcome[] = []) {}
  isAvailable = () => this.available;
  listen = async (): Promise<SpeechOutcome> => this.outcomes.shift() ?? { failure: 'silence' };
  stop = () => void this.stopped++;
}
