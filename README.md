# Malik — Cinematic Interactive Birthday Experience

A full-screen, responsive, interactive birthday celebration built with React, TypeScript, Vite, Framer Motion, and HTML5 Canvas.

## Asset Organization

```text
public/
  assets/
    gifs/
      HappyBirthdaySoni.gif
      milk-mocha.gif
      HappyBirthday.gif
    audio/
      balloons-arrive.mp3
      balloon-burst.mp3
      confetti-burst.mp3
      curtain-open.mp3
      curtain-close.mp3
      happy-birthday-music.mp3
```

> **Note:** If any `.mp3` file in `public/assets/audio/` is not supplied yet, the modular `AudioManager` handles its absence gracefully without crashing or throwing unhandled promise rejections.

## Environment Configuration

Copy `.env.example` to `.env` to customize the video or audio URLs:

- `VITE_BIRTHDAY_VIDEO_URL`
- `VITE_AUDIO_BALLOONS_ARRIVE`
- `VITE_AUDIO_BALLOON_BURST`
- `VITE_AUDIO_CONFETTI_BURST`
- `VITE_AUDIO_CURTAIN_OPEN`
- `VITE_AUDIO_CURTAIN_CLOSE`
- `VITE_AUDIO_HAPPY_BIRTHDAY`

> **Important:** Vite environment variables (`VITE_*`) are embedded at **build time**. Updating `.env` (or Netlify environment variables) requires rebuilding (`npm run build`) and redeploying the site, without changing any source code.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Netlify Deployment

Configured via `netlify.toml`:
- Build command: `npm run build`
- Publish directory: `dist`
- Security headers (`Content-Security-Policy` allowing `https://res.cloudinary.com` media, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Strict-Transport-Security`)
- SPA fallback routing (`/* -> /index.html`)
