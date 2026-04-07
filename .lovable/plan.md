

## Problem

The "Tap to play" guard only blocks the **first** click. Once the user unlocks the player, every subsequent click inside the iframe (unmute, pause, seek, etc.) can trigger ad popups because the iframe's content runs in a separate browsing context that JavaScript on your page cannot intercept.

The core issue: **you cannot prevent an iframe from opening new tabs using only parent-page JavaScript.** The `window.open` override and click listeners only work on the parent document, not inside the cross-origin iframe.

## Solution: Aggressive Multi-Click Guard

Since we can't use `sandbox` (breaks playback) and can't proxy (DNS fails), the best realistic approach is to make the guard **re-engage after every suspicious interaction**, not just the first one. This absorbs the ad clicks so they never reach the browser.

### Changes to `src/pages/WatchPage.tsx`

1. **Lower the blur-detection threshold from 2 to 1** — re-enable the guard overlay immediately after the first suspicious iframe focus-steal, not after two. This means:
   - User taps "Tap to play" → guard drops → they can interact
   - If an ad steals focus (opens a tab), the guard immediately re-enables
   - User taps again → guard drops → they can interact normally
   - Net effect: the first click after each guard-drop absorbs any ad, and subsequent clicks work normally until the next ad fires

2. **Add a `visibilitychange` listener** — when the browser tab loses visibility (because a new tab opened), immediately re-enable the guard. This catches cases the blur listener misses.

3. **Add a `focus` listener on `window`** — when the user returns to the tab after an ad opened, automatically re-enable the guard so the next click is protected.

4. **Show a smaller, less intrusive guard after the first unlock** — instead of the full "Tap to play" overlay with blur, show a minimal transparent click-catcher with just a small "▶" icon so it's less annoying on repeated re-engagements.

5. **Add a "Re-enable shield" button** in the player controls bar so users can manually re-activate protection if they notice ads getting through.

### Technical details

- `clickCountRef` threshold: change from `>= 2` to `>= 1`
- New `useEffect` with `visibilitychange` event: if `document.hidden` becomes true while `playerUnlocked`, set `playerUnlocked = false`
- New `useEffect` with `window.focus` event: set `playerUnlocked = false` when window regains focus (user came back from ad tab)
- Guard overlay: track `hasUnlockedOnce` state; after first unlock, show a minimal transparent overlay instead of the full blur overlay
- Add shield button to the bottom control bar

