export interface DeckItem {
  _id: string;
  title: string;
  description?: string;
  cardCount: number;
  createdAt: string;
}

export interface FlashcardItem {
  _id: string;
  deck: string;
  word: string;
  ipa: string;
  audioUkUrl?: string;
  audioFallbackUrl?: string;
  englishMeaning: string;
  banglaMeaning: string;
  exampleSentence: string;
  exampleBangla: string;
  isFavorite: boolean;
  masteryStatus: "learning" | "known";
}