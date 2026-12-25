// Cut from the studio's own logo artwork (design/logo.png). It hides
// the letters where they don't fit, on a narrow phone with large text.
export default function Wordmark() {
  return (
    <span className="flex h-9 flex-wrap items-center gap-2 overflow-hidden sm:h-10 sm:gap-3">
      <img src="/brand/mark.png" alt="" width="261" height="240" className="h-9 w-auto sm:h-10" />
      <img
        src="/brand/pixev.png"
        alt=""
        width="640"
        height="193"
        className="mt-1 h-[1.375rem] w-auto sm:mt-1.5 sm:h-7"
        // Some phones darken white pages by themselves. The edge keeps the black letters visible.
        style={{ filter: 'drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)' }}
      />
    </span>
  );
}
