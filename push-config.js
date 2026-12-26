/* Notifications: the Firebase web config and VAPID public key. Both are safe to be public.
   Never put the service account key (a JSON with "private_key") in this repo.
   While these are empty, the site has no notification button. */
self.GX_PUSH = {
  firebase: {
    apiKey: 'AIzaSyCdifpJDC38BRX9huWLODd0mIu4DQAi7Ps',
    authDomain: 'galaxy-xi-738f5.firebaseapp.com',
    projectId: 'galaxy-xi-738f5',
    storageBucket: 'galaxy-xi-738f5.firebasestorage.app',
    messagingSenderId: '130465252324',
    appId: '1:130465252324:web:685c5fa1e99a69bd68bdf1'
  },
  vapidKey: 'BBvMNJ5B9NvZGs-q4bgV9oN6IFJ6SKcQvSFluDZmDQPokC7SqbkiElgVctLNzg1o48UTf4jwe9jwcf0ImgTzN7o'
};
