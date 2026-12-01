import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({anchors:true, prevent:(node)=>node instanceof HTMLElement && Boolean(node.closest('dialog'))});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(time=>lenis.raf(time*1000));
  gsap.from('.hero-copy > *',{y:24,opacity:0,stagger:.11,duration:.8,ease:'power2.out',clearProps:'transform,opacity'});
  if (document.querySelector('.hero-image')) {
    gsap.to('.hero-image img',{yPercent:9,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  }
  gsap.utils.toArray('.featured .property-card, .reveal .editorial-image').forEach(element=>{
    gsap.from(element,{y:30,opacity:.65,duration:.85,scrollTrigger:{trigger:element,start:'top 94%',once:true}});
  });
}
