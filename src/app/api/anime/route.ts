import { NextResponse } from 'next/server';
import { Client, Filters, RunTimes, Scraper } from 'nyaa.si-client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || 'one piece';

    const client = new Client({
      runTime: RunTimes.Cheerio,
    });

    await client.initialize();

    const scraper = new Scraper({
      client,
      pagesToLoad: 1,
    });

    const results = await scraper.search(query, {
      filter: {
        category: 'anime',
        filter: Filters.NoFilter,
      },
      page: 1,
    });

    return NextResponse.json(results.getData());
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch data from nyaa.si' }, { status: 500 });
  }
}
