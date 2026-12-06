/* global window, document, IntersectionObserver */
/**
 * giscus lazy loader
 * 只有在用户滚动接近评论区时才加载 giscus 客户端，避免每篇正文都额外请求第三方脚本。
 * 所有参数从挂载点的 data-* 属性读取，配置改在 _config.yml 的 theme_config.giscus。
 */
(function () {
  'use strict';

  var ATTRIBUTES = [
    'repo',
    'repo-id',
    'category',
    'category-id',
    'mapping',
    'strict',
    'reactions-enabled',
    'emit-metadata',
    'input-position',
    'theme',
    'lang'
  ];

  var mounted = false;

  function mount(host) {
    if (mounted) {
      return;
    }
    mounted = true;

    var script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';

    ATTRIBUTES.forEach(function (name) {
      var value = host.getAttribute('data-' + name);
      if (value !== null && value !== '') {
        script.setAttribute('data-' + name, value);
      }
    });

    host.appendChild(script);
  }

  function init() {
    var host = document.querySelector('.post-comments .giscus');
    if (!host) {
      return;
    }

    if (!('IntersectionObserver' in window)) {
      mount(host);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          observer.disconnect();
          mount(host);
        }
      });
    }, { rootMargin: '400px 0px' });

    observer.observe(host);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
