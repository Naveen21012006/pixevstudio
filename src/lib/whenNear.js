// Does something once, when an element comes within `margin` of the screen.
// Returns a function that forgets about it.
export function whenNear(element, margin, action) {
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watch.disconnect();
      action();
    },
    { rootMargin: margin },
  );
  watch.observe(element);
  return () => watch.disconnect();
}
