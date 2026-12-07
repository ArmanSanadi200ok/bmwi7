Place your 439 WebP scroll-sequence frames in this directory:

  public/sequence/frame_0001.webp
  public/sequence/frame_0002.webp
  ...
  public/sequence/frame_0439.webp

Once added, restart the dev server (or run `npm run build`).
The ScrollSequence Canvas component will detect the files automatically,
progressively preload nearby frames, and replace the temporary studio placeholder.
