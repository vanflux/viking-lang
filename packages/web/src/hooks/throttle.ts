export function throttle(fn: () => void, delay: number) {
  let timer: number | undefined;
  return {
    call: () => {
      timer ??= window.setTimeout(() => {
        timer = undefined;
        fn();
      }, delay);
    },
    cancel: () => {
      window.clearTimeout(timer);
      timer = undefined;
    },
  };
}
