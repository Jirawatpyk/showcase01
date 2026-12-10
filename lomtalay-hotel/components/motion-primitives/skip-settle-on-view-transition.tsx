/**
 * `.hero-settle` is the room photo's entrance (zoom-out + colour coming up). On a direct visit it
 * should play; when the page is entered through a cross-document view transition (the photo glides
 * in from the room dialog, or the TH/EN switch keeps it still) it would replay a dim zoom on a photo
 * that is already in place, so it is finished at once.
 *
 * Must run before the first frame (`pagereveal`), hence a tiny inline script instead of an effect.
 * It only finishes existing CSS animations — no DOM attributes change, so hydration is unaffected.
 * Static string, no user input.
 * Aborted transitions (rejected ready/finished promises) are handled by ViewTransitionGuard in <head>.
 */
const SCRIPT = `addEventListener("pagereveal",function(e){if(!e.viewTransition)return;var f=function(){document.querySelectorAll(".hero-settle").forEach(function(el){el.getAnimations().forEach(function(a){a.finish()})})};f();if(document.readyState==="loading")addEventListener("DOMContentLoaded",f,{once:true})},{once:true});`;

export function SkipSettleOnViewTransition() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
