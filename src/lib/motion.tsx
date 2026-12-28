import { Fragment, type ReactNode } from 'react'

/**
 * Motion helpers. The visual rules live in globals.css; the runtime is the inline
 * script below, rendered once in the frontend layout's <head>.
 *
 * Mark an element with data-motion="up" | "left" | "zoom" | "chars" | "odo" (space separated)
 * and an optional data-delay in seconds. It animates once, just before it scrolls into view:
 * a short 28px rise (0.7s, ease-out), letters 0.3em with a 14ms stagger. Counters roll for about 2s and
 * start later, once they are 15% up from the bottom of the screen.
 * Device pages use their own set: "words" (with words()), "mask" (a .mi inside .mask), "soft", "device", "glow".
 * The hidden starting state is in the server HTML (<html class="js-motion">), so nothing flashes
 * before the script runs. Nothing moves for reduced-motion visitors or without JavaScript.
 */
export const motionScript = `(function(){var d=document.documentElement;try{
if(!window.IntersectionObserver||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.remove('js-motion');return;}
d.classList.add('motion-ready');
var E='cubic-bezier(0.22,1,0.36,1)',seen=new WeakSet();
function go(el){
  var t=' '+(el.getAttribute('data-motion')||'')+' ',w=parseFloat(el.getAttribute('data-delay')||'0')*1000;
  var o={duration:700,delay:w,easing:E,fill:'both'};
  if(t.indexOf(' up ')>-1)el.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],o);
  if(t.indexOf(' left ')>-1)el.animate([{opacity:0,transform:'translateX(-10px)'},{opacity:1,transform:'none'}],o);
  if(t.indexOf(' zoom ')>-1)el.animate([{transform:'scale(1.08)'},{transform:'none'}],{duration:1200,delay:w,easing:E,fill:'both'});
  if(t.indexOf(' soft ')>-1)el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:800,delay:w,easing:E,fill:'both'});
  if(t.indexOf(' device ')>-1)el.animate([{opacity:0,transform:'translateY(56px) scale(0.92)'},{opacity:1,transform:'none'}],{duration:1300,delay:w,easing:E,fill:'both'});
  if(t.indexOf(' glow ')>-1)el.animate([{opacity:0,transform:'scale(0.6)'},{opacity:1,transform:'none'}],{duration:1600,delay:w,easing:E,fill:'both'});
  if(t.indexOf(' words ')>-1||t.indexOf(' mask ')>-1){var m=el.querySelectorAll('.wi,.mi');for(var k=0;k<m.length;k++)m[k].animate([{transform:'translateY(120%)'},{transform:'none'}],{duration:900,delay:w+Math.min(k*70,420),easing:E,fill:'both'});}
  if(t.indexOf(' chars ')>-1){var c=el.querySelectorAll('.ch'),step=Math.min(14,600/Math.max(c.length,1));for(var i=0;i<c.length;i++)c[i].animate([{opacity:0,transform:'translateY(0.3em)'},{opacity:1,transform:'none'}],{duration:500,delay:w+i*step,easing:E,fill:'both'});}
  if(t.indexOf(' odo ')>-1){var s=el.querySelectorAll('.odo-strip');for(var j=0;j<s.length;j++)s[j].animate([{transform:'none'},{transform:'translateY('+s[j].style.getPropertyValue('--to')+')'}],{duration:2100,delay:w,easing:'cubic-bezier(0.33,1,0.68,1)',fill:'both'});}
}
/* Start a little before an element reaches the screen, so sections never sit empty while you scroll. */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);go(e.target);}});},{rootMargin:'0px 0px 12% 0px'});
/* Counters wait until they are clearly on screen, otherwise most of the roll is missed. */
var ioNum=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ioNum.unobserve(e.target);go(e.target);}});},{rootMargin:'0px 0px -15% 0px'});
var q=0;function scan(){q=0;var n=document.querySelectorAll('[data-motion]');for(var i=0;i<n.length;i++){if(!seen.has(n[i])){seen.add(n[i]);((' '+n[i].getAttribute('data-motion')+' ').indexOf(' odo ')>-1?ioNum:io).observe(n[i]);}}}
new MutationObserver(function(){if(!q)q=requestAnimationFrame(scan);}).observe(d,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',scan);
}catch(e){d.classList.remove('js-motion');}})()`

/** Splits text into letters for the data-motion="chars" effect. Screen readers get the plain text. */
export function chars(text?: string | null): ReactNode {
  if (!text) return null
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className="wd">{Array.from(w).map((c, ci) => <span key={ci} className="ch">{c}</span>)}</span>
            {wi < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </>
  )
}

/** Splits text into words for the data-motion="words" effect: each word rises from behind its own edge. */
export function words(text?: string | null): ReactNode {
  if (!text) return null
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{text.split(' ').map((w, i) => <Fragment key={i}>{i > 0 ? ' ' : null}<span className="wm"><span className="wi">{w}</span></span></Fragment>)}</span>
    </>
  )
}

/** Delay for the n-th item in a staggered list (the reference staggers cards by about 0.18s). */
export const stagger = (i: number, step = 0.07, max = 6) => String(Math.min(i, max) * step)
