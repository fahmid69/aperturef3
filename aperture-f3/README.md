# APERTURE f/3 — Photography Archive

A retro editorial photography portfolio that reads images from a public Google Drive folder.

## Features

- Public, responsive masonry gallery
- Google Drive folder listing via Drive API
- Newest-first ordering by Google Drive `createdTime` (upload/creation date)
- Daily cached refresh (24-hour revalidation)
- Year filter and full-screen lightbox
- No EXIF capture-date sorting

## 1. Prepare Google Drive

The folder is configured as:

`https://drive.google.com/drive/folders/1SNM1r2DE_Fgcbnr2ttyauyp0OKvokYLn`

Set **General access → Anyone with the link → Viewer**. Images inside the folder must also be publicly viewable. For a public portfolio, anyone will be able to see the displayed photographs.

## 2. Create a Google Drive API key

1. Open https://console.cloud.google.com/
2. Create or select a Google Cloud project.
3. Enable **Google Drive API** in APIs & Services → Library.
4. Go to APIs & Services → Credentials → Create credentials → API key.
5. Restrict the key to the Google Drive API. If using server-side restrictions, choose an appropriate server/IP restriction supported by your deployment environment.
6. Copy `.env.example` to `.env.local` and add the key:

```env
GOOGLE_DRIVE_API_KEY=your_key_here
GOOGLE_DRIVE_FOLDER_ID=1SNM1r2DE_Fgcbnr2ttyauyp0OKvokYLn
```

Do not put the API key in client-side React code or commit `.env.local` to Git.

## 3. Run locally

Requires Node.js 18.17 or newer.

```bash
npm install
cp .env.example .env.local
# Edit .env.local and paste your API key
npm run dev
```

Open http://localhost:3000.

## 4. Deploy to Vercel

1. Push this project to a private or public GitHub repository.
2. Import the repository at https://vercel.com/new.
3. Add `GOOGLE_DRIVE_API_KEY` and `GOOGLE_DRIVE_FOLDER_ID` under Project → Settings → Environment Variables.
4. Deploy.

The API route caches the Drive listing for 24 hours and revalidates on the next request after the cache expires. This avoids querying Drive on every page visit.

## Sorting behavior

The API asks Google Drive to order files by `createdTime desc`, then sorts the returned results again by `createdTime` descending. This is Google Drive's file creation/upload timestamp, **not** EXIF `DateTimeOriginal` and not `modifiedTime`.

## Notes / limitations

- Drive's `createdTime` is the file creation time in Drive. If a file is copied into Drive, the copy's creation time is used.
- This starter reads images directly from the shared folder. It does not copy photos into another storage provider.
- Drive thumbnail and preview endpoints can have limitations for very large images, unsupported formats, or files that Google cannot preview.
- Only image MIME types are included. Subfolders are not traversed.
- If the folder is not publicly readable, the API may return an error. Do not make the API key public; keep it in server environment variables.
