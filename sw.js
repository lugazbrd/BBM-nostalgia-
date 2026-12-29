// BBM Nostalgia static app shell. Bump the version whenever shell assets change.
const CACHE_NAME = 'bbmate-v93';
const SHELL_ASSETS = [
  './',
  './index.html',
  './bbm.js',
  './config.js',
  './manifest.webmanifest',
  './phone-frame.css',
  './setup-wizard.css',
  './action-bar.css',
  './chat-list.css',
  './contact-list.css',
  './search-bar.css',
  './invite-list.css',
  './profile.css',
  './contact-profile.css',
  './own-profile.css',
  './status-feed.css',
  './group-list.css',
  './chat-bubble.css',
  './system-notice.css',
  './input-bar.css',
  './attach-picker.css',
  './emoticon-picker.css',
  './bbm-shell.css',
  './bottom-nav.css',
  './slide-menu.css',
  './settings-screen.css',
  './assets/sounds/beep.ogg',
  './assets/ping/ic_item_message_ping.png',
  './assets/sounds/notification_bbm.wav',
  './assets/tabbar-original/actions_bar.png',
  './assets/actionbar/back.png',
  './assets/settings/actionbar_background.png',
  './assets/settings/drill_down_button.png',
  './assets/settings/spinner_bg_normal_clean.png',
  './assets/settings/spinner_bg_pressed_clean.png',
  './assets/settings/button_bg_normal_clean.png',
  './assets/settings/button_bg_pressed_clean.png',
  './assets/settings/button_bg_disabled_clean.png',
  './assets/actionbar/ic_top_new_chat.png',
  './assets/attach/ic_camera.png',
  './assets/attach/ic_attach_picture.png',
  './assets/attach/ic_attach_voicenote.png',
  './assets/original-apk/res/drawable-xhdpi/actionbar_drop_shadow.png',
  './assets/original-apk/res/drawable-xhdpi/contact_search_cancel_mark.png',
  './assets/original-apk/res/drawable-xhdpi/drill_down_button.png',
  './assets/original-apk/res/drawable-xhdpi/ic_item_message_sent.png',
  './assets/original-apk/res/drawable-xhdpi/ic_item_message_delivered.png',
  './assets/original-apk/res/drawable-xhdpi/ic_item_message_r.png',
  './assets/original-apk/res/drawable-xhdpi/ic_mainmenu_chats.png',
  './assets/original-apk/res/drawable-xhdpi/ic_mainmenu_contacts.png',
  './assets/original-apk/res/drawable-xhdpi/ic_mainmenu_groups.png',
  './assets/original-apk/res/drawable-xhdpi/ic_mainmenu_invite.png',
  './assets/original-apk/res/drawable-xhdpi/ic_mainmenu_settings.png',
  './assets/original-apk/res/drawable-xhdpi/ic_mainmenu_updates.png',
  './assets/original-apk/res/drawable-xhdpi/ic_overflow_broadcast.png',
  './assets/original-apk/res/drawable-xhdpi/ic_overflow_invite.png',
  './assets/original-apk/res/drawable-xhdpi/ic_busy_tiny.png',
  './assets/original-apk/res/drawable-xhdpi/list_header_blue_divider.png',
  './assets/original-apk/res/drawable-xhdpi/no_blocked_guy.png',
  './assets/original-apk/res/drawable-xhdpi/no_chats_guy.png',
  './assets/original-apk/res/drawable-xhdpi/no_contacts_guy.png',
  './assets/original-apk/res/drawable-xhdpi/no_groups.png',
  './assets/original-apk/res/drawable-xhdpi/no_invitations.png',
  './assets/original-apk/res/drawable-xhdpi/no_updates_image.png',
  './assets/original-apk/res/drawable-mdpi/list_item_default_divider.9.png',
  './assets/tabbar-original/main_tab_bar_tab_base_line.9.png',
  './assets/tabbar-original/main_tab_bar_tab_high_line.9.png',
  './assets/tabbar-original/main_tab_bar_tab_pressed.png',
  './assets/original-apk/res/drawable-xhdpi/main_tab_bar_tab_pressed_left.png',
  './assets/inputbar/edit_background_enabled.png',
  './assets/inputbar/edit_background_selected.png',
  './assets/inputbar/emoticon_button.png',
  './assets/inputbar/emoticon_button_selected.png',
  './assets/tabicons/ic_tab_invites.png',
  './assets/tabicons/ic_tab_updates.png',
  './assets/tabicons/ic_tab_chats.png',
  './assets/tabicons/ic_tab_contacts.png',
  './assets/tabicons/ic_tab_groups.png',
  './assets/original-apk/res/drawable-xhdpi/invite_more.png',
  './assets/original-apk/res/drawable-xhdpi/attach.png',
  './assets/original-apk/res/drawable-xhdpi/ic_overflow_send.png',
  './assets/original-apk/res/drawable-xhdpi/ic_overflow_ping.png',
  './assets/original-apk/res/drawable-xhdpi/ic_overflow_copy_chat.png',
  './assets/original-apk/res/drawable-xhdpi/ic_overflow_delete.png'
];
const NETWORK_FIRST = new Set(SHELL_ASSETS);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) =>
          (key.startsWith('bbm-') || key.startsWith('bbmate-')) &&
          key !== CACHE_NAME
        ).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (NETWORK_FIRST.has(requestUrl.pathname === '/' ? './' : `.${requestUrl.pathname}`)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || Response.error())
    );
    return;
  }

  // Cache local images/fonts after first successful request; new app versions
  // clear old caches during activation.
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});
