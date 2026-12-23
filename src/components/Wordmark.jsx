// Cut from the studio's own logo artwork (public/logo.png).
export default function Wordmark({ inverted = false }) {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <img src="/brand/mark.png" alt="" width="261" height="240" className="h-9 w-auto sm:h-10" />
      <img
        src="/brand/pixev.png"
        alt=""
        width="640"
        height="193"
        className={`mt-1 h-[1.375rem] w-auto sm:mt-1.5 sm:h-7 ${inverted ? 'invert' : ''}`}
        // Some phones darken white pages by themselves. The edge keeps the black letters visible.
        style={inverted ? undefined : { filter: 'drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)' }}
      />
    </span>
  );
}
