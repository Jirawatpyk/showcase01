/**
 * Static hosting can't redirect on the server, so "/" forwards to /th/ or /en/ from the browser
 * language. This runs as an inline <head> script, before the picker paints: waiting for React to
 * hydrate showed the picker for a moment on every visit.
 *
 * - The page stays hidden while the next one loads; if that takes over 3 s (slow or failed
 *   navigation) the picker shows again, so the guest is never stuck on a blank page.
 * - `replace` keeps "/" out of history, so Back leaves the site instead of bouncing here.
 * - Relative URLs, so it works under any base path. Without JS the picker's links do the job.
 *
 * Must be in <head>. Static string, no user input.
 */
const SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,l=((n.languages&&n.languages[0])||n.language||"th").toLowerCase();d.style.visibility="hidden";setTimeout(function(){d.style.visibility=""},3000);location.replace(l.indexOf("th")===0?"th/":"en/")}catch(e){document.documentElement.style.visibility=""}})();`;

export function LanguageRedirect() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
