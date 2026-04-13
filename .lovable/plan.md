

## Plan: Add Movie Download Feature

### Problem
The app uses third-party iframe embeds for streaming — we can't extract the actual video file URLs from those. However, we can integrate with third-party download sites that provide download links for movies/TV shows by TMDB ID.

### Approach
Add a **"Download" button** on the WatchPage and MovieDetail page that links to a third-party download aggregator site. These sites resolve TMDB IDs to downloadable files.

### Changes

**1. `src/pages/WatchPage.tsx`**
- Add a download button in the controls below the player
- The button opens a download link in a new tab using the TMDB ID

**2. `src/pages/MovieDetail.tsx`**
- Add a "Download" button next to the "Watch Now" button on the movie detail page

**3. Download URL logic**
- Use a site like `dl.vidsrc.vip` which supports TMDB-based download links:
  - Movies: `https://dl.vidsrc.vip/movie/{tmdb_id}`
  - TV: `https://dl.vidsrc.vip/tv/{tmdb_id}/{season}/{episode}`
- The link opens in a new tab so users can pick quality/format on the download page

### Technical Details
- No backend changes needed — just external links
- Download button will use `FiDownload` icon from `react-icons/fi`
- Opens in `_blank` tab with `noopener noreferrer`

