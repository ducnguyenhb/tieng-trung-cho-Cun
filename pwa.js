// Chạy ngoại tuyến và tự nhận bản mới. Chỉ bật qua http(s); mở bằng bấm đúp (file://) thì bỏ qua.
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if (!('serviceWorker' in navigator)) return;
  var sw = navigator.serviceWorker, had = !!sw.controller, ready = false, touched = false, bar = null, reg = null, last = 0;
  // Đang làm dở ở các màn hình này thì không tải lại và không hiện thông báo.
  var busy = function () { return /^#\/(new\b|quiz|speak\/|writing\/|review|setup|hanzi|correct|lesson\/)/.test(location.hash); };
  var home = function () { return /^(#\/?(home)?)?$/.test(location.hash); };
  ['pointerdown', 'keydown', 'input'].forEach(function (t) { addEventListener(t, function () { touched = true; }, true); });

  function reload() {
    try {
      if (Date.now() - (+sessionStorage.getItem('pwa-reload') || 0) < 15000) return false;
      sessionStorage.setItem('pwa-reload', Date.now());
    } catch (e) { return false; }
    location.reload();
    return true;
  }
  function apply() {
    if (!ready) return;
    if (busy()) { if (bar) bar.style.display = 'none'; return; }
    if ((!touched || home()) && reload()) return;
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'capnhat';
      bar.setAttribute('role', 'status');
      bar.style.cssText = 'position:fixed;z-index:25;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:12px;box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px);padding:8px 8px 8px 18px;border-radius:26px;background:#1c1a45;color:#fff;font-weight:600';
      var t = document.createElement('span'), b = document.createElement('button');
      t.textContent = 'App có bản mới';
      b.type = 'button';
      b.textContent = 'Cập nhật ngay';
      b.style.cssText = 'min-height:44px;padding:0 18px;border:0;border-radius:20px;background:#ffd333;color:#1c1a45;font:inherit;font-weight:700;cursor:pointer';
      b.addEventListener('click', function () { location.reload(); });
      bar.append(t, b);
      document.body.append(bar);
    }
    bar.style.display = 'flex';
  }

  sw.addEventListener('controllerchange', function () {
    if (!had) { had = true; return; } // lần mở đầu tiên, chưa có bản cũ
    ready = true;
    if (document.readyState === 'complete') apply(); else addEventListener('load', apply);
  });
  addEventListener('hashchange', apply);
  function check() {
    if (!reg || document.hidden || Date.now() - last < 6e4) return;
    last = Date.now();
    reg.update().catch(function () {});
  }
  document.addEventListener('visibilitychange', check);
  setInterval(check, 18e5);
  addEventListener('load', function () {
    sw.register('sw.js', { updateViaCache: 'none' }).then(function (r) { reg = r; last = Date.now(); }).catch(function (e) {
      console.warn('Không bật được chế độ ngoại tuyến:', e);
    });
  });
})();
