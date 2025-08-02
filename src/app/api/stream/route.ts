import { NextRequest, NextResponse } from 'next/server';
import torrentStream from 'torrent-stream';
import mime from 'mime-types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const magnet = searchParams.get('magnet');

  if (!magnet) {
    return new NextResponse('Missing magnet URI', { status: 400 });
  }

  return new Promise((resolve, reject) => {
    const engine = torrentStream(magnet);

    engine.on('ready', () => {
      // Find the largest file (usually the video file)
      const file = engine.files.reduce((a, b) => (a.length > b.length ? a : b));

      const mimeType = mime.lookup(file.name) || 'application/octet-stream';

      const stream = file.createReadStream();

      // The stream needs to be a ReadableStream, I'll convert the node stream
      const readableStream = new ReadableStream({
        start(controller) {
          stream.on('data', (chunk) => {
            controller.enqueue(chunk);
          });
          stream.on('end', () => {
            controller.close();
          });
          stream.on('error', (err) => {
            controller.error(err);
          });
        },
      });

      const response = new NextResponse(readableStream, {
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(file.length),
        },
      });
      resolve(response);
    });

    engine.on('error', (err) => {
      console.error(err);
      reject(new NextResponse('Failed to stream torrent', { status: 500 }));
    });
  });
}
