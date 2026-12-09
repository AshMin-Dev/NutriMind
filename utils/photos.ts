export type Photo = { uri: string; credit: string };

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const within = (a: string[], b: string[]) => a.every((w) => b.includes(w));

async function ask(host: string, params: Record<string, string>): Promise<any> {
  const query = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', ...params });
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 6000);
  try {
    const response = await fetch(`https://${host}/w/api.php?${query.toString()}`, { signal: stop.signal });
    return response.ok ? (await response.json()).query ?? {} : {};
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Real photos for dishes the AI suggests, from the Wikipedia article about exactly that dish.
 * When there is no such article we show no photo: a picture of another dish would be a lie.
 */
export async function findPhotos(articles: string[]): Promise<(Photo | undefined)[]> {
  const titles = [...new Set(articles.map((a) => a.replace(/[|#<>[\]{}]/g, ' ').trim()).filter(Boolean))].slice(0, 20);
  if (!titles.length) return articles.map(() => undefined);
  try {
    const found = await ask('en.wikipedia.org', { titles: titles.join('|'), redirects: '1', prop: 'pageimages|description', piprop: 'thumbnail|name', pithumbsize: '960', pilimit: '20', pilicense: 'free' });
    const moved = new Map<string, string>([...(found.normalized ?? []), ...(found.redirects ?? [])].map((r: { from: string; to: string }) => [r.from, r.to]));
    const pages = new Map<string, any>((found.pages ?? []).map((p: any) => [p.title, p]));

    const hits = articles.map((article) => {
      const asked = article.trim();
      const once = moved.get(asked) ?? asked;
      const title = moved.get(once) ?? once;
      const page = pages.get(title);
      const same = within(plain(title), plain(asked)) || within(plain(asked), plain(title));
      const isFood = !/index of|disambiguation|topics referred/i.test(page?.description ?? '');
      return page?.thumbnail && same && isFood ? { file: String(page.pageimage), uri: String(page.thumbnail.source).split('?')[0] } : undefined;
    });

    const files = [...new Set(hits.flatMap((h) => (h ? [`File:${h.file.replace(/_/g, ' ')}`] : [])))];
    const details = files.length ? await ask('commons.wikimedia.org', { titles: files.join('|'), prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName' }) : {};
    const credits = new Map<string, string>((details.pages ?? []).map((p: any) => {
      const about = p.imageinfo?.[0]?.extmetadata ?? {};
      const artist = String(about.Artist?.value ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 50);
      return [p.title, [artist || 'Wikimedia Commons', about.LicenseShortName?.value].filter(Boolean).join(', ')];
    }));
    return hits.map((h) => h && { uri: h.uri, credit: credits.get(`File:${h.file.replace(/_/g, ' ')}`) ?? 'Wikimedia Commons' });
  } catch {
    return articles.map(() => undefined); // No internet or no answer: the ingredients are shown instead.
  }
}
