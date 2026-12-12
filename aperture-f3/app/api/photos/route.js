import { NextResponse } from "next/server";

export const revalidate = 86400; // Refresh the Drive listing at most once per 24 hours.

const API = "https://www.googleapis.com/drive/v3/files";

export async function GET() {
  const key = process.env.GOOGLE_DRIVE_API_KEY;
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

  if (!key || !folderId) {
    return NextResponse.json(
      { error: "Missing GOOGLE_DRIVE_API_KEY or GOOGLE_DRIVE_FOLDER_ID." },
      { status: 500 }
    );
  }

  try {
    const photos = [];
    let pageToken;

    do {
      const params = new URLSearchParams({
        key,
        q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
        pageSize: "1000",
        orderBy: "createdTime desc",
        fields: "nextPageToken,files(id,name,mimeType,createdTime,thumbnailLink,webViewLink,imageMediaMetadata(width,height))",
      });
      if (pageToken) params.set("pageToken", pageToken);

      const response = await fetch(`${API}?${params.toString()}`, {
        next: { revalidate: 86400 },
      });

      if (!response.ok) {
        const detail = await response.text();
        console.error("Google Drive API error:", detail);
        return NextResponse.json(
          { error: "Google Drive could not list this folder. Check sharing, API key and Drive API settings." },
          { status: response.status }
        );
      }

      const data = await response.json();
      photos.push(...(data.files || []));
      pageToken = data.nextPageToken;
    } while (pageToken);

    photos.sort((a, b) => new Date(b.createdTime || 0) - new Date(a.createdTime || 0));

    return NextResponse.json(
      {
        photos: photos.map((file) => ({
          id: file.id,
          name: file.name,
          createdTime: file.createdTime,
          width: file.imageMediaMetadata?.width || null,
          height: file.imageMediaMetadata?.height || null,
          // The browser uses Drive's public thumbnail endpoint for display.
          thumbnail: `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w1600`,
          original: `https://drive.google.com/uc?export=view&id=${encodeURIComponent(file.id)}`,
          driveUrl: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
        })),
        count: photos.length,
        refreshedAt: new Date().toISOString(),
        sort: "Google Drive createdTime, newest first",
      },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" } }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load photographs right now." }, { status: 500 });
  }
}
