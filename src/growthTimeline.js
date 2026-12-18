import gsap from 'gsap'

export const DURATION = 60

export function createGrowthTimeline(u, cam, { onComplete } = {}) {
  const set = {
    uGrow: 0.06,
    uAssemble: 0,
    uBudScale: 0.16,
    uBloom: 0,
    uLeaf: 0,
    uLeafOpen: 0,
    uSway: 0,
    uDust: 0,
  }
  for (const [k, v] of Object.entries(set)) u[k].value = v
  Object.assign(cam, { radius: 4.2, az: 32, el: 13, follow: 1, ty: 1.2 })

  const tl = gsap.timeline({ defaults: { lazy: false }, onComplete })
  tl.to(u.uDust, { value: 1, duration: 8, ease: 'sine.out' }, 0)
    .to(u.uAssemble, { value: 1, duration: 48, ease: 'none' }, 0.8)
    .to(u.uBudScale, { value: 1, duration: 22, ease: 'power1.inOut' }, 0.8)
    .to(u.uGrow, { value: 1, duration: 30, ease: 'sine.inOut' }, 2.0)
    .to(u.uLeaf, { value: 1, duration: 18, ease: 'sine.inOut' }, 9.0)
    .to(u.uLeafOpen, { value: 1, duration: 16, ease: 'sine.inOut' }, 17.0)
    .to(u.uBloom, { value: 1, duration: 28, ease: 'sine.inOut' }, 20.0)
    .to(u.uSway, { value: 1, duration: 8, ease: 'sine.inOut' }, 46.0)
    .to(cam, { radius: 7.2, az: 68, el: 14, duration: 20, ease: 'sine.inOut' }, 0)
    .to(cam, { radius: 9.2, az: 112, el: 19, duration: 14, ease: 'sine.inOut' }, 20)
    .to(cam, { radius: 10.5, az: 162, el: 30, follow: 0.6, ty: 5.6, duration: 14, ease: 'sine.inOut' }, 34)
    .to(cam, { radius: 23, az: 206, el: 6, follow: 0, ty: 1.4, duration: 6, ease: 'sine.inOut' }, 48)
    .to(cam, { radius: 21, az: 236, el: 5, ty: 0.6, duration: 6, ease: 'sine.inOut' }, 54)
  return tl
}
