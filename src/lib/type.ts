interface Word {
  time: string;
  text: string;
}

interface Line {
  time: string;
  word: Word[];
}

export type { Word, Line };
