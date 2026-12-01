import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const lenis=new Lenis({anchors:{duration:.75},smoothWheel:false,prevent:node=>node instanceof HTMLElement&&Boolean(node.closest('dialog'))});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(time=>lenis.raf(time*1000));
  gsap.from('.journey-text h1 em',{y:28,clipPath:'inset(0 0 100% 0)',duration:.85,ease:'power3.out',clearProps:'transform,clipPath'});
  for(const scene of document.querySelectorAll('[data-mask-scene]')){
    const image=scene.querySelector('img');
    if(!image)continue;
    gsap.fromTo(image,{scale:1.13,yPercent:-2},{scale:1.0,yPercent:2,scrollTrigger:{trigger:scene,start:'top 94%',end:'bottom top',scrub:true}});
    gsap.fromTo(scene,{clipPath:'inset(0 6% 0 6%)'},{clipPath:'inset(0 0% 0 0%)',scrollTrigger:{trigger:scene,start:'top 99%',end:'top 46%',scrub:true}});
  }
  gsap.fromTo('.drawing-elevation',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0%)',scrollTrigger:{trigger:'.architecture-drawing',start:'top 89%',end:'top 45%',scrub:true}});
}
