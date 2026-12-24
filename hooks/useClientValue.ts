import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** 서버에서 알 수 없는 값을 클라이언트에서 계산. 서버 렌더링에서는 serverValue를 사용 */
export default function useClientValue<T>(getValue: () => T, serverValue: T) {
  return useSyncExternalStore(subscribe, getValue, () => serverValue);
}
