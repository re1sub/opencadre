## [1.15.1](https://github.com/re1sub/opencadre/compare/v1.15.0...v1.15.1) (2026-12-14)


### Bug Fixes

* **db:** close RLS and RPC access holes ([96a597b](https://github.com/re1sub/opencadre/commit/96a597b0f4ac18a56af7d566d9c0c56e4ebcf0b1))

# [1.15.0](https://github.com/re1sub/opencadre/compare/v1.14.1...v1.15.0) (2026-12-04)


### Features

* **auth:** protect the auth forms with Cloudflare Turnstile ([5f3bf19](https://github.com/re1sub/opencadre/commit/5f3bf19cdc59e1cfa7bccc3fe6d42416e9039474))
* **legal:** disclose Turnstile bot protection ([894e4fb](https://github.com/re1sub/opencadre/commit/894e4fb05bfa9de3823423acaded0e2c7fbd126a))

## [1.14.1](https://github.com/re1sub/opencadre/compare/v1.14.0...v1.14.1) (2026-12-01)


### Bug Fixes

* **TablePage:** remove offset for sticky headers ([49110fe](https://github.com/re1sub/opencadre/commit/49110fed3752f432f6d5561a299d64094a6ec953))
* **TablePage:** set correct scrollParent ([f5dd599](https://github.com/re1sub/opencadre/commit/f5dd599ca0cc68a326ec3bb5e39fa315ac9581ff))

# [1.14.0](https://github.com/re1sub/opencadre/compare/v1.13.0...v1.14.0) (2026-12-01)


### Bug Fixes

* **crypto:** scope device link refresh and prune expired requests ([d9f3e6b](https://github.com/re1sub/opencadre/commit/d9f3e6bfd6dec31787e434b357f8e07b3699891c))
* **notifications:** use valid button size token ([184c021](https://github.com/re1sub/opencadre/commit/184c021f0e72179db8e396fab6b57e15ccac133e))
* **workspace:** initialize wa-page navigation toggle state ([02ab7c6](https://github.com/re1sub/opencadre/commit/02ab7c63e6257990bd027bc77a755b31735f2382))
* **workspace:** keep the newest page row when realtime echoes overlap ([119acb5](https://github.com/re1sub/opencadre/commit/119acb5f323b2a064e03b8f72b2fed34f9ab13c7))
* **workspace:** separate AI assistant drawer and docked state ([3e16dbc](https://github.com/re1sub/opencadre/commit/3e16dbca0d2f13e034f532b30e9985f938c72f29))
* **workspace:** stop the page title fighting edits ([e243a90](https://github.com/re1sub/opencadre/commit/e243a905647dc8211ee8120fb4c66b6f75e6ce11))


### Features

* **ai:** add workspace assistant tools and sidebar ([803e09c](https://github.com/re1sub/opencadre/commit/803e09cd6d2fb87aa72cbca4ff744201d9a71bf7))
* **ai:** persist workspace context setting in user settings ([76fe9ed](https://github.com/re1sub/opencadre/commit/76fe9ede3a34dfdbf902cddd5af847eda49b815a))

# [1.13.0](https://github.com/re1sub/opencadre/compare/v1.12.0...v1.13.0) (2026-11-29)


### Bug Fixes

* **edge:** pin ai-generate dependencies and forward threadId ([9112b44](https://github.com/re1sub/opencadre/commit/9112b4449763a14023107b0309990b185d085f11))
* **home:** degrade gracefully when GitHub releases are unavailable ([66b6228](https://github.com/re1sub/opencadre/commit/66b62287c0eb8253e4b4fc849c1a476a524b2445))


### Features

* **app:** add AI page context and fix comment identity ([9887d2e](https://github.com/re1sub/opencadre/commit/9887d2e871d1e64f06d3d0dc1fec737e8f7f9696))
* **workspace:** seal member display names per workspace ([3933703](https://github.com/re1sub/opencadre/commit/393370374abe480de27fab1dd8d82777193fc662))

# [1.12.0](https://github.com/re1sub/opencadre/compare/v1.11.0...v1.12.0) (2026-11-26)


### Features

* **app:** add self-host feature flags and avatar fallback ([5ca50e5](https://github.com/re1sub/opencadre/commit/5ca50e5ae8ef19fd8051280c61d0c581a8fe7e95))
* **config:** rename Supabase client env vars ([487a7d9](https://github.com/re1sub/opencadre/commit/487a7d9e2a1034fd2cdf0624d09faf32087539fc))
* **db:** move retention to pg_cron and sync avatars ([01d2785](https://github.com/re1sub/opencadre/commit/01d278515fbfabb222ae8cf1147c2d5578a410f0))
* **self-hosting:** add Docker-only deployment stack ([21336e0](https://github.com/re1sub/opencadre/commit/21336e07901a6a911f8379fc98ae1ac1ae38f9dd))


### Performance Improvements

* **build:** split icon and schema chunks ([8e7e5dc](https://github.com/re1sub/opencadre/commit/8e7e5dc13a07e97cabfdb40e01ba7897ea5d0efd))

# [1.11.0](https://github.com/re1sub/opencadre/compare/v1.10.2...v1.11.0) (2026-11-26)


### Features

* **auth:** add Google sign-in with workspace redirect ([dec72f4](https://github.com/re1sub/opencadre/commit/dec72f43296ef8f44a93b4c28059b0876aee4f8a))

## [1.10.2](https://github.com/re1sub/opencadre/compare/v1.10.1...v1.10.2) (2026-11-25)


### Bug Fixes

* **ci:** windows runner failing ([fb61516](https://github.com/re1sub/opencadre/commit/fb615160f7170337d461a4301634aa9e314636b3))

## [1.10.1](https://github.com/re1sub/opencadre/compare/v1.10.0...v1.10.1) (2026-11-25)


### Bug Fixes

* **android:** respect safe-area insets across app layout ([0c00da0](https://github.com/re1sub/opencadre/commit/0c00da070dad158c3b6320021efcb549e397f682))
* **ui:** anchor AI assistant composer to drawer footer ([6b9c2e5](https://github.com/re1sub/opencadre/commit/6b9c2e55ea4694277379130f38b952cdea7550a0))

# [1.10.0](https://github.com/re1sub/opencadre/compare/v1.9.0...v1.10.0) (2026-11-24)


### Bug Fixes

* **release:** disable husky hooks in create-release job ([266a7e0](https://github.com/re1sub/opencadre/commit/266a7e05ec3e30e02c16a2448a99894d46cbaf38))
* **ui:** honor autofocus in Web Awesome dialogs ([a1a06d8](https://github.com/re1sub/opencadre/commit/a1a06d819b09384a8b29c4843e035ff344684f0b))


### Features

* **workspace:** add resizable space-aware AI sidebar ([d2fdb54](https://github.com/re1sub/opencadre/commit/d2fdb54a8ef33826ab422f0bbeeccd567eaddc03))
* **workspace:** open AI sidebar on desktop home ([52a45d0](https://github.com/re1sub/opencadre/commit/52a45d0d6296e9911b351ce0d0a59e0cb2f599b0))

# [1.9.0](https://github.com/re1sub/opencadre/compare/v1.8.0...v1.9.0) (2026-11-24)


### Bug Fixes

* **sidebar:** resize handler height ([b1379c4](https://github.com/re1sub/opencadre/commit/b1379c4da70f572f1cba9b82065b5fbd1ca019fa))


### Features

* **account:** transfer ownership on delete and anonymize comments ([ae1297f](https://github.com/re1sub/opencadre/commit/ae1297fce6e97a5f9beb3242212f82f9d25d6bc8))

# [1.8.0](https://github.com/re1sub/opencadre/compare/v1.7.0...v1.8.0) (2026-11-23)


### Features

* **db:** add E2EE schema, device links, rotation, and security events ([f256fc9](https://github.com/re1sub/opencadre/commit/f256fc95557d5b7e01b80be25e28c961b03d672a))
* **e2ee:** seal protected content end to end ([574899d](https://github.com/re1sub/opencadre/commit/574899df3340dc350f1e44d539be4016e85b1615))
* **edge:** add session revocation and harden invite and cleanup functions ([c4dc2a9](https://github.com/re1sub/opencadre/commit/c4dc2a9169b04a42b7cbf1ddd6398c2a6d4dfc88))
* **ui:** add AI assistant aside to workspace ([50e4063](https://github.com/re1sub/opencadre/commit/50e4063763958e975b36f55f16ccf25171a7a7e7))
* **ui:** show app version on auth page and settings dialog ([1535a52](https://github.com/re1sub/opencadre/commit/1535a52caf3478fb2fdb9347fae8c7909f1d056b))


### Performance Improvements

* **test:** reuse jsdom environments with vmThreads ([9327e64](https://github.com/re1sub/opencadre/commit/9327e64e37b06c5c30a592999c2a6bb34f9f720d))

# [1.7.0](https://github.com/re1sub/opencadre/compare/v1.6.0...v1.7.0) (2026-11-04)


### Bug Fixes

* **TablePage:** virtualisation not working, not loading more rows ([0beabbb](https://github.com/re1sub/opencadre/commit/0beabbb9fff67386913f6faa9a40f51cc0de1804))


### Features

* **TablePage:** add loading state and skeletons ([01e870d](https://github.com/re1sub/opencadre/commit/01e870dc0a3c95753a0ec37cffce3469acae473e))
* **TablePage:** make checkbox cell easier to click ([a06c79f](https://github.com/re1sub/opencadre/commit/a06c79fe60a003e020f2fc301c637e1fa61a215a))

# [1.6.0](https://github.com/re1sub/opencadre/compare/v1.5.1...v1.6.0) (2026-10-16)


### Bug Fixes

* **icons:** regenerate app icons from manifest ([0b4830e](https://github.com/re1sub/opencadre/commit/0b4830e251b7e489232bc320fb6103ae50c8f969))
* **workspace:** only snap home action grids on small screens ([69cfafe](https://github.com/re1sub/opencadre/commit/69cfafe15fa1bcdae468b2d52ae76f80714c44c9))
* **workspace:** style add-page button and separate home button border ([69bd822](https://github.com/re1sub/opencadre/commit/69bd822694f922abcf2aa47d527616430803115c))


### Features

* **brand:** add 1024px logo and Android icon sources with icon manifest ([7ccdcf8](https://github.com/re1sub/opencadre/commit/7ccdcf883a4ad4699be77f4df6f38b111a4213f5))
* **brand:** refresh web favicons and web app manifest ([adc10b2](https://github.com/re1sub/opencadre/commit/adc10b23b33c54d1fb163a4fb00f39e1dd99c87f))

## [1.5.1](https://github.com/re1sub/opencadre/compare/v1.5.0...v1.5.1) (2026-10-12)


### Bug Fixes

* renegerate tauri icons correctly ([938c330](https://github.com/re1sub/opencadre/commit/938c330bccebba764678c9f3faf8d43af9f21a26))

# [1.5.0](https://github.com/re1sub/opencadre/compare/v1.4.1...v1.5.0) (2026-10-12)


### Features

* replace app icon / logo ([f67b09c](https://github.com/re1sub/opencadre/commit/f67b09c19b6ddadaca5f83bd26a276c16a72bdcc))

## [1.4.1](https://github.com/re1sub/opencadre/compare/v1.4.0...v1.4.1) (2026-10-09)


### Bug Fixes

* **ai:** restore CORS headers for ai-generate edge function ([92491cd](https://github.com/re1sub/opencadre/commit/92491cd156cd95d7b6794736a8c432bd8bf30de0))
* **csp:** disable Zod JIT to avoid runtime eval ([453ea75](https://github.com/re1sub/opencadre/commit/453ea7544f0d650c28369b3307f6487fb5316ee5))
* **csp:** restrict font-src to 'self' ([229198d](https://github.com/re1sub/opencadre/commit/229198d9a088e2fb75fc013656a11c16b1d011c6))
* **csp:** restrict font-src to 'self' ([eebf095](https://github.com/re1sub/opencadre/commit/eebf0957d07ac32aa9e7ee0691c6cc7dcc737944))

# [1.4.0](https://github.com/re1sub/opencadre/compare/v1.3.1...v1.4.0) (2026-10-02)


### Bug Fixes

* **kanban:** make board height header-aware and restore stable column scrollbars ([c030ce2](https://github.com/re1sub/opencadre/commit/c030ce26ebef8867926ec6b76ce3712013fe0997))
* **security:** unblock realtime and icons, harden CSP headers ([0a4d577](https://github.com/re1sub/opencadre/commit/0a4d577152e444b9588bd7e77a00d690abbeb407))


### Features

* **ui:** map vertical wheel to horizontal scroll on board, table and home grids ([003f5ab](https://github.com/re1sub/opencadre/commit/003f5abcab0bb64a2ab4c2b798d9c1b1c21950d7))
* **utils:** add useHorizontalWheelScroll hook for wheel-driven horizontal scrolling ([1b9f0cd](https://github.com/re1sub/opencadre/commit/1b9f0cd0cac0adf82ae9da0ce68daed289e6b994))

## [1.3.1](https://github.com/re1sub/opencadre/compare/v1.3.0...v1.3.1) (2026-09-25)


### Bug Fixes

* **scripts:** handle CRLF line endings in Cargo.lock version sync ([8a3da19](https://github.com/re1sub/opencadre/commit/8a3da19058e876e9b4b3a293852a66b81929c4a9))

# [1.3.0](https://github.com/re1sub/opencadre/compare/v1.2.0...v1.3.0) (2026-09-22)


### Bug Fixes

* deploy script ([46d52d0](https://github.com/re1sub/opencadre/commit/46d52d0a48a67529b9071d2a06fa30c7e64b2496))
* **release:** detect Cargo.lock already-synced per opencadre entry ([905544c](https://github.com/re1sub/opencadre/commit/905544cbf88f996fff7af2877980a4241c767b2c))


### Features

* **tauri:** add prevent-default plugin ([a8346e7](https://github.com/re1sub/opencadre/commit/a8346e73ad6692a926145b7cff00afb3985bb54e))
* **tauri:** add window-state plugin ([983e21c](https://github.com/re1sub/opencadre/commit/983e21ce464c62240dc4dc1397429ed5d7704621))

# [1.2.0](https://github.com/re1sub/opencadre/compare/v1.1.1...v1.2.0) (2026-09-20)


### Features

* add macos .dmg build matrix ([dbaf6a9](https://github.com/re1sub/opencadre/commit/dbaf6a9e04f98173600ef9b5f010af56e6c7f95f))

## [1.1.1](https://github.com/re1sub/opencadre/compare/v1.1.0...v1.1.1) (2026-09-20)


### Bug Fixes

* **security:** allow GitHub API connections in CSP ([5045b85](https://github.com/re1sub/opencadre/commit/5045b855dea5f49810677eed0bcde107c67f9570))

# [1.1.0](https://github.com/re1sub/opencadre/compare/v1.0.3...v1.1.0) (2026-09-20)


### Features

* **MobileApp:** fetch latest APK version and download link from GitHub ([24218cc](https://github.com/re1sub/opencadre/commit/24218ccc292edd024ee488cbe48c630dadee2e72))

## [1.0.3](https://github.com/re1sub/opencadre/compare/v1.0.2...v1.0.3) (2026-09-19)


### Bug Fixes

* provide supabase env to CI builds ([3b92aff](https://github.com/re1sub/opencadre/commit/3b92aff8c3b1e066f4e7ae15e67b095101ed3d01))

## [1.0.2](https://github.com/re1sub/opencadre/compare/v1.0.1...v1.0.2) (2026-09-19)


### Bug Fixes

* **android:** sign release APK/AAB via keystore.properties ([3b05845](https://github.com/re1sub/opencadre/commit/3b05845fb8444538dd5d5da7ec4f772bd88c8b75))

## [1.0.1](https://github.com/re1sub/opencadre/compare/v1.0.0...v1.0.1) (2026-09-19)


### Bug Fixes

* **android:** drop local org.gradle.java.home from gradle.properties ([d034aa4](https://github.com/re1sub/opencadre/commit/d034aa4acddf1ff1580e4fd8522691fb43b32fc1))

# 1.0.0 (2026-09-19)


### Bug Fixes

* **.env.example:** correct supabase env var name ([04940d4](https://github.com/re1sub/opencadre/commit/04940d4ddd4235d62e82b462981292263cb5b87a))
* **ai:** focus AI prompt textarea once popup is positioned ([1ee9967](https://github.com/re1sub/opencadre/commit/1ee996743a164fedb86225aec59d9cddc062e4bf))
* **ai:** focus prompt textarea and scope element ids in AiPopup ([0901add](https://github.com/re1sub/opencadre/commit/0901addd2ede1ea808e4276f148fb06b62a230a3))
* **auth:** adjust heading hierarchy and add visually hidden title ([03a57f5](https://github.com/re1sub/opencadre/commit/03a57f5832f9d9422f53529c205e6cf8fd24dfa7))
* **auth:** stop RequireAuth redirect flash while session loads ([5ae6188](https://github.com/re1sub/opencadre/commit/5ae6188e9b829baa4783f3787dbe24d63cf83eb4))
* biome scripts, use correct packages ([dff85fb](https://github.com/re1sub/opencadre/commit/dff85fbed63213cdfe4098801c2628b9bc3b55a1))
* **biome:** replace Grit `+` concat in wa-rule message ([12fb969](https://github.com/re1sub/opencadre/commit/12fb969d778bf0bedd30a981ab435dd0528eb3b2))
* bubble menu default placement ([d4e41e2](https://github.com/re1sub/opencadre/commit/d4e41e258521102a342e4ae810dd057384074197))
* **comments:** dedupe realtime echo races and selection comment marks ([68b71f5](https://github.com/re1sub/opencadre/commit/68b71f59e2a607383b2582fbf3195796638f360c))
* desktop kanban scrollSnap ([f266978](https://github.com/re1sub/opencadre/commit/f266978f2a9b32531ccaee76a6ed9fdaf6af1e26))
* features section animation triggering when not in view ([394b0a9](https://github.com/re1sub/opencadre/commit/394b0a949ba6c920ee7f824abf49f5e6233ffa8f))
* **features:** remove title block gap ([19a71b6](https://github.com/re1sub/opencadre/commit/19a71b6e4969dc97f7278a37fd9ffebbc6cac38c))
* flip, shift of bubble menu ([3aa4889](https://github.com/re1sub/opencadre/commit/3aa48894338278d6454a13d32ed2a7c36044f0e5))
* **homepage:** features section not appearing on mobile ([c4ddf90](https://github.com/re1sub/opencadre/commit/c4ddf90d940313805d2899e953c685d3ced16c80))
* **homepage:** footer links ([0e45fff](https://github.com/re1sub/opencadre/commit/0e45fffb4d335e6507dff5bf28e644f4ef618607))
* image import in MobileApp section ([b7291ed](https://github.com/re1sub/opencadre/commit/b7291edc17c148a4641fd96bd3c9c37113fa9d2f))
* **kanban,workspace:** normalize CardDialog and AddPageButton formatting ([62e414b](https://github.com/re1sub/opencadre/commit/62e414b272aa1cc1ab3f1f1d24c5a7f4434ce7ff))
* **kanban:** adjust min-height to ensure horizontal scrollbar is visible ([5124776](https://github.com/re1sub/opencadre/commit/5124776b6dcf1330b84c4faf85e6c394754589c7))
* main-header height var and resize handler height, zIndex, position ([488a51c](https://github.com/re1sub/opencadre/commit/488a51c2e5bcec524979bd948d386538dc15572b))
* make sidebar resize handler take full height ([6c7dce1](https://github.com/re1sub/opencadre/commit/6c7dce15d0f5f734dd97fde173a4036c4bce57c9))
* markdown blockquote font not rendering correctly ([8159e14](https://github.com/re1sub/opencadre/commit/8159e14380959cec67a9ab5fac70e006ad89a0f5))
* **markdown:** disable built-in undo/redo in editor ([d076a1d](https://github.com/re1sub/opencadre/commit/d076a1d3f7e5c95bd3bf59379acab17524184cc7))
* **markdown:** prevent spurious updates and handle comment mark clicks ([4d40da0](https://github.com/re1sub/opencadre/commit/4d40da0b7cdf5490b1ddf73eb49bf143571146f4))
* **markdown:** restore MarkdownField toolbar layout and tooltip fix ([3b32e1d](https://github.com/re1sub/opencadre/commit/3b32e1d458f964337dc1098b888ac6019667f5c4))
* **markdown:** use getAction for bubble menu action resolution ([2e43e8a](https://github.com/re1sub/opencadre/commit/2e43e8aeb2f252d2c56d973860c7b3708795746e))
* member can change and delete themselves ([00dbea5](https://github.com/re1sub/opencadre/commit/00dbea55883b7b50a2989ce5b65ce462277f9595))
* page titles not saving ([36ba0f1](https://github.com/re1sub/opencadre/commit/36ba0f1c761e8d33ad669fe2e79e06b34d38c031))
* **pnpm:** add root package definition to workspace config ([4350436](https://github.com/re1sub/opencadre/commit/43504364dea8ab4dca976218347df5a56baaead5))
* **popups:** hold anchor position during close to prevent top-left flash ([76ba7e1](https://github.com/re1sub/opencadre/commit/76ba7e1d693fc13f29ce2a764a23b9a096d68dfa))
* pre-push tsc bug ([a7821ca](https://github.com/re1sub/opencadre/commit/a7821ca98ac46461d919a0484aa58cf374610fd7))
* remove redundant warning remover ([182fbf0](https://github.com/re1sub/opencadre/commit/182fbf08beba06576b1b1523dead708a5e11a1eb))
* remove unused extension-document import ([62fe14c](https://github.com/re1sub/opencadre/commit/62fe14c67f2d51d31d2efba9178a820450d0d714))
* swipe sidebar flash ([ca292c1](https://github.com/re1sub/opencadre/commit/ca292c102d2c08572efafa1d3aaa1b8b19dc7e91))
* unable to scroll when touching cards or columns on mobile ([73b5cf3](https://github.com/re1sub/opencadre/commit/73b5cf349c009bed607dd23a97939717fea34108))
* **workspace:** debounce page title persistence to avoid lag when typing ([fd470c8](https://github.com/re1sub/opencadre/commit/fd470c8822d6c0a65ddc6379724c242367d5c47f))
* **workspace:** surface last-edited time from updated_at ([980fada](https://github.com/re1sub/opencadre/commit/980fada07a052437c9345ef7407178922105adb6))
* **zed:** correct biome configuration ([b6bc259](https://github.com/re1sub/opencadre/commit/b6bc2594cb3e0e99f7719fc62eb39d925dce372c))


### Features

* add auto theme detection ([8d3cf89](https://github.com/re1sub/opencadre/commit/8d3cf89d1dc9471924863f33faa06358dd05fb7c))
* add editable table page ([741f9af](https://github.com/re1sub/opencadre/commit/741f9af83dfdeb4769befd6167f27ea1324e0976))
* add email/password auth and dashboard ([ad9a08d](https://github.com/re1sub/opencadre/commit/ad9a08d7cc08b57da4e8aa13823d43527057acab))
* add logo and favicon ([17a9689](https://github.com/re1sub/opencadre/commit/17a9689933ede977a02a7911f7be6c252fbb9b95))
* add padding to settings body ([ec26634](https://github.com/re1sub/opencadre/commit/ec26634f396a5b7df299e9f2bc644707aa9fbb47))
* add vite qrcode plugin and share host ([f8a5e11](https://github.com/re1sub/opencadre/commit/f8a5e11ca883a55fa8f84c78e154b5a899e8c610))
* **ai:** add AI text generation assistant ([44a0475](https://github.com/re1sub/opencadre/commit/44a04753e3789f831b279a9812a440e4f2287040))
* **ai:** add OpenRouter edge function ([ade70cb](https://github.com/re1sub/opencadre/commit/ade70cb96737b9aa5c981f89f927a32576e32cb2))
* **ai:** interaction logging, system prompt, and popup reset ([6388937](https://github.com/re1sub/opencadre/commit/638893755e3f7a1495e8bd296845e9829c917534))
* **auth:** add atomic account deletion with client sign-out ([7ca5c6b](https://github.com/re1sub/opencadre/commit/7ca5c6be7a547e00c3e9edde96e25f7a35892e72))
* **auth:** add protected workspace routes and auth-aware navbar ([497fb02](https://github.com/re1sub/opencadre/commit/497fb0265de4b94578e907b09bcd657061ccfa58))
* **auth:** add sign in, sign up, and password reset views ([526a10a](https://github.com/re1sub/opencadre/commit/526a10a19508da234b915a0b2ebc09de8b9c7c51))
* **auth:** add Supabase auth context and provider ([5cb7b03](https://github.com/re1sub/opencadre/commit/5cb7b031212cc8e1eb55a623cf63c67c9d10ad67))
* **auth:** collect and persist display name at signup ([221933e](https://github.com/re1sub/opencadre/commit/221933e36ac4901ec291710385125d0d7cf12182))
* bump lucide icons version ([a9d6039](https://github.com/re1sub/opencadre/commit/a9d6039c56d4d8fbf82bac10afb8b6f7691afa94))
* card hover effect adjustment ([306a078](https://github.com/re1sub/opencadre/commit/306a078effe0781899ae3db0731357f1b9698215))
* change scrollbar dimensions ([5014a22](https://github.com/re1sub/opencadre/commit/5014a22e874cb92dae0691c3c87779ab757fee01))
* **collab:** add yjs and realtime infra (ydocs, registrar, reconcile) ([18ae683](https://github.com/re1sub/opencadre/commit/18ae68368e51f3ce6c08de8e5b226b4de5e1e616))
* **comments:** add @-mention picker and mention badge tooltips ([2facbd6](https://github.com/re1sub/opencadre/commit/2facbd6cb69d14afa4f04359a1f727a8ec7c18a2))
* **comments:** add emoji reactions to comment bubbles ([a044823](https://github.com/re1sub/opencadre/commit/a0448236d6181a007b0b9076e6bb477c27e44f1e))
* **comments:** add inline comment threads on markdown pages ([54ba0f9](https://github.com/re1sub/opencadre/commit/54ba0f962067e0339c8e4a1a4173f74eae715494))
* **comments:** author-aware delete and reaction tooltip ([8d61c5f](https://github.com/re1sub/opencadre/commit/8d61c5fd1d708f973757248659e74aef3387928c))
* **comments:** persist card and page comments with reactions and realtime sync ([90b0b69](https://github.com/re1sub/opencadre/commit/90b0b69f3687e526f92163ff32ede2fbe16c5fea))
* **context:** propagate entity context for logging ([12a54e9](https://github.com/re1sub/opencadre/commit/12a54e945f34da298809bb63b97444d5d3bd9300))
* duplicate pages and kanban columns with cloned content ([6c21524](https://github.com/re1sub/opencadre/commit/6c21524c17cd81f64b695ce503b5e5277eb134a1))
* dynamic page title in dev ([9821e31](https://github.com/re1sub/opencadre/commit/9821e31722da6ee8d2785fa02c37529dc6e69ad2))
* **EditableText:** accept "end" icon ([88e5309](https://github.com/re1sub/opencadre/commit/88e5309fbf65d393e9071e51bb3054b0e8c27343))
* **editor:** show title placeholder on empty documents ([717c0aa](https://github.com/re1sub/opencadre/commit/717c0aa2c4a71098bf1d84a38c6f8908993f57a1))
* establish basic supabase connection test ([8048886](https://github.com/re1sub/opencadre/commit/8048886742c4700c80af312c82c0d80c81173d57))
* format, use wa-avatar ([a9288a5](https://github.com/re1sub/opencadre/commit/a9288a51f03d7e02b82c7afe0d7bf0bf7505225e))
* global marginBlockEnd rule ([1f9b924](https://github.com/re1sub/opencadre/commit/1f9b92417f2afceefba9f2e16088fa202b703ddb))
* **home:** refresh landing page imagery and layout ([fe5b7d1](https://github.com/re1sub/opencadre/commit/fe5b7d1d20648794f15226fd741ea3eb27ade48a))
* improve homepage ([2500b49](https://github.com/re1sub/opencadre/commit/2500b49cff36716486e930725e722fe160972e8e))
* improve responsiveness ([e883465](https://github.com/re1sub/opencadre/commit/e88346557d829d4b2d00ae9d6acc1febafd98722))
* improve responsiveness ([63da580](https://github.com/re1sub/opencadre/commit/63da580e173691b3ae0ea5a99390c48aee627213))
* improve settings dialog layout ([52e0ad8](https://github.com/re1sub/opencadre/commit/52e0ad8e629499477615fc1de59d2ad8c5b1ddc6))
* improve sidebar footer with app management dialogs ([01fcb24](https://github.com/re1sub/opencadre/commit/01fcb24d80d83a8699af28a39f23ae7426821d5a))
* **kanban:** add assignee picker, member chips, and due date components ([85b7319](https://github.com/re1sub/opencadre/commit/85b7319a42e73e501c5291358c962dc64b02e118))
* **kanban:** add due date and assignee fields to cards ([a202ac5](https://github.com/re1sub/opencadre/commit/a202ac5d5db893c9742c5bf86f880437cbbea74d))
* **kanban:** comment counts on cards and wa-avatar assignees ([7e21554](https://github.com/re1sub/opencadre/commit/7e21554b4da09987b99642a543dfe27fd08dde32))
* **kanban:** hide column divider when empty ([e291516](https://github.com/re1sub/opencadre/commit/e291516e93646308e4b5aa8c679bbb00b9e4058c))
* **kanban:** migrate board to yjs and live-sync open card dialog ([69f7cc4](https://github.com/re1sub/opencadre/commit/69f7cc49cac5c7e34c04f08a9cc41cf6dd95071f))
* **kanban:** persist board content and open cards via ?c= deep links ([fe16c2f](https://github.com/re1sub/opencadre/commit/fe16c2f2da81039c526cab5972272b8a9d3c902d))
* **kanban:** polish column header and default column color ([5b3761a](https://github.com/re1sub/opencadre/commit/5b3761a4309652ac746ffdc9d58e73d98035005b))
* **kanban:** scroll snap on phones ([824d16b](https://github.com/re1sub/opencadre/commit/824d16bc2e4c9b4775f69b9a47d280dfb679b568))
* **kanban:** show tags and comments on cards, extract dialog logic ([d7856dd](https://github.com/re1sub/opencadre/commit/d7856dde9dd1d49635f93b661922e49c5eb17fe9))
* **kanban:** wire draft-mode card creation ([0838b20](https://github.com/re1sub/opencadre/commit/0838b204282abdfa7cae563c190a986335c11337))
* **legal:** add RGPD consent to signup flow ([3e4c43a](https://github.com/re1sub/opencadre/commit/3e4c43a7ed60c6705edac92fef4713cc6d0b2a25))
* **legal:** add RGPD-compliant terms & privacy pages ([85f671e](https://github.com/re1sub/opencadre/commit/85f671efd8816f60bdd6ea9674291391372375e8))
* **logging:** activity logging utility + adapter integrations + admin view ([3ffcf73](https://github.com/re1sub/opencadre/commit/3ffcf73599450fcf51a97a30e94740f2dc257280))
* **markdown:** add comment button group and getAction prop ([07cfcfd](https://github.com/re1sub/opencadre/commit/07cfcfd2d5fc0fa35e5af2c965e25be89feb97c2))
* **markdown:** add link toolbar action and StarterKit config tweaks ([d540446](https://github.com/re1sub/opencadre/commit/d540446d75d0cd5536961a73166ed0ca2c105332))
* **markdown:** add save/cancel footer and focus ring to MarkdownField ([316b16d](https://github.com/re1sub/opencadre/commit/316b16d7a97d3b8e2fd50f1dd28415d3d7e3869f))
* **markdown:** centralize default markdown content ([3e85cc8](https://github.com/re1sub/opencadre/commit/3e85cc85c03fef7b33646f2a06bfa388ad675f2c))
* **markdown:** harden HTML sanitization with DOMPurify ([808f3fc](https://github.com/re1sub/opencadre/commit/808f3fc88416fbd4c83920c55ed2446ad1de0580))
* **markdown:** integrate AI popup and slash command ([224bd18](https://github.com/re1sub/opencadre/commit/224bd18b39e7160c1501e74629b146bf9c62ce28))
* **markdown:** migrate editor to yjs ([ade60e3](https://github.com/re1sub/opencadre/commit/ade60e3b6055e383af55181dd4c223ce74d909ad))
* **markdown:** refactor editor modularity, slash commands, and bubble menu UI ([ac30630](https://github.com/re1sub/opencadre/commit/ac30630f3eb8cae42a27a7ce87a9fc6fa0493bf9))
* **markdown:** support commenting on word under cursor with empty selection ([2339c44](https://github.com/re1sub/opencadre/commit/2339c4494bd94265035a825523389bf0864fada3))
* menu button background on mobile ([476acb5](https://github.com/re1sub/opencadre/commit/476acb5db971cfedc73cf13d4fe803748cf26b4c))
* **notifications:** add in-app notification center with preferences and delete ([8d7ce06](https://github.com/re1sub/opencadre/commit/8d7ce06e5acc695f32b4fe3ad0a397e164f010df))
* **PageDetails:** make timeline scrollable ([f823cc9](https://github.com/re1sub/opencadre/commit/f823cc96f258080cf64f3c273934843157fedde6))
* persist page reordering ([0089b7a](https://github.com/re1sub/opencadre/commit/0089b7aceab4d11fecd25e5b7ea5da4af632b5fb))
* **rgpd:** add retention cleanup edge function ([270f52d](https://github.com/re1sub/opencadre/commit/270f52deb341a59065135503ee7182b8dcfb196f))
* setup biome for Zed Editor ([0826840](https://github.com/re1sub/opencadre/commit/0826840074f2e2cf116642efb62a61b02d611dcc))
* setup Geist and Vercetti fonts ([4b6d069](https://github.com/re1sub/opencadre/commit/4b6d06962d7056b37461955a90a8bff11dc12653))
* setup homepage from mockups ([2ca9890](https://github.com/re1sub/opencadre/commit/2ca989073ce8f546437a38a15b3e29bc3f5292d3))
* setup husky ([e72bf52](https://github.com/re1sub/opencadre/commit/e72bf52350df88fb079c96f40f14a33c8e05df2c))
* setup web-awesome and theming ([c4dc918](https://github.com/re1sub/opencadre/commit/c4dc918a4549c05c050f5335b3014543eb359479))
* show page title on navbar on mobile ([981d62d](https://github.com/re1sub/opencadre/commit/981d62deb9da24d4b06c52a7a26c63bf3d42e05c))
* swipe sidebar open threshold, page title change improvements, ([442ae22](https://github.com/re1sub/opencadre/commit/442ae222523ed204e6c55215e67a9492a3122062))
* swipe to open sidebar on mobile ([f43bb20](https://github.com/re1sub/opencadre/commit/f43bb20ac46ba4c4ee11b22564c62d074da4531e))
* **table:** add CSV import/export and row/column actions ([44255cd](https://github.com/re1sub/opencadre/commit/44255cd318f0604da7fe62b3fa60a8b3f1e114cf))
* **table:** migrate table to yjs and persist column resize to doc ([0298eb5](https://github.com/re1sub/opencadre/commit/0298eb52e2b07e3154c92c936d5304fdbded09e4))
* **TablePage:** add demo data ([615b316](https://github.com/re1sub/opencadre/commit/615b3167bcc5b281b0f771b462c9038f9be8248d))
* **TablePage:** sticky headings, improve styles ([093ebba](https://github.com/re1sub/opencadre/commit/093ebba9ea4af2c2e82df1d7b53d571cd72efa2a))
* **table:** persist table content and add hover row-insert buttons ([49fbb75](https://github.com/re1sub/opencadre/commit/49fbb752ec5ec42dfb529269235e07162ad2c3cf))
* **tags:** add workspace tags with picker and editor ([3a0b117](https://github.com/re1sub/opencadre/commit/3a0b117729fb4075527dc15b011728c092a685e5))
* **theme:** add useHotkey util and Ctrl+L theme toggle shortcut ([ebfd775](https://github.com/re1sub/opencadre/commit/ebfd77593b111b5c65ae569f4424b557143fb566))
* **ui:** add global error boundary ([6e70f76](https://github.com/re1sub/opencadre/commit/6e70f76495f07bf2c841e04eea0d4c6e90e0b85e))
* **ui:** add LoadingSpinner component ([647f5cc](https://github.com/re1sub/opencadre/commit/647f5cc6e5d0cd967ccbd3be32ce4752d1d8d49a))
* **ui:** add PopupMenu, context menus, and confirm-by-type delete ([f1c27ff](https://github.com/re1sub/opencadre/commit/f1c27fffdc1c930dcf696a0adc2b0eb0979c1ed5))
* update agent instructions - WA ([d0b391d](https://github.com/re1sub/opencadre/commit/d0b391dec74cf0f864149af16d0b38b9e97fdb47))
* update gitignore ([944f235](https://github.com/re1sub/opencadre/commit/944f235e8e8c7a5fb2c4633a14f86c3aade3b350))
* use oklch for webawesome overrides ([d010699](https://github.com/re1sub/opencadre/commit/d01069907e38ac50cbcd4b93d972458f4e6ca031))
* use skeleton instead of spinner ([35d7884](https://github.com/re1sub/opencadre/commit/35d7884648dfd4a1c0ff4132e1ab2aafa59f50f1))
* **utils:** add shared uid, dialog, drag-reorder, popup and color/date helpers ([4f602a7](https://github.com/re1sub/opencadre/commit/4f602a77aec2765469b846f05607b8682cfe6799))
* **webawesome:** register tag, popup and animation components ([0b563c5](https://github.com/re1sub/opencadre/commit/0b563c5defa4e5591f9eb15349ec69bde6fcc29e))
* **web:** enforce CSP headers and refresh favicon assets ([9a0087d](https://github.com/re1sub/opencadre/commit/9a0087dc0d4d52330412d77610bf58970ef9f993))
* **web:** hide landing page in Tauri and use safe-area viewport ([e836df6](https://github.com/re1sub/opencadre/commit/e836df69fbf64c1be914fe3accb3725dc2996317))
* **workspace:** add collapsible sidebar with pin toggle ([4bc6261](https://github.com/re1sub/opencadre/commit/4bc62614c7008d64e9f425f5a62d1142c06dd34f))
* **workspace:** add invite accept flow and edge function ([089a115](https://github.com/re1sub/opencadre/commit/089a115c3c68d2db4141d7e6158582d3dc4e87cd))
* **workspace:** add kanban board and multi-page sidebar ([bf28071](https://github.com/re1sub/opencadre/commit/bf28071f4087a6643242267fefccf913044df93f))
* **workspace:** add markdown editor and resizable sidebar ([a76a706](https://github.com/re1sub/opencadre/commit/a76a706fde832016786e7b1600f80e78313fc2ab))
* **workspace:** add multi-workspace model ([03a6ec6](https://github.com/re1sub/opencadre/commit/03a6ec6cfc88a1f82ffe6a3aad3f1f252d715cf5))
* **workspace:** add page details drawer with realtime activity feed ([8e40d13](https://github.com/re1sub/opencadre/commit/8e40d13029292f83f954d955c29cb416d38b6d0c))
* **workspace:** add persisted, configurable keyboard shortcut preferences ([746aef2](https://github.com/re1sub/opencadre/commit/746aef2cb44ebddc8058a76d7029bc752980439e))
* **workspace:** add sidebar home button, settings layout polish, notification affordances ([3f0afef](https://github.com/re1sub/opencadre/commit/3f0afef14a14afbcd7ba069324b6c850ed93cecf))
* **workspace:** add workspace members, roles, and profile hooks ([07a9518](https://github.com/re1sub/opencadre/commit/07a9518748bca774639dfc2c020ac81b6939c048))
* **workspace:** bind keyboard shortcuts to workspace actions ([efe6261](https://github.com/re1sub/opencadre/commit/efe626166aa695194b62c02bc616c3e38f392e78))
* **workspace:** drag and drop to reorder pages ([ac9e28c](https://github.com/re1sub/opencadre/commit/ac9e28cece07f7a0a84b794dd922ef79255167cf))
* **workspace:** export and import all pages as zipped archive ([93e8937](https://github.com/re1sub/opencadre/commit/93e8937b258477f5e317174c50c941d60e3dad5b))
* **workspace:** improve settings UX and addWorkspace idempotency ([ee72f48](https://github.com/re1sub/opencadre/commit/ee72f48045df9afd56f33dd5060f270bf05f4225))
* **workspace:** persist page content and fall back to a fresh empty page ([814f63a](https://github.com/re1sub/opencadre/commit/814f63a2de812d2154956958e82e1124f23f7874))
* **workspace:** rebuild workspace with adapter data layer, onboarding, home, and settings ([f7be006](https://github.com/re1sub/opencadre/commit/f7be006069c10181d64da066677ac43d81f71224))
* **workspace:** responsive main header with page details drawer and dynamic document titles ([423ffe9](https://github.com/re1sub/opencadre/commit/423ffe9b178ca638cfecc84b12a7d6c34d671d82))
* **workspace:** styling improvements ([5e44dc1](https://github.com/re1sub/opencadre/commit/5e44dc15866044cd6a4a09ebfd83fc2387b439d7))
* **workspace:** update settings dialog, footer, and members management ([6deeda9](https://github.com/re1sub/opencadre/commit/6deeda98f65df1580924514bfc320764c5d51f5f))
* **workspace:** wire realtime for pages, members and tags; fix flush and subscriptions ([0304636](https://github.com/re1sub/opencadre/commit/0304636072f83210aee36ff47755f3d3fc2dfe6e))


### Performance Improvements

* **build:** split editor-vendor into collab/prosemirror/tiptap/markdown ([b36971a](https://github.com/re1sub/opencadre/commit/b36971a2c141cdf81c0ea109e5e2e661381b99de))
* setup rollup / vite codeSplitting ([45d0b8a](https://github.com/re1sub/opencadre/commit/45d0b8a29352747532252d5a40f33aa84462e2c2))


### Reverts

* cloudflare test passed ([355f241](https://github.com/re1sub/opencadre/commit/355f2418f867fb4c4893cd2a9b659058e32b67ee))
* icons for editable titles ([e10fa53](https://github.com/re1sub/opencadre/commit/e10fa53ac27823f2cad11d6400191c90d8b57fe6))
