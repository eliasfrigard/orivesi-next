## Getting Started 

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Levyt page (`/album`)

Deploy the Strapi Levyt single type and publish the approved content before
deploying this frontend. Set `ALBUM_API_TOKEN` in the Next.js build and runtime
environment to a Strapi custom token allowed to read `album-page` (`find` only).
It uses the same `API_ADDRESS` as the other pages. Do not copy this token to
`next.config.js` or a `NEXT_PUBLIC_` variable.

The site uses Next.js ISR. On the first visit after the 60-second cache
interval, Next.js starts refreshing the page in the background. Subsequent
visits see the updated page after a successful refresh. Unpublished content
returns the site's 404 after Strapi responds successfully with `data: null`.
A missing CMS route, other CMS request failure, or unsupported media URL
keeps the last successfully generated page. Covers and logos must use the
S3 domain already configured for Next.js images. Verify this using a Next.js
server (`npm run build` and `npm run start`), not a static export.

To run the focused CMS loader tests with Node.js 22.18 or newer:

```bash
node --test scripts/album-page.test.cjs
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
