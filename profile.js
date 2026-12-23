/* Profile page: cover, photo, name and number. Tap the name to edit, tap the circles for social links. Logos: Simple Icons. */
(function () {
  var P = [
    { k: 'facebook', n: 'Facebook', c: '#0866ff', h: ['facebook.com', 'fb.com', 'fb.me'], b: 'https://facebook.com/', d: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
    { k: 'instagram', n: 'Instagram', c: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', h: ['instagram.com', 'instagr.am'], b: 'https://instagram.com/', d: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
    { k: 'whatsapp', n: 'WhatsApp', c: '#25d366', h: ['wa.me', 'whatsapp.com'], b: 'https://wa.me/', d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z' },
    { k: 'telegram', n: 'Telegram', c: '#26a5e4', h: ['t.me', 'telegram.me'], b: 'https://t.me/', d: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z' },
    { k: 'messenger', n: 'Messenger', c: '#00b2ff', h: ['m.me', 'messenger.com'], b: 'https://m.me/', d: 'M.001 11.639C.001 4.949 5.241 0 12.001 0S24 4.95 24 11.639c0 6.689-5.24 11.638-12 11.638-1.21 0-2.38-.16-3.47-.46a.96.96 0 00-.64.05l-2.39 1.05a.96.96 0 01-1.35-.85l-.07-2.14a.97.97 0 00-.32-.68A11.39 11.389 0 01.002 11.64zm8.32-2.19l-3.52 5.6c-.35.53.32 1.139.82.75l3.79-2.87c.26-.2.6-.2.87 0l2.8 2.1c.84.63 2.04.4 2.6-.48l3.52-5.6c.35-.53-.32-1.13-.82-.75l-3.79 2.87c-.25.2-.6.2-.86 0l-2.8-2.1a1.8 1.8 0 00-2.61.48z' },
    { k: 'tiktok', n: 'TikTok', c: '#000', h: ['tiktok.com'], b: 'https://tiktok.com/@', d: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
    { k: 'youtube', n: 'YouTube', c: '#ff0000', h: ['youtube.com', 'youtu.be'], b: 'https://youtube.com/@', d: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' },
    { k: 'x', n: 'X', c: '#000', h: ['x.com', 'twitter.com'], b: 'https://x.com/', d: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z' },
    { k: 'snapchat', n: 'Snapchat', c: '#fffc00', f: '#000', h: ['snapchat.com'], b: 'https://snapchat.com/add/', d: 'M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z' },
    { k: 'linkedin', n: 'LinkedIn', c: '#0a66c2', h: ['linkedin.com', 'lnkd.in'], b: 'https://linkedin.com/in/', d: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
    { k: 'discord', n: 'Discord', c: '#5865f2', h: ['discord.gg', 'discord.com'], b: 'https://discord.gg/', d: 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z' },
    { k: 'threads', n: 'Threads', c: '#000', h: ['threads.net', 'threads.com'], b: 'https://threads.net/@', d: 'M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z' }
  ];
  function init() {
    var page = document.getElementById('pfPage');
    if (!page || document.getElementById('pfView') || !window.GOYAME_RPC) return;
    var $ = function (id) { return document.getElementById(id); };
    var T = function (s) { return window.T ? window.T(s) : s; };
    function svg(d, line) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" ' + (line ? 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"') + '>' + d + '</svg>';
    }
    var ICON = {
      back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>', 1),
      share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', 1),
      pen: svg('<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', 1),
      copy: svg('<rect x="9" y="7" width="11" height="14" rx="2"/><path d="M5 17V5a2 2 0 0 1 2-2h8"/>', 1)
    };
    var links = {}, loaded = false;

    var css = document.createElement('style');
    css.textContent =
      '#pfView{--u:calc(min(100vw,480px) / 672);position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;background:#000;color:#fff;text-align:left;z-index:2}'
      + '.gp-box{position:relative;width:calc(var(--u) * 672);margin:0 auto}'
      + '.gp-cover{height:calc(var(--u) * 391);border-radius:calc(var(--u) * 28);background:linear-gradient(105deg,transparent 55%,rgba(0,0,0,.65)),linear-gradient(60deg,#1f74ad,#465bc4 38%,#7043dd 62%,#3b2468)}'
      + '#pfView button{display:flex;align-items:center;justify-content:center;width:auto;margin:0;padding:0;border:0;color:#fff;font:inherit;text-decoration:none;filter:none;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}'
      + '#pfView .gp-top{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);border-radius:50%;background:rgba(20,20,26,.82)}'
      + '.gp-top svg{width:52%;height:52%}'
      + '#pfView #pfViews{position:absolute;right:calc(var(--u) * 218);top:calc(var(--u) * 43)}#pfView #pfViews[hidden]{display:none}'
      + '#pfView .gp-av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);border-radius:50%;background:#000}'
      + '.gp-av .av{width:calc(100% - 10px);height:calc(100% - 10px);margin:0;font-size:calc(var(--u) * 52);font-weight:700}'
      + '.gp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;min-height:calc(var(--u) * 75)}'
      + '.gp-who{min-width:0}.gp-name{font-size:calc(var(--u) * 34);font-weight:700;line-height:1.25;word-break:break-word}'
      + '.gp-user{font-size:calc(var(--u) * 24);font-weight:600;color:#8e8e93;word-break:break-all}'
      + '#pfView .gp-no{flex:none;gap:calc(var(--u) * 18);height:calc(var(--u) * 66);padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:#1c1c1e;font-size:calc(var(--u) * 28);font-weight:700}'
      + '.gp-no svg{width:calc(var(--u) * 34);height:calc(var(--u) * 34);color:#aaa}'
      /* another person's profile */
      + '.pv.gp{--u:calc(min(100vw,480px) / 672);display:block;padding:0;overflow-x:hidden;background:#000;-webkit-backdrop-filter:none;backdrop-filter:none}'
      + '.pv.gp .pv-card{position:relative;width:calc(var(--u) * 672);margin:0 auto;text-align:left}'
      + '.pv.gp .pv-card>.av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);box-sizing:border-box;border:5px solid #000;margin:0;font-size:calc(var(--u) * 52)}'
      + '.pv.gp .pv-card>b{margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;padding-right:calc(var(--u) * 260);font-size:calc(var(--u) * 34)}'
      + '.pv.gp .pv-seen{margin:0 calc(var(--u) * 26);min-height:1.3em;font-size:calc(var(--u) * 24)}'
      + '.pv.gp .pv-card span.pv-no,.pv.gp .gp-mask{position:absolute;right:calc(var(--u) * 26);top:calc(var(--u) * 471);display:flex;align-items:center;height:calc(var(--u) * 66);margin:0;padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:#1c1c1e;color:#fff;font-size:calc(var(--u) * 28);font-weight:700;letter-spacing:0}'
      + '.pv.gp .gp-mask:empty{display:none}'
      + '.pv.gp .pv-back,.pv.gp .gp-send{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;border-radius:50%;background:rgba(20,20,26,.82);color:#fff;z-index:5}'
      + '.pv.gp .pv-back{left:calc(50% - var(--u) * 300)}.pv.gp .gp-send{width:calc(var(--u) * 72);right:calc(50% - var(--u) * 300)}'
      + '.pv.gp .gp-send svg,.pv.gp .pv-back svg{width:52%;height:52%}';
    document.head.appendChild(css);

    function mk(tag, cls, html, label) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (html) n.innerHTML = html;
      if (tag === 'button') n.type = 'button';
      if (label) n.setAttribute('aria-label', label);
      return n;
    }
    var view = mk('div'), box = mk('div', 'gp-box');
    view.id = 'pfView';
    var back = mk('button', 'gp-top no-rip', ICON.back, 'Back');
    back.style.left = 'calc(var(--u) * 36)';
    var stack = mk('button', 'gx-stack no-rip', '', 'Social links');
    var av = mk('button', 'gp-av no-rip', '<span class="av"></span>', 'Change photo');
    var row = mk('div', 'gp-row'), who = mk('div', 'gp-who'), name = mk('div', 'gp-name'), user = mk('div', 'gp-user');
    var no = mk('button', 'gp-no no-rip', '<span></span>' + ICON.copy, 'Copy number');
    name.setAttribute('role', 'button'); name.tabIndex = 0; who.appendChild(name); who.appendChild(user); row.appendChild(who); row.appendChild(no);
    [mk('div', 'gp-cover'), back, $('pfViews'), av, row, stack].forEach(function (n) { if (n) box.appendChild(n); });
    view.appendChild(box); page.appendChild(view);

    function number() { var v = $('pfNo').textContent.trim(); return /\d/.test(v) ? v : ''; }
    function sync() {
      av.firstChild.innerHTML = $('pfAv').innerHTML;
      name.textContent = $('pfName').textContent || 'Name';
      var mail = $('pfMail2').textContent;
      user.textContent = mail.indexOf('@') > 0 ? mail.split('@')[0] : '';
      var n = number();
      /* full number, or only the first digit when "Hide my number" is saved */
      var hide = !loaded || links.hide_no === '1';
      no.firstChild.textContent = !n ? '-' : hide ? n.charAt(0) + new Array(n.length).join('*') : n;
      paintStack();
    }
    var watch = new MutationObserver(sync);
    ['pfAv', 'pfName', 'pfMail2', 'pfNo'].forEach(function (id) { watch.observe($(id), { childList: true, characterData: true, subtree: true }); });

    function toast(title, msg) {
      var t = mk('div'); t.textContent = T(msg || title);
      t.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:999;padding:10px 18px;border-radius:20px;background:#fff;color:#000;font-size:14px;white-space:nowrap';
      document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800);
    }
    function copy(text) {
      if (!navigator.clipboard) return toast('Could not copy');
      navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, function () { toast('Could not copy'); });
    }
    back.addEventListener('click', function () { $('pfBack').click(); });
    av.addEventListener('click', function () { $('pfFile').click(); });
    name.addEventListener('click', editSheet);
    name.addEventListener('keydown', function (e) { if (e.key === 'Enter') editSheet(); });
    stack.addEventListener('click', socialSheet);
    no.addEventListener('click', function () { if (number()) copy(number()); });
    function share() {
      var lines = [name.textContent];
      if (number() && links.hide_no !== '1') lines.push('Number: ' + number());
      P.forEach(function (p) { if (saved(links, p)) lines.push(p.n + ': ' + saved(links, p)); });
      lines.push(location.origin);
      var text = lines.join('\n');
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else copy(text);
    }

    function saved(l, p) { var u = l && l[p.k]; return typeof u === 'string' && /^https:\/\//i.test(u) ? u : ''; }
    function parse(p, raw) {
      var v = String(raw || '').trim(), url = '';
      if (v.indexOf('/') > 0) {
        try {
          var u = new URL(/^https?:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : 'https://' + v), host = u.hostname.toLowerCase();
          if (p.h.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) url = 'https://' + host + u.pathname + u.search;
        } catch (e) {}
      } else if (p.k === 'whatsapp') {
        var n = v.replace(/[\s()+\-]/g, '');
        if (/^[1-9]\d{6,14}$/.test(n)) url = p.b + n;
      } else if (/^@?[A-Za-z0-9._\-]{1,60}$/.test(v)) url = p.b + v.replace(/^@/, '');
      return url.length <= 190 ? url : '';
    }
    function logo(p) {
      var n = mk('span', 'gx-ic gx-' + p.k, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p.d + '"/></svg>');
      n.style.background = p.c; n.style.color = p.f || '#fff';
      return n;
    }
    function paintStack() {
      var mine = P.filter(function (p) { return saved(links, p); });
      stack.textContent = '';
      mine.slice(0, 4).forEach(function (p) { stack.appendChild(logo(p)); });
      for (var i = mine.length; i < 3; i++) stack.appendChild(mk('span', 'gx-ic gx-empty'));
      stack.appendChild(mk('span', 'gx-more', mine.length > 4 ? '+' + (mine.length - 4) : mine.length ? 'Edit' : 'Add links'));
    }
    var sheet = mk('div', 'gx-wrap'), panel = mk('div', 'gx-sheet');
    panel.setAttribute('role', 'dialog'); sheet.appendChild(panel); page.appendChild(sheet);
    function close() { sheet.classList.remove('show'); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    function open(title) {
      panel.textContent = '';
      var head = mk('div', 'gx-head', '<b>' + title + '</b>'), x = mk('button', 'gx-btn no-rip', 'Done');
      x.addEventListener('click', close); head.appendChild(x); panel.appendChild(head);
      sheet.classList.add('show'); panel.scrollTop = 0;
    }
    function done(p, msg) {
      return p.then(function () { window.showToast('Saved', msg, 'ok'); }, function (e) {
        window.showToast('Something Went Wrong', 'Could not save. Check your internet and try again.', 'err'); throw e;
      });
    }
    /* read the server copy first, then change only one key */
    function change(key, value) {
      return rpc('goyame_socials_get', { p_no: mine || number() }).then(function (l) {
        var data = Object.assign({}, l);
        if (value) data[key] = value; else delete data[key];
        return window.GOYAME_RPC('goyame_socials_set', { p_links: data });
      });
    }
    function socialSheet() {
      if (!loaded) return toast('Please wait');
      open('Social links');
      P.forEach(function (p) {
        var u = saved(links, p), item = mk('div', 'gx-item');
        var head = mk('button', 'gx-line no-rip'), text = mk('span', 'gx-t'), small = mk('small');
        small.textContent = u ? u.replace(/^https:\/\/(www\.)?/, '') : 'Not added';
        text.appendChild(mk('b', '', p.n)); text.appendChild(small);
        head.appendChild(logo(p)); head.appendChild(text); head.appendChild(mk('i', '', u ? 'Edit' : 'Add'));
        var form = mk('div', 'gx-form'), input = mk('input'), ok = mk('button', 'gx-btn gx-main no-rip', 'Save'), del = mk('button', 'gx-btn no-rip', 'Remove');
        input.value = u; input.maxLength = 190; input.autocapitalize = 'none'; input.spellcheck = false;
        input.placeholder = p.k === 'whatsapp' ? 'Number with country code' : p.n + ' link or username';
        form.appendChild(input); form.appendChild(ok); if (u) form.appendChild(del);
        form.hidden = true;
        head.addEventListener('click', function () {
          var was = form.hidden;
          panel.querySelectorAll('.gx-form').forEach(function (f) { f.hidden = true; });
          form.hidden = !was; if (was) input.focus();
        });
        function save(value) {
          ok.disabled = del.disabled = true;
          done(change(p.k, value), 'Your links were updated.').then(function () { if (sheet.classList.contains('show')) socialSheet(); }, function () { ok.disabled = del.disabled = false; });
        }
        ok.addEventListener('click', function () {
          var url = parse(p, input.value);
          if (!url) return window.showToast('Something Went Wrong', 'Check the ' + p.n + ' link.', 'err');
          save(url);
        });
        del.addEventListener('click', function () { save(''); });
        item.appendChild(head); item.appendChild(form); panel.appendChild(item);
      });
    }
    function editSheet() {
      if (!loaded) return toast('Please wait');
      open('Edit profile');
      var input = mk('input'), ok = mk('button', 'gx-btn gx-main no-rip', 'Save name');
      input.value = name.textContent; input.maxLength = 60; input.placeholder = 'Your name';
      var f = mk('div', 'gx-form'); f.appendChild(input); f.appendChild(ok); panel.appendChild(f);
      ok.addEventListener('click', function () { done(window.GX_PROFILE.rename(input.value.trim()), 'Your name was updated.').then(close, function () {}); });
      var hide = mk('label', 'gx-line', '<span class="gx-t"><b>Hide my number</b></span><input type="checkbox">'), box2 = hide.lastChild;
      box2.checked = links.hide_no === '1';
      box2.addEventListener('change', function () { done(change('hide_no', box2.checked ? '1' : ''), 'Your profile was updated.').catch(function () { box2.checked = !box2.checked; }); });
      panel.appendChild(hide);
      function row(label, fn) { var b = mk('button', 'gx-line no-rip', '<span class="gx-t"><b>' + label + '</b></span>'); b.addEventListener('click', fn); panel.appendChild(b); }
      row('Change photo', function () { $('pfFile').click(); });
      if (window.__customAvatar) row('Use sign-in photo', function () { done(window.GX_PROFILE.resetPhoto(), 'Your photo was updated.').then(close, function () {}); });
      row('Share profile', share);
      var mail = mk('div', 'gx-mail'); mail.textContent = 'Signed in as ' + $('pfMail2').textContent; panel.appendChild(mail);
    }

    css.textContent +=
      '.gp-name{cursor:pointer}.gp-name::after{content:"\\270E";margin-left:8px;font-size:.7em;color:#8e8e93}'
      + '#pfView .gx-stack{justify-content:flex-start;margin:0 calc(var(--u) * 26);padding:2px;background:none}#pfView .gp-row{margin-bottom:calc(var(--u) * 30)}'
      + '.gx-ic{display:flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;box-shadow:0 0 0 2px #000}.gx-ic svg{width:56%;height:56%;fill:currentColor}'
      + '.gx-stack .gx-ic+.gx-ic,.pv .gx-row .gx-ic+.gx-ic{margin-left:-10px}.gx-empty{background:#2c2c2e}.gx-more{margin-left:10px;font-size:14px;color:#8e8e93}'
      + '.gx-x,.gx-tiktok{border:1px solid #333}.gx-tiktok svg{filter:drop-shadow(-1.5px -1px 0 #25f4ee) drop-shadow(1.5px 1px 0 #fe2c55)}'
      + '.gx-messenger{background:radial-gradient(circle at 20% 100%,#09f,#a033ff 60%,#ff5280 90%)!important}.gx-instagram{background:radial-gradient(circle at 30% 107%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)!important}'
      + '.gx-facebook,.gx-telegram{background:#fff!important}.gx-facebook{color:#0866ff!important}.gx-telegram{color:#26a5e4!important}.gx-facebook svg,.gx-telegram svg{width:100%;height:100%}'
      + '.gx-snapchat svg{width:66%;height:66%;overflow:visible;fill:#fff;stroke:#000;stroke-width:1.3px}'
      + '.gx-wrap{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-end;background:rgba(0,0,0,.6);visibility:hidden;opacity:0;transition:.25s}.gx-wrap.show{visibility:visible;opacity:1}'
      + '.gx-sheet{width:100%;max-width:480px;max-height:85%;overflow-y:auto;margin:0 auto;padding:0 18px 28px;border-radius:22px 22px 0 0;background:#141416;color:#fff;text-align:left;transform:translateY(40px);transition:transform .25s}.show .gx-sheet{transform:none}'
      + '.gx-head{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:16px 0 10px;background:#141416;font-size:18px}'
      + '.gx-wrap button{width:auto;margin:0;box-shadow:none;filter:none;font:inherit;cursor:pointer}'
      + '.gx-wrap .gx-line{display:flex;align-items:center;gap:14px;width:100%;padding:11px 0;border:0;background:none;color:#fff;text-align:left}'
      + '.gx-t{flex:1;min-width:0}.gx-t b{display:block;font-size:15px}.gx-t small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#8e8e93;font-size:13px}.gx-line i{font-style:normal;font-size:13px;color:#8e8e93}'
      + '.gx-line input{appearance:none;width:46px;height:28px;border-radius:14px;margin:0;background:radial-gradient(circle at 14px,#fff 11px,transparent 12px) #3a3a3c}.gx-line input:checked{background:radial-gradient(circle at 32px,#fff 11px,transparent 12px) #34c759}'
      + '.gx-form{display:flex;flex-wrap:wrap;gap:8px;padding:6px 0 12px}.gx-form[hidden]{display:none}.gx-form input{width:100%;padding:12px;border:1px solid #3a3a3c;border-radius:10px;background:#000;color:#fff;font:inherit;font-size:16px}'
      + '.gx-wrap .gx-btn{flex:none;padding:9px 16px;border:0;border-radius:10px;background:#2c2c2e;color:#fff}.gx-wrap .gx-main{flex:1;background:#fff;color:#000;font-weight:700}'
      + '.gx-mail{padding-top:14px;font-size:13px;color:#8e8e93;word-break:break-all}'
      + '.pv .gx-row{display:flex;margin:calc(var(--u) * 30) calc(var(--u) * 26)}.gx-row a{display:contents}';

    var rpc = window.GOYAME_RPC, mine = '', mask = null, others = null;
    window.GOYAME_RPC = function (fn, args) {
      if (fn === 'goyame_socials_set') {
        return rpc(fn, args).then(function (r) { links = args.p_links || {}; loaded = true; sync(); return r; });
      }
      var p = rpc.apply(this, arguments);
      if (fn === 'goyame_socials_get') {
        var no0 = String(args.p_no), other = no0 !== mine && no0 !== number();
        if (other && mask) { mask.textContent = ''; others.textContent = ''; }
        p.then(function (l) {
          if (other) {
            if (others) { others.textContent = ''; P.forEach(function (p) {
              if (!saved(l, p)) return;
              var link = mk('a'); link.href = saved(l, p); link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-label', p.n);
              link.appendChild(logo(p)); others.appendChild(link);
            }); }
            /* hidden number: only the first digit, and it cannot be copied */
            if (mask) mask.textContent = l && l.hide_no === '1' ? no0.charAt(0) + new Array(no0.length).join('*') : '';
            return;
          }
          links = l || {}; loaded = true; sync();
        }, function () {});
      }
      return p;
    };
    function load() {
      rpc('goyame_my_profile').then(function (n) {
        mine = String(n || '');
        if (mine && !number()) $('pfNo').textContent = mine;
        return rpc('goyame_socials_get', { p_no: mine });
      }).then(function (l) { links = l || {}; loaded = true; sync(); }).catch(function () {});
    }
    new MutationObserver(function () {
      var open = document.body.classList.contains('pf-open');
      if (!open) close();
      if (open && !init.open) { links = {}; loaded = false; view.scrollTop = 0; sync(); load(); }
      init.open = open;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    /* Another person's profile: the same design, without menu and edit */
    var pv = document.querySelector('.pv');
    if (pv) {
      var card = pv.querySelector('.pv-card');
      pv.classList.add('gp');
      card.insertBefore(mk('div', 'gp-cover'), card.firstChild);
      mask = mk('span', 'gp-mask'); card.appendChild(mask);
      others = mk('div', 'gx-row'); card.appendChild(others);
      var send = mk('button', 'gp-send no-rip', ICON.share, 'Share');
      pv.appendChild(send);
      send.addEventListener('click', function () {
        var lines = [card.querySelector('b').textContent], n = card.querySelector('.pv-no');
        if (!n.classList.contains('hid')) lines.push('Number: ' + n.textContent.trim());
        var text = lines.join('\n');
        if (navigator.share) navigator.share({ text: text }).catch(function () {});
        else copy(text);
      });
    }

    sync();
    if (document.body.classList.contains('pf-open')) { init.open = true; load(); }
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();    function paintStack() {
      var first = ['x', 'facebook', 'whatsapp'];
      var all = first.map(function (k) { return P.filter(function (p) { return p.k === k; })[0]; })
        .concat(P.filter(function (p) { return first.indexOf(p.k) < 0; }));
      var mine = all.filter(function (p) { return saved(links, p); });
      var left = all.filter(function (p) { return !saved(links, p); });
      stack.textContent = '';
      (left.length ? left : all).slice(0, 5).forEach(function (p) { stack.appendChild(logo(p)); });
      stack.appendChild(mk('span', 'gx-more', mine.length ? 'Edit' : 'Add links'));
}
