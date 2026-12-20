import { createAdminServerClient } from "../lib/supabase/admin";
import { evaluateArticleQuality, isFreshArticle, isRelevantComicStory } from "../lib/news/classifier";

type StoryRow = {
  id: string;
  headline: string;
  summary: string | null;
  source: string;
  published_at: string | null;
  archived_at: string | null;
};

async function main() {
  const db = createAdminServerClient();
  const { data, error } = await db
    .from("pp_news_stories")
    .select("id,headline,summary,source,published_at,archived_at")
    .is("archived_at", null)
    .limit(50000);

  if (error) throw new Error(`Could not read news stories: ${error.message}`);

  const rows = (data || []) as StoryRow[];
  const now = new Date().toISOString();
  const rejected = rows.filter((story) => {
    const fresh = isFreshArticle(story.published_at, 45);
    const relevant = isRelevantComicStory(story.source, story.headline, story.summary);
    const quality = evaluateArticleQuality(story.headline, story.summary).admit;
    return !fresh || !relevant || !quality;
  });

  let archived = 0;
  for (let i = 0; i < rejected.length; i += 100) {
    const ids = rejected.slice(i, i + 100).map((story) => story.id);
    const { error: updateError } = await db
      .from("pp_news_stories")
      .update({ archived_at: now })
      .in("id", ids);
    if (updateError) throw new Error(`Could not archive news noise: ${updateError.message}`);
    archived += ids.length;
  }

  console.log(`Scanned active stories: ${rows.length}`);
  console.log(`Archived stale/off-topic stories: ${archived}`);
  console.log(`Stories remaining active: ${rows.length - archived}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
