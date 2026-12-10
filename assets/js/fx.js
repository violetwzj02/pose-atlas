/**
 * PoseAtlas Motion helpers (vanilla). Requires global Motion from vendor/motion.js.
 * Respects prefers-reduced-motion. Prefer transform/opacity for list performance.
 */
(function (global) {
  'use strict';
  var Mot = global.Motion || {};
  var animate = Mot.animate;
  var stagger = Mot.stagger;
  var reduceMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() {
    return !!(reduceMQ && reduceMQ.matches);
  }
  function can() {
    return !reduced() && typeof animate === 'function';
  }

  function clearInline(el) {
    if (!el || !el.style) return;
    el.style.opacity = '';
    el.style.transform = '';
  }

  function staggerNewCards(grid) {
    if (!grid) return;
    var nodes = grid.querySelectorAll('.card:not([data-fx])');
    if (!nodes.length) return;
    var list = Array.prototype.slice.call(nodes);
    list.forEach(function (el) {
      el.setAttribute('data-fx', '1');
      if (can()) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(28px) scale(0.94)';
      }
    });
    if (!can()) return;
    try {
      animate(
        list,
        { opacity: [0, 1], y: [28, 0], scale: [0.94, 1] },
        {
          duration: 0.55,
          delay: typeof stagger === 'function' ? stagger(0.045, { startDelay: 0.04 }) : 0,
          easing: [0.22, 1, 0.36, 1]
        }
      );
    } catch (err) {
      list.forEach(clearInline);
    }
  }

  function enterView(view) {
    if (!view) return;
    if (!can()) {
      clearInline(view);
      return;
    }
    try {
      animate(
        view,
        { opacity: [0, 1], x: [36, 0] },
        { duration: 0.42, easing: [0.22, 1, 0.36, 1] }
      );
    } catch (err) {
      clearInline(view);
    }
  }

  var modalOutBusy = false;
  function animateModalIn(dialog) {
    if (!dialog) return;
    dialog.classList.add('fx-js');
    if (!can()) return;
    var panel = dialog.querySelector('.modal-in');
    if (panel) {
      panel.style.transformOrigin = '50% 42%';
      try {
        animate(
          panel,
          { opacity: [0, 1], scale: [0.82, 1], y: [36, 0] },
          { type: 'spring', stiffness: 380, damping: 24, mass: 0.9 }
        );
      } catch (err) {
        clearInline(panel);
      }
    } else {
      animate(dialog, { opacity: [0, 1] }, { duration: 0.28 });
    }
  }

  function animateModalOut(dialog, done) {
    if (!dialog) {
      if (done) done();
      return;
    }
    if (!can() || modalOutBusy) {
      if (done) done();
      return;
    }
    modalOutBusy = true;
    var panel = dialog.querySelector('.modal-in') || dialog;
    var ctrl;
    try {
      ctrl = animate(
        panel,
        { opacity: [1, 0], scale: [1, 0.92], y: [0, 18] },
        { duration: 0.24, easing: [0.4, 0, 1, 1] }
      );
    } catch (err) {
      modalOutBusy = false;
      if (done) done();
      return;
    }
    var finish = function () {
      modalOutBusy = false;
      if (done) done();
    };
    if (ctrl && ctrl.finished && typeof ctrl.finished.then === 'function') {
      ctrl.finished.then(finish, finish);
    } else {
      setTimeout(finish, 260);
    }
  }

  function themeSwap() {
    if (!can()) return;
    var body = document.body;
    if (!body) return;
    animate(body, { opacity: [0.78, 1] }, { duration: 0.28, easing: 'easeOut' });
  }

  function revealImg(img) {
    if (!img || !img.classList || !img.classList.contains('fade-in')) return;
    if (img.getAttribute('data-faded') === '1') return;
    img.setAttribute('data-faded', '1');
    if (!can()) {
      img.style.opacity = '1';
      img.classList.remove('fade-in');
      return;
    }
    try {
      var ctrl = animate(img, { opacity: [0, 1] }, { duration: 0.4, easing: 'easeOut' });
      var done = function () {
        img.classList.remove('fade-in');
        img.style.opacity = '';
      };
      if (ctrl && ctrl.finished && typeof ctrl.finished.then === 'function') ctrl.finished.then(done, done);
      else setTimeout(done, 420);
    } catch (err) {
      img.classList.remove('fade-in');
      img.style.opacity = '1';
    }
  }

  function hydrateImages(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('img.fade-in'), function (img) {
      if (img.complete && img.naturalWidth > 0) revealImg(img);
    });
  }

  document.addEventListener(
    'load',
    function (e) {
      var t = e.target;
      if (t && t.tagName === 'IMG') revealImg(t);
    },
    true
  );

  if (reduceMQ && typeof reduceMQ.addEventListener === 'function') {
    reduceMQ.addEventListener('change', function () {});
  }

  global.PAFX = {
    can: can,
    reduced: reduced,
    staggerNewCards: staggerNewCards,
    enterView: enterView,
    animateModalIn: animateModalIn,
    animateModalOut: animateModalOut,
    themeSwap: themeSwap,
    revealImg: revealImg,
    hydrateImages: hydrateImages
  };
})(typeof window !== 'undefined' ? window : this);
