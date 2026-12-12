# Changelog

UpTab adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [V2.7.0] — 2026-12-12

### ✨ Added

- Match photo: UpTab takes its colours from your background, every time it changes.

### ♻️ Changed

- Match photo is the new accent colour for everyone. Prefer another? Pick it under Look & feel.
- The Rainbow accent is gone.

### 🐛 Fixed

- <kbd>⌘</kbd> <kbd>L</kbd> goes to the address bar again, without opening Look & feel.
- Shortlinks accept local addresses, like `localhost:3000` or `my-nas.local:8080`.
- A bookmark added to your shortlinks keeps its custom icon.

## [V2.6.0] — 2026-11-30

### ✨ Added

- Dark backgrounds get light widgets, so they stay easy to read.
- Right-click shortlinks, bookmarks, weather or background for quick actions.
- Changed something by accident? Undo it with <kbd>⌘</kbd> <kbd>Z</kbd>, and redo with <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>Z</kbd>.
- Tips to get more out of UpTab, with a small reward for each one you try.

### ♻️ Changed

- A faster new tab: 29% less to load, and your photo appears nearly 3× sooner.
- Tidier preferences, grouped by what they do.

### 🐛 Fixed

- Widgets no longer flicker colour while the page loads.

## [V2.5.1] — 2026-11-27

### ✨ Added

- Some days are special. Keep an eye on your new tab 👀

### 🐛 Fixed

- The sidebar no longer jumps around while it loads.
- Closing the release notes modal dismisses the update notification.

## [V2.5.0] — 2026-11-20

### ✨ Added

- Optional: connect Google Calendar or Outlook with a read-only link.
- See your next calendar event under the date, with a one-click Join for meetings.
- Open your full agenda from the date, and jump to the event.

### ♻️ Changed

- The week number under the date is gone, making room for your calendar. The week number / start options are gone too.

## [V2.4.0] — 2026-11-15

### ✨ Added

- Search the web right from the bookmark search when nothing matches, with the search engine of your choice.
- Change how bookmarks are sorted straight from the search, with commands.
- A redesigned weather forecast: hover a day to focus on it, and see rain and wind at a glance.

### ♻️ Changed

- Animated weather icons.
- Error reports are now opt-in, and location access is optional.

## [V2.3.0] — 2026-11-12

### ✨ Added

- A dark theme: System, Light or Dark. This one's for you Max!
- A rainbow accent colour, which never stops changing 🌈

### ♻️ Changed

- Reworked the background selection algorithm to provide more variety

## [V2.2.0] — 2026-11-08

### ✨ Added

- A new About section in preferences, with a check for updates.

### ♻️ Changed

- A tidier preferences menu, with unused sections greyed out.

### 🐛 Fixed

- Bookmarks and shortlinks now only open web addresses, for extra safety.

## [V2.1.0] — 2026-11-04

### ✨ Added

- A redesigned preferences menu, with new options like accent colour.
- Sort bookmarks by **Recently visited** or **Most visited**.
- Set your own icon or emoji on bookmarks and shortlinks.
- Pick a bookmark from the search results with <kbd>↑</kbd> <kbd>↓</kbd> and <kbd>Enter</kbd>.

### 🐛 Fixed

- The weather no longer jumps around when it finishes loading.
- Pressing <kbd>Tab</kbd> skips the sidebar when it's closed, and the background when the sidebar is open.

## [V2.0.0] — 2026-10-22

### ✨ Added

- Pick your backgrounds from curated themes. Press <kbd>B</kbd> to manage themes.
  - Browse photos with <kbd>←</kbd> and <kbd>→</kbd>.
  - Don't like the themes? You can also upload your own!  
  - Themes and today's photo sync between your browsers.
- You can now get weather forecasts for locations beyond your current location.

### ♻️ Changed

- UpTab now has a 97% smaller initial download size: from 27MB to under 1MB.

## [V1.5.1] — 2026-10-17

### ♻️ Changed

- New tabs open faster: UpTab now loads less at start-up, and fetches the rest only when you need it
- Weather and location are remembered for a few minutes, so new tabs show the weather instantly
- Updated UpTab's dependencies to their latest versions for better speed and stability

### 🐛 Fixed

- The weather forecast no longer jumps in size while it loads
- The forecast's temperature scale now uses even steps

## [V1.5.0] — 2026-10-16

### ✨ Added

- Click the weather widget to see a 3-day forecast with hourly temperature and rain, plus daily highs and lows

### ♻️ Changed

- Modals now have a subtle glass effect and animate when closing

### 🐛 Fixed

- Weather icons now show day or night based on actual daylight at your location

## [V1.4.0] — 2026-09-04

### ✨ Added

- Photo authors are now credited

### ♻️ Changed

- Updated the visual design to be more modern:
  - Custom font: Figtree
  - Tweaks to border radii, colours
  - Added layout animations, reduce layout shift
- Show/hide sidebar when editing relevant preferences
- Viewing changelogs no longer closes the update notification
- Improved changelog page design

### 🐛 Fixed

- Fix background change performance issue
- Hotkeys no longer interrupt active input fields
- Correct V1.3.0 release date

## [V1.3.0] — 2026-08-30

### ✨ Added

- You can now re-order shortlinks however you want using a drag 'n drop interaction
- Quickly turn bookmarks into shortlinks with one button click
- Overhauled the edit shortlink modal with a snazzy preview
- Use 'left' and 'right' arrow keys to change backgrounds
- Added three new backgrounds, enhanced some existing backgrounds

## [V1.2.3] — 2025-07-17

### ✨ Added

- Added two new backgrounds. Thanks, Max! 👏

## [V1.2.2] — 2024-09-05

### ♻️ Changed

- Updated favicon service as the old one was discontinued.
- Moved feedback form to side panel

## [V1.2.1] — 2024-07-26

### ✨ Added

- A new background: a photograph of the "Lage Zwaluwe - 's Hertogenbosch" railway. Thanks for the contribution, Max!
- Two more new backgrounds: Tivoli Vredenburg in Utrecht and a bad-ass Dutch Castle

### ♻️ Changed

- Various dependency updates

## [V1.2.0] — 2024-02-16

### ✨ Added

- Added Settings: customize your UpTab experience by enabling or disabling features!
- Persist Sidebar open/close status across uses
- Added caching for reverse geocoding: improving start up speed

### 🐛 Fixed

- Fixed background color for Firefox selects
- Fixed Modal vertical overflows by making them scrollable

### ♻️ Changed

- Improve CI by upgrading to Bun instead of node
- Include release builds in CI
- Refactored Hotkeys to reduce loose use of keys
- Extracted reusable Button component

## [V1.1.0] — 2024-02-10

### ✨ Added

- Added lazy-loading for Bookmark favicons
- Added changelog, retrospectively add `V1.0.1` and `V1.0.0` changelogs
- Added changelog page, shown when UpTab is updated

### ♻️ Changed

- Updated README chrome store link
- Code refactors to improve code quality
- Reduce how often Easter eggs are added

## [V1.0.1] — 2023-12-10

### ✨ Added

- Added feedback form link
- Automate submissions for Chrome Web Store using Submit API
- Start implementing Firefox Plugin Store submissions using API
- Added dependabot for managing dependencies

### 🐛 Fixed

- Update Geolocation service: previous service broke due to requiring a paid API key
- Fix stale Geolocation cache issue

### 🧹 Removed

- CTRL+U command to open popup due to Firefox submission errors

### ♻️ Changed

- Upgrade dependencies: Tanstack Query 5.15.0, Vite 5.0.12

## [V1.0.0] — 2023-12-02

### ✨ Added

- Added New Tab functionalities:
  - Added dynamic backgrounds shown when opening a new tab
  - Added weather widget: showing temperature and weather type for your geolocation
  - Added reverse geocoding API: translating your geolocation into a city/area
  - Added calendar widget: showing current day and week
  - Added Shortlinks: allowing you to store
  - Added Bookmarks: allowing you to easily view, open and delete your browser bookmarks
  - Added shortkeys to hide/close sidebar using `/`
  - Added shortkeys modal that shows configured shortcuts, shown using `?`
- Added Popup functionalities:
  - Added Bookmarks: allowing you to easily view, open and delete your browser bookmarks
  - Added `CTRL+U` shortkey to open popup

[V1.2.1]: https://github.com/AJGeel/uptab/compare/v1.2.2...v1.2.1
[V1.2.1]: https://github.com/AJGeel/uptab/compare/v1.2.1...v1.2.0
[V1.2.0]: https://github.com/AJGeel/uptab/compare/v1.2.0...v1.1.0
[V1.1.0]: https://github.com/AJGeel/uptab/compare/v1.1.0...v1.0.1
[V1.0.1]: https://github.com/AJGeel/uptab/compare/v1.0.0...v1.0.1
[V1.0.0]: https://github.com/AJGeel/uptab/releases/tag/V1.0.0
