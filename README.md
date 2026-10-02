# Stellar Stream Hub

Build me a fully featured, premium streaming web application called "StreamVerse" 

using React + Vite + TailwindCSS + Supabase. It must look and feel like a 

combination of Netflix, Disney+, and a modern anime/movie hub. 

ALL features listed below must be fully implemented, hooked up, and functional 

once API keys are provided via environment variables.

=======================================================

🔑 ENVIRONMENT VARIABLES (hook all of these up):

=======================================================

- VITE_TMDB_API_KEY        → The Movie Database (TMDB) for posters, metadata, ratings

- VITE_SUPABASE_URL        → Supabase project URL

- VITE_SUPABASE_ANON_KEY   → Supabase anon public key

- VITE_ANTHROPIC_API_KEY   → Claude AI for recommendations and chatbot

- VITE_WATCHMODE_API_KEY   → WatchMode for legal streaming links (optional)

=======================================================

🎥 STREAMING SOURCES (no API key needed, public embed):

=======================================================

Use the following embed URL patterns and give each its OWN category/section:

1. VidSrc         → https://vidsrc.xyz/embed/movie/{tmdb_id}

2. VidSrc2        → https://vidsrc.to/embed/movie/{tmdb_id}

3. SuperEmbed     → https://multiembed.mov/?video_id={tmdb_id}&tmdb=1

4. SmashyStream   → https://player.smashy.stream/movie/{tmdb_id}

5. EmbedSu        → https://embed.su/embed/movie/{tmdb_id}

6. NontonGo       → https://www.nontongo.win/embed/movie/{tmdb_id}

7. AutoEmbed      → https://autoembed.co/movie/tmdb/{tmdb_id}

8. MoviesAPI      → https://moviesapi.club/movie/{tmdb_id}

9. YouTube Movies → Search YouTube Data API or embed YouTube 

                    free/public domain movies. 

                    Show a dedicated "YouTube Movies" category 

                    that pulls free, full-length movies available 

                    publicly on YouTube (search query: 

                    "full movie" filetype public). 

                    Use iframe embed: 

                    https://www.youtube.com/embed/{youtube_video_id}

10. Internet Archive (archive.org) → Free public domain films. 

    Embed: https://archive.org/embed/{identifier}

    Show as "Classic & Free Movies" category.

11. Pluto TV      → Embed public Pluto TV channels where possible.

    Show as "Pluto TV Live" category.

12. Tubi (deep link) → Show Tubi content cards that deep-link 

    to tubi.tv. Show as "Tubi Free Movies" category.

Each source must have:

- Its own labeled category row on homepage

- A server switcher inside the player so users can 

  switch between all sources without leaving the page

- A label showing which server is currently active

=======================================================

📦 CORE FEATURES (ALL MUST BE BUILT):

=======================================================

### 🏠 HOMEPAGE

- Hero banner with auto-rotating featured movies/shows (cinematic style)

- Trending Now row (TMDB trending endpoint)

- Top Rated Movies row

- Top Rated TV Shows row

- New Releases row

- Popular Anime row (TMDB genre: Animation + Japanese)

- Bollywood Movies row (TMDB region: IN)

- Korean Dramas row (TMDB with_origin_country: KR)

- YouTube Movies row (free full movies on YouTube)

- Classic & Free Movies row (Internet Archive)

- Pluto TV Live row

- Tubi Free Movies row

- Continue Watching row (from Supabase user history)

- My List / Watchlist row (from Supabase)

- Because You Watched... (AI recommendation row)

- Staff Picks row

- Hidden Gems row (low popularity but high rating from TMDB)

- Decade rows: Best of 80s, 90s, 2000s, 2010s, 2020s

- Genre rows: Action, Comedy, Horror, Sci-Fi, Romance, 

  Documentary, Thriller, Fantasy, Crime, Animation

- Random Movie Roulette button (surprise me!)

### 🔍 SEARCH & DISCOVERY

- Instant search bar with live results as you type

- Search across movies, TV shows, anime, people, and YouTube

- Filter by: genre, year, rating, language, country, streaming source

- Sort by: popularity, rating, release date, alphabetical

- Advanced search modal with all filters combined

- Voice search (Web Speech API)

- Search history (saved in Supabase)

- "Did you mean?" suggestions for typos

- Search results show which streaming sources have it available

### 🎬 MOVIE / SHOW DETAIL PAGE

- Full cinematic backdrop with blurred background

- Poster, title, tagline, rating, runtime, genres, cast, director

- Trailer auto-play (YouTube embed, muted)

- Full cast & crew section with photos (TMDB)

- Similar movies / recommended section

- User reviews section (stored in Supabase)

- Add to My List button

- Like / Dislike buttons

- Share button (copy link / social share)

- Content rating badge (PG, R, etc.)

- IMDb score + TMDB score displayed

- "Where to Watch Legally" section (WatchMode API)

- Report broken stream button

- Download link section (if source supports it)

### ▶️ VIDEO PLAYER PAGE

- Full-screen cinematic iframe player

- Server switcher bar below player (switch between all 12 sources)

- Previous Episode / Next Episode buttons (for TV shows)

- Season and Episode selector dropdown

- "Currently watching on: [Server Name]" label

- Remember playback position (Supabase)

- Theater mode toggle

- Keyboard shortcuts: Space=pause, F=fullscreen, 

  Arrow keys=seek, M=mute

- Auto-play next episode toggle

- Report this stream button

- Floating mini-player (picture-in-picture mode)

- Speed control (not all embeds support, add where possible)

### 🔐 AUTHENTICATION (Supabase)

- Sign up with email + password

- Login with email + password

- Login with Google OAuth (Supabase)

- Login with GitHub OAuth (Supabase)

- Forgot password / reset password flow

- User profile page with avatar upload

- Display name editing

- Account deletion option

- Session persistence (stay logged in)

### 👤 USER PROFILE & PERSONALIZATION

- Custom avatar (upload or choose from presets)

- Display name and bio

- Viewing history timeline

- My Watchlist / My List management

- Liked movies list

- Disliked movies list

- Ratings given by user

- Reviews written by user

- Watch time statistics (total hours watched)

- Favorite genres chart (visual)

- Recommended for you (AI powered, Claude API)

- Multiple profiles per account (like Netflix, up to 5)

- Kids mode toggle per profile (filters adult content)

- Language preference setting

- Subtitle language preference

### 🤖 AI FEATURES (Claude API)

- AI Movie Chatbot: floating chat bubble, ask anything 

  about movies, get recommendations

- "Describe a mood, get a movie" — type how you feel, 

  AI picks a film

- AI-generated personalized watchlist based on history

- AI plot summary generator

- AI "similar to" finder: paste any movie name, 

  get 10 similar picks

- Smart auto-tagging of content based on themes

- AI review sentiment analyzer

### 🌐 PROXY & SERVER SETTINGS (CRITICAL)

- Proxy Settings panel (accessible from user menu or settings page)

- Allow user to input a custom proxy URL / CORS proxy prefix

  that gets prepended to embed URLs

  Example: user enters "https://corsproxy.io/?" and all 

  embed iframes load through it

- Preset proxy options (toggleable):

  1. No Proxy (default)

  2. corsproxy.io

  3. cors-anywhere (user provides their own Heroku instance)

  4. Custom (user types their own)

- School/Work Network Bypass Tips section explaining 

  how proxies help bypass content filters

- Server Region Selector: let user pick embed server 

  region (US, EU, Asia) where sources offer regional variants

- VPN Awareness Banner: show a dismissible tip 

  "For best results on restricted networks, use a VPN"

- Proxy status indicator: green = working, red = blocked, 

  yellow = slow (test by pinging embed URL)

### 🖥️ SERVER SWITCHER (Per Player)

- Inside every player page, show a row of server buttons:

  [VidSrc] [VidSrc2] [SuperEmbed] [SmashyStream] 

  [EmbedSu] [NontonGo] [AutoEmbed] [MoviesAPI] 

  [YouTube] [Archive.org] [Pluto TV] [Tubi]

- Clicking any button reloads the iframe with that source

- Active server is highlighted

- Each server button shows a colored dot: 

  green (likely working) / grey (untested)

- User's last used server is remembered per device 

  (localStorage)

- "Try Next Server" button that auto-cycles through 

  sources if current one fails

### 📺 TV SHOW & EPISODE MANAGEMENT

- Season browser with episode thumbnails

- Episode list with titles, air dates, runtime, overview

- Next episode countdown timer

- "Skip Intro" button (manual, appears at start)

- "Skip Recap" button (manual)

- Binge mode: auto-load next episode after credits

### 🎭 CATEGORIES & GENRES (Full Pages)

- Dedicated page for every genre

- Dedicated page for every decade

- Dedicated page for every streaming source

- Dedicated "YouTube Movies" page

- Dedicated "Classic & Free" page  

- Dedicated "Anime" page

- Dedicated "Bollywood" page

- Dedicated "K-Drama" page

- Dedicated "Documentaries" page

- Dedicated "Stand-Up Comedy" page

- Dedicated "Kids & Family" page

- Dedicated "Horror" page

- Dedicated "True Crime" page

- Dedicated "Sports Movies" page

### 🌍 MULTI-LANGUAGE & ACCESSIBILITY

- UI language switcher (English, Spanish, French, 

  Portuguese, Hindi, Japanese, Korean)

- Subtitle language preference stored per user

- High contrast mode toggle

- Font size adjuster

- Screen reader friendly (ARIA labels)

- Keyboard navigation fully supported

- Color blind mode (toggle)

### 📱 RESPONSIVE DESIGN

- Fully mobile responsive

- Touch swipe for carousels on mobile

- Bottom navigation bar on mobile

- PWA ready (add to home screen support)

- Offline watchlist browsing (cached metadata)

### 🔔 NOTIFICATIONS

- In-app notification bell

- "New episode available" alerts for shows in My List

- "Now streaming on [source]" alerts

- Welcome notification on first login

- System announcement banner (admin can set)

### 📊 ADMIN PANEL (hidden route: /admin)

- Only accessible if user email matches 

  VITE_ADMIN_EMAIL env variable

- View total users count

- View most watched movies

- View most used servers

- Manually feature a movie on the homepage hero

- Post system announcements

- View and delete user reviews

- Toggle maintenance mode (shows maintenance page to users)

### ⚙️ SETTINGS PAGE

- Theme: Dark (default), Light, AMOLED Black, 

  Midnight Blue, Forest Green

- Accent color picker (6 preset colors)

- Autoplay trailers toggle

- Autoplay next episode toggle

- Default server preference

- Proxy settings (as described above)

- Subtitle default language

- Notification preferences

- Clear watch history button

- Clear search history button

- Export my data (JSON download)

- Delete account

### 🎨 VISUAL DESIGN REQUIREMENTS

- Dark mode by default, cinematic aesthetic

- Glassmorphism cards on hover

- Smooth animations and transitions (Framer Motion)

- Skeleton loading screens (no blank white flashes)

- Horizontal scroll carousels for all rows

- Lazy loading for all images

- TMDB image CDN: https://image.tmdb.org/t/p/w500{poster_path}

- Backdrop images: https://image.tmdb.org/t/p/original{backdrop_path}

- Fallback placeholder image if poster missing

- Cinematic font (use Google Fonts: 'Bebas Neue' for titles, 

  'Inter' for body)

- Gradient overlays on hero and cards

- Stars/rating display using visual star icons

- Badge overlays: "HD", "NEW", "TOP 10", "FREE"

### 🔗 ADDITIONAL FEATURES

- Share movie page link (copy to clipboard)

- Embed code generator (for sharing player)

- Random movie button on every page

- "I'm feeling lucky" — takes user to random movie player

- Movie of the Day (changes every 24 hours, stored in localStorage)

- Easter egg: Konami code triggers a fun animation

- Keyboard shortcut cheatsheet modal (press ?)

- Back to top button on all pages

- Breadcrumb navigation

- 404 page with movie-themed design

- Loading spinner with StreamVerse logo

- Maintenance mode page

- Cookie consent banner (GDPR)

- Terms of Service page (placeholder)

- Privacy Policy page (placeholder)

- About page with tech stack credits

- Changelog / version page

- Social links in footer (Twitter, Discord, Reddit placeholders)

- Discord widget embed in footer (placeholder)

- Report a bug button (opens mailto or form)

- Request a movie form (saves to Supabase table)

- Top 10 of the week section (TMDB trending weekly)

- "New This Week" section

- "Leaving Soon" placeholder section

- Staff picks (manually curated, stored in Supabase)

- Trivia popup on movie pages (fun facts, AI generated)

- Actor filmography page (click any cast member)

- Director filmography page

- Production company page

- Collection/franchise page (e.g., Marvel, Star Wars)

- Awards & Oscars section (TMDB awards data where available)

- Box office stats display on movie pages

- Budget vs Revenue display

- Popularity score visualization (bar or gauge)

- "Currently Trending" live ticker at top of page

- Night mode auto-switch based on system time

- Drag and drop My List reordering

- Bulk remove from watchlist

- Download watchlist as PDF / CSV

- QR code for sharing movie page on mobile

- In-app trailer theater (watch trailers without leaving site)

- Cast interview clips (YouTube embed search)

- Behind the scenes clips (YouTube embed search)

- Bloopers section (YouTube embed search)

- Soundtrack / OST section (YouTube embed search)

- "Watch Party" mode placeholder (show "Coming Soon" modal)

=======================================================

📌 IMPORTANT IMPLEMENTATION NOTES:

=======================================================

1. ALL features must be wired up and ready to work 

   the moment API keys are added to environment variables.

2. Use placeholder/mock data for any section where 

   API is not yet connected, so the UI always looks full.

3. Never show a blank page — always show skeleton loaders.

4. The proxy system must actually prepend the proxy URL 

   to embed src values in the iframe.

5. The server switcher must actually change the iframe src.

6. Supabase tables needed (create these automatically 

   with SQL in the README):

   - profiles (id, display_name, avatar_url, created_at)

   - watchlist (id, user_id, tmdb_id, media_type, added_at)

   - watch_history (id, user_id, tmdb_id, media_type, 

     season, episode, progress, watched_at)

   - reviews (id, user_id, tmdb_id, media_type, 

     rating, review_text, created_at)

   - movie_requests (id, user_id, title, notes, created_at)

   - staff_picks (id, tmdb_id, media_type, note, added_by)

   - announcements (id, message, active, created_at)

7. YouTube Movies category: use TMDB discover with 

   watch_provider YouTube OR hardcode a curated list 

   of known free YouTube full movie IDs as fallback.

8. Internet Archive: use their search API 

   (https://archive.org/advancedsearch.php) with 

   mediatype=movies and subject=feature_film.

9. All embed iframes must have:

   allow="fullscreen; autoplay; encrypted-media"

   allowfullscreen

   style="border:none; width:100%; height:100%" addd everything in one go please

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://qaisflixx.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/04bfb850-1ec4-4c89-b86c-887e6d0aa684).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
