# Creator Content Forge

![Creator Content Forge preview](docs/preview.svg)

## Muse-exclusive space

Creator Content Forge was born as a Muse space, and the full experience —
AI generation of titles, content, images, GIFs, video, and carousel slides —
is exclusive to Muse. This public starter is only the planning core: folders,
drafting, automatic Draft/Ready status, search, copy, preview, and download.
It intentionally has no API-key fields and no local AI generation, so users
never paste provider keys into a browser page.

Creator Content Forge is a clean, local-first workspace for planning LinkedIn and Instagram posts.

It was born as a Muse space, built from real daily use: grouping post ideas by platform, drafting content before the title exists, tracking Draft versus Ready, and copying the final text when it is time to publish. This repository is the clean open-source version of that space, published for other developers to use, study, fork, and improve. The goal is a public repository the dev community can actually use.

It is a standalone starting version built with plain HTML, CSS, and JavaScript. It does not require an account, a backend, a build step, or any third-party dependencies. Posts are saved only in the browser through `localStorage`.

> Built by Yan for Muse.

## Screenshots

The original Muse space this starter was extracted from. The standalone starter covers folders, drafting, and automatic status. Generated media, video, carousel slides, and GIF posts are features of the Muse space, where media stays hidden on the board cards and appears in the publish preview.

![Desktop board](docs/screenshots/space-desktop.svg)

![Ready GIF post](docs/screenshots/space-post.svg)

![Mobile board](docs/screenshots/space-mobile.svg)

## Features

- Separate folders for **LinkedIn** and **Instagram**
- Create, edit, and delete posts
- Title and content fields
- Content types:
  - Text
  - Video
  - Carousel
  - Personal photo
- Automatic status:
  - **Draft** when the title or content is missing
  - **Ready** when both title and content are complete
- Content-first mode for people who have the content before they have the title
- Search by title or content
- Filter by Draft or Ready status
- Copy the complete post text to the clipboard
- Word and character counts while editing
- Responsive, phone-friendly interface
- LinkedIn blue and Instagram gradient accents
- Local persistence with `localStorage`

## Install

### Option 1: Clone with Git

```bash
git clone https://github.com/yansantosxx/creator-content-forge.git
cd creator-content-forge
```

### Option 2: Download the ZIP

On GitHub, use **Code → Download ZIP**, then unzip the folder anywhere on your computer.

No package installation is needed. There is no `npm install`, no build step, and no server requirement.

## Run it

### Simplest way

Open `index.html` in a modern browser.

### With a small static server (recommended)

From the project folder:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Or, if Node.js is available:

```bash
npx serve .
```

## How to use

1. **Pick a platform.** Use the LinkedIn or Instagram folder at the top. Every post lives in exactly one folder.
2. **Create a post.** Tap the new post button and choose a content type: Text, Video, Carousel, or Personal photo.
3. **Write in your order.** If you have the content but not the title, turn on content-first mode and write the content first. The title can come later.
4. **Watch the status.** The post stays **Draft** while title or content is missing, and becomes **Ready** automatically when both are complete. You never set the status by hand.
5. **Find posts fast.** Search by title or content, or filter the list by Draft or Ready.
6. **Publish.** Open a Ready post, copy the complete text to the clipboard, and paste it into LinkedIn or Instagram.
7. **Edit or delete anytime.** Open any post to change it, or delete posts you no longer need.

Your posts are saved automatically in the browser as you work. Closing the tab does not lose them.

## Using it as a Muse space

This project started as a personal Muse space for daily LinkedIn content. If you build content tools or Muse spaces, the patterns worth reusing are:

- Platform folders with clear visual identity (LinkedIn blue, Instagram gradient)
- Content-first drafting, because ideas rarely arrive with a title
- Automatic Draft/Ready status derived from completeness, never set manually
- One-tap copy of the final post text for publishing
- Phone-first layout, since content is often captured and reviewed on mobile

Fork it, adapt the fields to your own workflow, and keep the interface simple enough to use every day.

## Project structure

```text
creator-content-forge/
├── index.html      # Page structure and editor dialog
├── styles.css      # Responsive design and platform accents
├── app.js          # Post state, filters, editor, copy, and localStorage
├── docs/
│   ├── preview.svg # Repository preview image
│   └── screenshots/ # Real screenshots of the original Muse space
├── README.md       # Project documentation
└── .gitignore      # Local and generated files to keep out of Git
```

## How data is stored

Posts and the content-first preference are stored in the current browser:

- `creator-content-forge.posts.v1`
- `creator-content-forge.preferences.v1`

Clearing the browser's site data will remove the saved posts. Because this starter version is local-first, posts do not sync between browsers or devices.

This project was developed for use with Muse. Of course you can use it in the browser, but your local storage will be cleaned if you clear the cache. In Muse, your posts will be safe.

## Roadmap ideas

- Export and import posts as JSON or Markdown
- Scheduled dates and a simple content calendar
- Hashtag groups and reusable opening lines
- Image, carousel, and video previews
- Duplicate post and move post between platforms
- Optional cloud sync with user-owned storage
- AI-assisted title and content suggestions
- Published status and publication links
- Accessibility and keyboard-shortcut improvements

## Current limitations

- No account system or cloud synchronization
- No direct publishing to LinkedIn or Instagram
- No media upload or media generation in this standalone starter yet. The original Muse space already supports generated media, video, carousel slides, and GIF posts

## License

MIT. See [LICENSE](LICENSE).

## Credit

Built by Yan for Muse.
