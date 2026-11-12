/* Xeander console — sign-in scene (GSAP).
   A server under attack: a radar sweeps to detect, the defense rings guard it,
   and each attack flies in from the edge, bursts against the shield, then the
   projectile is repelled back out along its own arc. Reduced motion freezes it. */
(function () {
  'use strict';
  if (!window.gsap || !window.MotionPathPlugin) return;
  gsap.registerPlugin(MotionPathPlugin);

  // Per-attack cadence (seconds): inbound + outbound share one cycle.
  var IN = [2.2, 1.9, 2.4, 2.0, 2.3, 2.6, 2.0, 2.4, 2.1, 2.5, 2.4, 2.2];
  var OUT = [0.9, 0.8, 1.0, 0.9, 0.9, 1.0, 0.8, 1.0, 0.9, 1.0, 1.0, 0.9];
  var PHASE = [0.2, 1.4, 2.6, 0.9, 3.1, 1.8, 0.5, 2.2, 3.6, 1.1, 2.9, 0.7];

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    // Detection: radar sweep + guard rings.
    gsap.to('.soc-radar', { rotation: 360, duration: 26, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    gsap.to('.defense-ring', { rotation: 360, duration: 90, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    gsap.to('.defense-ring--inner', { rotation: -360, duration: 60, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });

    // The server is alive: amber activity LEDs flicker.
    gsap.to('.server-leds .led-a', { opacity: 0.15, duration: 0.16, yoyo: true, repeat: -1, stagger: { each: 0.05 }, ease: 'steps(1)' });
    gsap.to('.server-leds .led:not(.led-a)', { opacity: 0.55, duration: 0.9, yoyo: true, repeat: -1, stagger: { each: 0.11 }, ease: 'sine.inOut' });

    var attacks = document.querySelectorAll('.scene-attack');
    attacks.forEach(function (group, i) {
      var track = group.querySelector('.track');
      var trackRev = group.querySelector('.track-rev');
      var projectile = group.querySelector('.projectile');
      var hit = group.querySelector('.hit');
      var burst = group.querySelector('.burst');
      if (!track || !trackRev || !projectile || !hit || !burst) return;
      var inDur = IN[i % IN.length];
      var outDur = OUT[i % OUT.length];
      var phase = PHASE[i % PHASE.length];
      var tl = gsap.timeline({ repeat: -1, delay: -phase });

      // Inbound: appear and ride the arc toward the shield.
      tl.to(projectile, { opacity: 1, duration: 0.06, ease: 'power1.out' }, 0);
      tl.to(projectile, {
        motionPath: { path: track, align: track, alignOrigin: [0.5, 0.5] },
        duration: inDur,
        ease: 'power1.in',
      }, 0);

      // Intercept: the shield blocks it (burst + core flash).
      tl.fromTo(burst, { attr: { r: 3 }, opacity: 0 }, { attr: { r: 13 }, opacity: 1, duration: 0.45, ease: 'power2.out' }, inDur);
      tl.to(burst, { opacity: 0, duration: 0.35, ease: 'power1.out' }, inDur + 0.45);
      tl.fromTo(hit, { attr: { r: 2 }, opacity: 0 }, { attr: { r: 7 }, opacity: 1, duration: 0.12, ease: 'power2.out' }, inDur);
      tl.to(hit, { opacity: 0, duration: 0.28, ease: 'power1.out' }, inDur + 0.12);

      // Repelled: the projectile bounces back out and fades.
      tl.to(projectile, {
        motionPath: { path: trackRev, align: trackRev, alignOrigin: [0.5, 0.5] },
        duration: outDur,
        ease: 'power2.out',
      }, inDur);
      tl.to(projectile, { opacity: 0, duration: 0.3, ease: 'power1.in' }, inDur + outDur - 0.3);
    });
  });
})();
