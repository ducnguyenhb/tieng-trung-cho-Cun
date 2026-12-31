// Chỉ bật khi chạy qua http(s); mở bằng bấm đúp (file://) thì bỏ qua.
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if (!('serviceWorker' in navigator)) return;
  addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function (e) {
      console.warn('Không bật được chế độ ngoại tuyến:', e);
    });
  });
})();
