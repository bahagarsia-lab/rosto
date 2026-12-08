РОСТОК: как запустить (бесплатно, ~10 минут)

1. Зайди на console.firebase.google.com, нажми «Создать проект», любое имя.
2. Слева: Build → Authentication → «Начать» → включи «Электронная почта/пароль».
3. Слева: Build → Firestore Database → «Создать базу» → режим production → Rules (Правила) → вставь всё из файла firestore.rules → «Опубликовать».
4. Значок шестерёнки → Project settings → внизу «Your apps» → значок </> (Web) → зарегистрируй → скопируй данные firebaseConfig в файл firebase-config.js (замени PASTE_HERE).
5. Размести папку в интернете по HTTPS. Проще всего: зайди на app.netlify.com/drop и перетащи туда ВСЮ папку. Получишь ссылку вида https://что-то.netlify.app
6. Вернись в Firebase: Authentication → Settings → Authorized domains → Add domain → вставь адрес из шага 5 (без https://).
7. Открой ссылку в Chrome на телефоне: меню (три точки) → «Установить приложение». Появится иконка Росток. Друзьям скинь эту же ссылку, пусть зарегистрируются.

Настоящий APK: зайди на pwabuilder.com, вставь свою ссылку, нажми Package for Android.
