import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/**
 * Plays a scene of the front page: `step` goes 0, 1, 2… staying on each for
 * its time in `durations` (ms), and round again, but only while the scene is
 * on screen and the page is in front. With reduced motion asked for (and in
 * the page as built, before its scripts run) it shows `still`, the step that
 * says the most, and doesn't move.
 *
 * Starting, it goes from `still` to step 0 at once, without the transitions
 * (the `instant` class on `root` for a frame), so a scene in view as the page
 * loads doesn't play itself backwards.
 */
export function useScene(root: Ref<HTMLElement | undefined>, durations: number[], still: number): Ref<number> {
  const step = ref(still);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onScreen = false;
  let observer: IntersectionObserver | undefined;
  let motion: MediaQueryList | undefined;

  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  const schedule = () => {
    if (timer || !onScreen || document.hidden || motion?.matches) return;
    timer = setTimeout(() => {
      timer = undefined;
      step.value = (step.value + 1) % durations.length;
      schedule();
    }, durations[step.value]);
  };
  const jump = (to: number) => {
    const el = root.value;
    if (!el) return;
    el.classList.add('instant');
    step.value = to;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('instant')));
  };
  const onVisibility = () => (document.hidden ? stop() : schedule());
  const onMotion = () => {
    stop();
    jump(motion!.matches ? still : 0);
    schedule();
  };

  onMounted(() => {
    motion = matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', onMotion);
    if (!motion.matches) jump(0);
    observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) schedule();
        else stop();
      },
      { threshold: 0.35 },
    );
    observer.observe(root.value!);
    document.addEventListener('visibilitychange', onVisibility);
  });
  onBeforeUnmount(() => {
    stop();
    observer?.disconnect();
    motion?.removeEventListener('change', onMotion);
    document.removeEventListener('visibilitychange', onVisibility);
  });
  return step;
}

/**
 * Marks `root` `playing` while it's on screen, for scenes that loop by CSS
 * alone (the small tiles): their animations run only then.
 */
export function useOnScreen(root: Ref<HTMLElement | undefined>) {
  let observer: IntersectionObserver | undefined;
  onMounted(() => {
    observer = new IntersectionObserver(([entry]) => root.value?.classList.toggle('playing', entry.isIntersecting), {
      threshold: 0.2,
    });
    observer.observe(root.value!);
  });
  onBeforeUnmount(() => observer?.disconnect());
}
