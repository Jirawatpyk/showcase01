/**
 * Cross-document view transitions (`@view-transition { navigation: auto }`) can be aborted by the
 * browser — e.g. "ViewTransition opt-in disabled" when the incoming page reveals before its CSS
 * applies. The page still navigates normally, but the transition's ready/finished promises reject,
 * and with no handler that surfaces as an uncaught error. This handles them on both sides of the
 * navigation (pageswap: outgoing page, pagereveal: incoming page).
 *
 * Must be in <head> so the listeners exist before the first frame of the new page. Static string,
 * no user input.
 */
const SCRIPT = `(function(){var no=function(){};var h=function(e){var vt=e.viewTransition;if(vt){vt.ready.catch(no);vt.finished.catch(no)}};addEventListener("pageswap",h);addEventListener("pagereveal",h)})();`;

export function ViewTransitionGuard() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
