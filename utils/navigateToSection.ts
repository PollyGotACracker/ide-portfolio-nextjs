/**
 * Link의 onNavigate에서 호출. 현재 페이지 안의 섹션이면 서버 응답을 기다리지 않고 바로 이동
 * (Next.js Link는 해시만 다른 주소도 서버에 요청하고, 현재 주소와 같으면 스크롤하지 않음)
 */
export function navigateToSection(
  event: { preventDefault: () => void },
  href: string,
) {
  const url = new URL(href, window.location.href);
  const { pathname, search } = window.location;
  if (!url.hash || url.pathname !== pathname || url.search !== search) return;
  const section = document.getElementById(url.hash.slice(1));
  if (!section) return;
  event.preventDefault();
  if (url.href !== window.location.href) window.history.pushState(null, "", url);
  section.scrollIntoView();
}
