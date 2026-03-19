export interface LabSettings {
  studentName: string;
  teacherName: string;
  date: string;
  ageLevel: number;
  rewards: string;
  pageFrameStyle: string;
  heroTopics: string;
  heroCount: string;
  heroSize: string;
  compositionDensity: string;
  fullColor: boolean;
  wordSearchWords: string;
  generateBatch: number;
  parentsSignature: boolean;
  outlineWeight: number;
  positioning: string;
  enableBackground: boolean;
  pages: number;
  format: string;
  tracingRows: { text: string; count: number }[];
  apiKeys: {
    gemini: string;
    openai: string;
    grok: string;
  };
}

export interface WordSearchData {
  grid: string[][];
  words: string[];
  foundWords: string[];
}

export interface HiddenObjectData {
  title: string;
  imageUrl: string;
  objectsToFind: { id: string; name: string; icon: string; found: boolean }[];
}

export type PageType = 'word-search' | 'hidden-object' | 'coloring';

export interface Page {
  id: string;
  type: PageType;
  data: any;
}
