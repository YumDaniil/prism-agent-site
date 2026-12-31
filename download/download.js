(function () {
  'use strict';

  var VERSION = '0.1.12.12';
  var TAG = 'build-349';
  var BASE = 'https://github.com/YumDaniil/prism-agent/releases/download/' + TAG + '/Prism-Agent-' + VERSION + '-';
  var OS = {
    mac: {
      name: 'macOS',
      file: 'macos.zip',
      meta: 'macOS 14+ · Apple Silicon (arm64) · 193,8 МБ · ZIP',
      label: 'Скачать для macOS'
    },
    win: {
      name: 'Windows',
      file: 'windows.zip',
      meta: 'Windows x64 · 172,5 МБ · ZIP',
      label: 'Скачать для Windows'
    },
    linux: {
      name: 'Linux',
      file: 'linux.tar.gz',
      meta: 'Linux x64 · 141,1 МБ · TAR.GZ',
      label: 'Скачать для Linux'
    }
  };

  function detectOs() {
    try {
      var uaData = navigator.userAgentData;
      if (uaData && typeof uaData.platform === 'string') {
        var p = uaData.platform.toLowerCase();
        if (p.indexOf('mac') === 0) return 'mac';
        if (p.indexOf('win') === 0) return 'win';
        if (p.indexOf('linux') === 0) return 'linux';
        if (p.indexOf('android') >= 0 || p.indexOf('ios') >= 0 || p.indexOf('chrome os') >= 0) return null;
      }
    } catch (e) { /* ignore */ }
    var ua = String(navigator.userAgent || '');
    var platform = String(navigator.platform || '');
    if (/iPhone|iPad|iPod|Android/i.test(ua)) return null;
    // iPadOS в «настольном» режиме притворяется Mac – отличим по касаниям.
    if (/Mac/i.test(platform) || /Mac OS X/i.test(ua)) {
      if (navigator.maxTouchPoints > 1) return null;
      return 'mac';
    }
    if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'win';
    if (/Linux/i.test(platform) || /Linux/i.test(ua)) return 'linux';
    return null;
  }

  function setAlt(el, osKey, hidden) {
    if (!el) return;
    if (hidden) el.hidden = true;
    else {
      el.hidden = false;
      el.href = BASE + OS[osKey].file;
    }
  }

  function init() {
    var osKey = detectOs();
    var titleOn = document.querySelector('.dl-title__on');
    var titleOs = document.getElementById('primaryOs');
    var hint = document.getElementById('osHint');
    var primaryBlock = document.getElementById('primaryBlock');
    var primaryDownload = document.getElementById('primaryDownload');
    var primaryLabel = document.getElementById('primaryLabel');
    var primaryMeta = document.getElementById('primaryMeta');
    var othersLabel = document.getElementById('othersLabel');
    var alts = {
      mac: document.getElementById('altMac'),
      win: document.getElementById('altWin'),
      linux: document.getElementById('altLinux')
    };

    if (!osKey) {
      if (titleOn) titleOn.hidden = true;
      if (titleOs) titleOs.hidden = true;
      if (hint) hint.textContent = 'Не удалось точно определить систему. Выберите подходящий файл ниже.';
      if (primaryBlock) primaryBlock.hidden = true;
      if (othersLabel) othersLabel.textContent = 'Выберите систему:';
      setAlt(alts.mac, 'mac', false);
      setAlt(alts.win, 'win', false);
      setAlt(alts.linux, 'linux', false);
      return;
    }

    var info = OS[osKey];
    if (titleOs) titleOs.textContent = info.name;
    if (hint) hint.textContent = 'Мы определили вашу систему: ' + info.name + '. Если это не так – выберите другой вариант ниже.';
    if (primaryDownload) primaryDownload.href = BASE + info.file;
    if (primaryLabel) primaryLabel.textContent = info.label;
    if (primaryMeta) primaryMeta.textContent = info.meta;
    if (othersLabel) othersLabel.textContent = 'Другие системы:';
    Object.keys(alts).forEach(function (key) {
      setAlt(alts[key], key, key === osKey);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Метрика: цель «download» – клик по любой кнопке скачивания архива
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="releases/download/"]') : null;
    if (!a) return;
    if (typeof window.ym === 'function') {
      window.ym(116142527, 'reachGoal', 'download');
    }
  });
})();
