/* 目录滚动高亮：把左侧目录和正文当前位置对应起来 */
(function () {
  'use strict';

  var HEADER_OFFSET = 120; // 顶栏高度 57px + 余量

  function init() {
    var toc = document.querySelector('.toc-inline');
    var body = document.querySelector('.post-body');
    if (!toc || !body) return;

    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;

    var items = links.map(function (a) {
      var raw = a.getAttribute('href').slice(1);
      var el = document.getElementById(raw);
      if (!el) {
        try { el = document.getElementById(decodeURIComponent(raw)); } catch (e) { el = null; }
      }
      return el ? { a: a, el: el, li: a.closest('li') } : null;
    }).filter(Boolean);

    if (!items.length) return;

    var current = -2;

    function setActive(idx) {
      if (idx === current) return;
      current = idx;

      items.forEach(function (item, i) {
        var on = i === idx;
        item.a.classList.toggle('is-active', on);
        if (item.li) item.li.classList.toggle('is-active', on);
      });

      // 先算出当前项的祖先链，再统一打标：
      // 逐个 item 地 toggle 会被后面的兄弟节点把标记抹掉，导致只有最后一个子项能点亮父级。
      var ancestors = [];
      var activeItem = idx >= 0 ? items[idx] : null;
      if (activeItem && activeItem.li) {
        var up = activeItem.li.parentElement;
        var upLi = up ? up.closest('li') : null;
        while (upLi) {
          ancestors.push(upLi);
          upLi = upLi.parentElement ? upLi.parentElement.closest('li') : null;
        }
      }
      items.forEach(function (item) {
        if (!item.li) return;
        item.li.classList.toggle('is-ancestor', ancestors.indexOf(item.li) > -1);
      });

      var active = items[idx];
      if (active && toc.scrollHeight > toc.clientHeight) {
        var ar = active.a.getBoundingClientRect();
        var tr = toc.getBoundingClientRect();
        if (ar.top < tr.top + 8) {
          toc.scrollTop -= tr.top + 8 - ar.top;
        } else if (ar.bottom > tr.bottom - 8) {
          toc.scrollTop += ar.bottom - tr.bottom + 8;
        }
      }
    }

    function update() {
      var idx = -1;
      for (var i = 0; i < items.length; i++) {
        if (items[i].el.getBoundingClientRect().top - HEADER_OFFSET <= 0) idx = i;
      }
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) idx = items.length - 1;
      setActive(idx);
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        update();
      });
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
