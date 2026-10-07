This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Voice providers

Voice Studio uses `VoiceProviderManager`, so provider-specific API contracts do
not leak into the workspace UI. The local demo provider is always available.

To enable the Kits.AI adapter, create an API token in Kits and add it to
`.env.local` (never commit the token):

```bash
KITS_API_KEY=your_kits_api_token
```

Kits' current API performs voice conversion rather than text-to-singing. Select
a Kits voice and upload a WAV, MP3, or FLAC guide vocal in Voice Studio. Dozi
submits the conversion and polls the Kits job until its output is available.

Voice Studio's Vocal Composition Engine generates a provider-independent score
from the active lyrics, chords, and arrangement. It aligns syllables to MIDI
pitches and beat timing, composes lead/harmony/background parts, and renders a
guide WAV. The guide is for pitch and timing review; intelligible pronunciation
and natural vocal timbre remain the selected singing provider's responsibility.

## Music generation providers

Music Studio uses a separate `MusicProviderManager` so full-song generation and
cover creation remain independent from the Voice Studio provider contracts. The
first adapter supports Kie.ai. Add the following to `.env.local` and restart the
development server:

```bash
KIE_API_KEY=your_kie_api_key
```

The original-song workflow sends the active lyrics and arrangement direction to
Kie.ai. The cover workflow first uploads user-supplied reference audio and then
submits it for transformation. Both workflows are asynchronous: Dozi polls the
task and stores completed tracks in project version history. Download completed
tracks promptly because provider-hosted media is temporary.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
