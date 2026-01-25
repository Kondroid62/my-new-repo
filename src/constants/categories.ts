export const CATEGORIES = {
  "food_drinks": "食品・飲料",
  "clothing": "衣類",
  "electronics": "電子機器",
  "entertainment": "エンターテインメント",
  "books": "書籍",
  "home_garden": "家庭・ガーデン",
  "beauty_health": "美容・健康",
  "sports_outdoors": "スポーツ・アウトドア",
  "other": "その他"
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export type CategoryLabel = typeof CATEGORIES[CategoryKey];