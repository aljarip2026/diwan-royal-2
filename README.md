👑 الديوان الملكي - v2 مطور
بنية المشروع - انسخها بنفس المسارات في GitHub
diwan-royal/
├── index.html
├── manifest.json
├── package.json
├── capacitor.config.ts
├── README.md
├── css/
│   └── style.css
└── js/
    ├── app.js
    └── lock.js
طريقة البناء في GitHub
أنشئ مستودع جديد diwan-royal
اضغط Add file > Create new file واكتب المسار كاملا مثلا css/style.css ثم الصق محتوى الملف
كرر لكل ملف بنفس المسار بالضبط
فعّل GitHub Pages من Settings > Pages > Branch: main / root
التحويل إلى APK
npm install
npx cap add android
npx cap sync
npx cap open android
ثم من Android Studio: Build > Build APK(s)

