# Creator Content Forge

![Creator Content Forge preview](docs/preview.svg)

## A Muse space

Creator Content Forge was created as a Muse space, from a daily content
routine inside Muse. The full experience — AI generation of titles, content,
images, GIFs, video, and carousel slides — lives in Muse. This public
package shares the planning core: folders, drafting, automatic Draft/Ready
status, search, copy, preview, and download.

Creator Content Forge is a clean workspace for planning LinkedIn and Instagram posts.

It was born as a Muse space, built from real daily use: grouping post ideas by platform, drafting content before the title exists, tracking Draft versus Ready, and copying the final text when it is time to publish. This repository is the clean open-source version of that space, published for other developers to use, study, fork, and improve. The goal is a public repository the dev community can actually use.


> Built by Yan for Muse.

## Screenshots

The Muse space this package comes from. This package covers folders, drafting, and automatic status. Generated media, video, carousel slides, and GIF posts are features of the Muse space, where media stays hidden on the board cards and appears in the publish preview.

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
- Automatic saving as you work

## How to use

1. **Pick a platform.** Use the LinkedIn or Instagram folder at the top. Every post lives in exactly one folder.
2. **Create a post.** Tap the new post button and choose a content type: Text, Video, Carousel, or Personal photo.
3. **Write in your order.** If you have the content but not the title, turn on content-first mode and write the content first. The title can come later.
4. **Watch the status.** The post stays **Draft** while title or content is missing, and becomes **Ready** automatically when both are complete. You never set the status by hand.
5. **Find posts fast.** Search by title or content, or filter the list by Draft or Ready.
6. **Publish.** Ready posts stand out on the board. Copy the title or the content, preview the full post, and download its media, all from the card, no editor needed. Then paste into LinkedIn or Instagram.
7. **Edit or delete anytime.** Open any post to change it, or delete posts you no longer need.

Your posts are saved automatically in the space as you work.

## Using it as a Muse space

Creator Content Forge is a Muse space for daily LinkedIn and Instagram content. Inside Muse it also generates titles, content, images, GIFs, video, and carousel slides, and marks posts Published when they go live. If you build content tools or Muse spaces, the patterns worth reusing are:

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
├── app.js          # Post state, filters, editor, copy, preview, and download
├── docs/
│   ├── preview.svg # Repository preview image
│   └── screenshots/ # Real screenshots of the original Muse space
├── README.md       # Project documentation
└── .gitignore      # Generated files to keep out of Git
```

## Roadmap ideas

- Export and import posts as JSON or Markdown
- Scheduled dates and a simple content calendar
- Hashtag groups and reusable opening lines
- Image, carousel, and video previews
- Duplicate post and move post between platforms
- Publication links on Published posts
- Accessibility and keyboard-shortcut improvements

## Current limitations

- No direct publishing to LinkedIn or Instagram
- Media upload and generation live in the Muse space, which supports generated media, video, carousel slides, and GIF posts

## License

MIT. See [LICENSE](LICENSE).

## Credit

Built by Yan for Muse.
