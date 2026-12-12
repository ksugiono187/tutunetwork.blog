export interface SearchItem {
  url: string;
  title: string;
  description: string;
  categoryName: string;
  tags: string[];
  headings: string[];
  seriesTitle?: string;
  pubDate?: string;
  readingTimeText?: string;
}

const normalize = (value: string) => value.normalize('NFKC').toLowerCase();

export function matchSearchItems(items: SearchItem[], query: string): SearchItem[] {
  const phrase = normalize(query).trim();
  if (!phrase) return items;
  const terms = [...new Set(phrase.split(/\s+/))];

  return items.map((item) => {
    const title = normalize(item.title);
    const fields: Array<[string[], number]> = [
      [[title], 12],
      [item.tags, 7],
      [[item.categoryName, item.seriesTitle ?? ''], 5],
      [item.headings, 4],
      [[item.description], 3],
    ];
    const normalizedFields = fields.map(([values, weight]) => ({
      values: values.map(normalize),
      weight,
    }));
    let score = title === phrase ? 40 : title.includes(phrase) ? 16 : 0;
    for (const term of terms) {
      const hit = normalizedFields.find(({ values }) => values.some((value) => value.includes(term)));
      if (!hit) return { item, score: 0 };
      score += hit.weight;
    }
    return { item, score };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

let indexRequest: Promise<SearchItem[]> | undefined;

export function loadSearchIndex(): Promise<SearchItem[]> {
  indexRequest ??= fetch('/search-index.json').then(async (response) => {
    if (!response.ok) throw new Error('Search index is unavailable');
    return (await response.json()) as SearchItem[];
  }).catch((error) => {
    indexRequest = undefined;
    throw error;
  });
  return indexRequest;
}
