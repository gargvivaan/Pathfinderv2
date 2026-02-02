import { NextRequest, NextResponse } from "next/server";

/**
 * Search YouTube and return the first video URL.
 * Uses YOUTUBE_API_KEY when set; otherwise parses the search page.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  if (!q || typeof q !== "string" || q.trim().length === 0) {
    return NextResponse.json(
      { error: "Search query required", url: null },
      { status: 400 }
    );
  }

  const query = q.trim();

  // Try YouTube Data API first (when key is set)
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&maxResults=1&order=relevance&key=${apiKey}`
      );

      if (res.ok) {
        const data = (await res.json()) as {
          items?: Array<{ id?: { videoId?: string } }>;
        };
        const videoId = data.items?.[0]?.id?.videoId;
        if (videoId) {
          return NextResponse.json({
            url: `https://www.youtube.com/watch?v=${videoId}`,
            videoId,
          });
        }
      }
    } catch (e) {
      console.error("YouTube API error:", e);
    }
  }

  // Fallback: fetch search page and extract first video ID (works without API key)
  try {
    const searchRes = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      }
    );
    const html = await searchRes.text();

    // First video ID in search results (YouTube IDs are 11 chars)
    const videoIdMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    if (videoIdMatch) {
      return NextResponse.json({
        url: `https://www.youtube.com/watch?v=${videoIdMatch[1]}`,
        videoId: videoIdMatch[1],
      });
    }
  } catch (e) {
    console.error("YouTube search page parse error:", e);
  }

  return NextResponse.json(
    { error: "No video found", url: null },
    { status: 200 }
  );
}
