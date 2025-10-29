
export interface Case {
  id: string;
  category_en: string;
  category_ko: string;
  name_en: string;
  name_ko: string;
  description_en: string;
  description_ko: string;
  prompt_en: string;
  prompt_ko: string;
  requires_image: boolean;
}

export interface GeminiResponse {
  imageUrl: string | null;
  text: string | null;
}
