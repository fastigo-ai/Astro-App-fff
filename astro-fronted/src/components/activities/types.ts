export type ActivityContentType = 'audio' | 'video' | 'photo' | 'reading' | 'quiz' | 'game' | 'meeting';

export interface GameConfig {
  gameType: 'memory' | 'cravings' | 'myths' | 'kicks';
  instructions?: string;
  targetScore?: number;
}

export interface MediaAttachmentItem {
  id: string;
  mediaType: 'image' | 'audio' | 'video';
  title: string;
  description?: string;
  url: string;
}

export interface GalleryPhotoItem {
  id: string;
  url: string;
  caption?: string;
}

export interface ReadingPageItem {
  id: string;
  pageNumber: number;
  heading: string;
  body: string;
  imageUrl?: string;
}

export interface QuizOptionItem {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestionItem {
  id: string;
  questionText: string;
  explanation?: string;
  order: number;
  options: QuizOptionItem[];
  attachments: MediaAttachmentItem[];
}

export interface QuizConfig {
  instructions: string;
  passingPercentage: number;
  timeLimitMinutes?: number;
  maxAttempts: number;
  randomizeQuestions: boolean;
  showAnswersAfterSubmit: boolean;
  displayMode: 'one_by_one' | 'all';
  quizAttachments: MediaAttachmentItem[];
  questions: QuizQuestionItem[];
}

export interface TagRecord {
  id: string;
  title: string;
  description?: string;
  status: 'active' | 'inactive';
}
