// Abre o app quando o aviso é tocado.
// Se você já tem um sw.js, NÃO o substitua: copie só este bloco para o final dele.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(list => list.length ? list[0].focus() : clients.openWindow('./')));
});
