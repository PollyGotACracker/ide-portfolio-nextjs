/** 첫 호출을 바로 실행하고 time 밀리초 동안의 다음 호출은 무시 */
export const throttle = <Args extends unknown[]>(
  cb: (...args: Args) => void,
  time = 300,
) => {
  let timerId: ReturnType<typeof setTimeout> | null = null;
  return (...args: Args) => {
    if (timerId) return;
    cb(...args);
    timerId = setTimeout(() => {
      timerId = null;
    }, time);
  };
};
