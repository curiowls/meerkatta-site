# Search logo and thumbnail

The search-result site icon is the existing MeerKatta app logo, not the mascot.
All pages serve a standard multi-resolution `/favicon.ico` (16x16, 32x32, and
48x48 classic 32-bit BMP DIB frames) plus unconditional, unhashed root PNGs
(`/favicon-48x48.png`, `/favicon-32x32.png`, `180x180` `/apple-touch-icon.png`,
and `/site.webmanifest` referencing `48x48` and `192x192` icons) before the
light/dark `prefers-color-scheme` browser-tab PNGs. All root icon assets are
generated directly from the existing 256-pixel MeerKatta app icon; there is no
new logo design.

The homepage offers `/assets/meerkatta-curious-search.jpg` as its Open Graph,
Twitter, software, and WebPage `primaryImageOfPage` (`url` and `contentUrl`),
and permits large image previews with `max-image-preview:large`. The image is a
1200 x 1200 JPEG.

The user selected the furry 3D curious character. Its source is the product
repository's `brand/character-development/v05/curious.png`. The image-editing tool
prepared a close-up square portrait, retaining the upward gaze and pale studio
background; macOS sips resized and encoded the delivered JPEG. This marketing
crop is a derived asset, not a new character identity or geometry reference.

Bing chooses whether to display a favicon or image thumbnail. Standard
multi-resolution root icons and structured metadata supply clean candidates;
they cannot force a particular result layout or immediately replace Bing's
cached icon. After deploying, verify `/favicon.ico` and `/` with Bing Webmaster
Tools URL Inspection and request indexing.

References:

- https://blogs.bing.com/webmaster/2020/4/Announcing-new-options-for-webmasters-to-control-their-snippets-at-Bing/
- https://www.bing.com/webmasters/help/marking-up-your-site-with-structured-data-3a93e731
