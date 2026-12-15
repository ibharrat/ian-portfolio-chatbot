// Types text out at a natural, human pace: slightly uneven keystrokes, with short pauses after
// punctuation and line breaks. Works on text that is still streaming in.

const MS_PER_CHAR = 17;
const COMMA_PAUSE_MS = 80;
const SENTENCE_PAUSE_MS = 200;
const LINE_PAUSE_MS = 140;
/** More waiting text than this speeds the typing up in proportion, so long answers don't drag. */
const COMFORTABLE_BACKLOG = 500;

function delayAfter(text: string, i: number): number {
  const char = text[i];
  const endsWord = i + 1 >= text.length || /\s/.test(text[i + 1]);
  let delay = MS_PER_CHAR * (0.6 + Math.random() * 0.8);
  if (char === "\n") delay += LINE_PAUSE_MS;
  else if (endsWord && /[.!?]/.test(char)) delay += SENTENCE_PAUSE_MS;
  else if (endsWord && /[,;:–—]/.test(char)) delay += COMMA_PAUSE_MS;
  return delay;
}

/** Tidies half-typed markdown, so a raw "**" or "[" never shows while its other half is pending. */
export function closeMarkdown(typed: string): string {
  let text = typed.replace(/\[([^\]\n]*)\]?$/, "$1");
  if (/(^|[^*])\*$/.test(text)) text = text.slice(0, -1);
  for (const mark of text.includes("```") ? ["**"] : ["**", "`"]) {
    if (text.split(mark).length % 2 === 0) {
      text = text.endsWith(mark) ? text.slice(0, -mark.length) : text.trimEnd() + mark;
    }
  }
  return text;
}

interface TypewriterOptions {
  /** All the text received so far. */
  getText: () => string;
  /** Whether getText() is complete. */
  isComplete: () => boolean;
  onType: (typed: string) => void;
}

/** Starts typing. `done` resolves when everything is typed, or when `stop` is called. */
export function startTypewriter({ getText, isComplete, onType }: TypewriterOptions) {
  let rafId = 0;
  let finish = () => {};
  const done = new Promise<void>((resolve) => {
    finish = resolve;
  });

  let length = 0;
  let nextAt = performance.now();

  const frame = (now: number) => {
    const text = getText();
    const complete = isComplete();
    const before = length;

    // Nothing to type yet: don't bank the waiting time, or the next words would burst out
    if (length >= text.length) nextAt = now;

    while (length < text.length && nextAt <= now) {
      // A link's URL isn't typed: once its label is done, the whole link lands together
      if (text[length] === "]" && (text[length + 1] === "(" || length + 1 === text.length)) {
        const end = text.indexOf(")", length);
        if (end === -1 && !complete) {
          nextAt = now;
          break;
        }
        if (end !== -1 && text[length + 1] === "(") length = end;
      }
      const speedUp = Math.max(1, (text.length - length) / COMFORTABLE_BACKLOG);
      nextAt += delayAfter(text, length) / speedUp;
      length++;
    }

    const finished = complete && length >= text.length;
    if (length !== before || finished) {
      const typed = text.slice(0, length);
      onType(finished ? typed : closeMarkdown(typed));
    }
    if (finished) finish();
    else rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);

  return {
    done,
    stop: () => {
      cancelAnimationFrame(rafId);
      finish();
    },
  };
}
