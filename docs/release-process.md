# عملية الإصدار والتصدير (Release & Export)

هذا هو runbook لإصدار نسخ من CVEM وتصدير حزمة قابلة للنشر.

## 1. قبل الإصدار

1. تأكد أن الفرع نظيف والمستودع على `main`.
2. تأكد أن `CHANGELOG.md` حُدّث تحت `[Unreleased]` بكل التغييرات الجديدة (Added / Changed / Fixed / Security).

## 2. الإصدار

```bash
node scripts/release.mjs <patch|minor|major|X.Y.Z> [flags]
```

| العلم | الغرض |
|---|---|
| `--dry-run` | معاينة فقط، لا يغيّر شيئاً |
| `--skip-tests` | تخطّي `npm test` (البطء أو قيود sandbox) |
| `--skip-build` | تخطّي typecheck+test+build (يبقى Docker) |
| `--no-docker` | تخطّي بناء/وسم/حفظ الصور |
| `--no-bundle` | تخطّي كتابة `releases/<v>/` |
| `--commit` | ينفّذ `git commit` + `git tag v<v>` |

**مثال كامل:**

```bash
node scripts/release.mjs patch --commit
```

ما يحدث تلقائياً (بدون أعلام التخطي):
1. رفع الإصدار في `package.json` و`package-lock.json`.
2. `npm run typecheck` → `npm test` → `npm run build`.
3. `docker compose build app site` ثم وسم `cvem-app:<v>` و`cvem-site:<v>`.
4. تصدير حزمة إلى `releases/cvem-<v>/`.

بدون `--commit`، يطبع السكربت أوامر Git المقترحة (لا ينفّذها).

> ملاحظة بيئة DSH: `npm test` قد يفشل بـ `spawn EPERM` داخل الصندوق الرملي (منع الأنابيب). في بيئة عادية/CI يعمل. عند الحاجة استخدم `--skip-tests` أو شغّل كل ملف `*.spec.ts` مباشرة.

## 3. محتويات الحزمة `releases/cvem-<v>/`

```
cvem-<v>/
├── cvem-app.tar            # صورة التطبيق (docker save)
├── cvem-site.tar           # صورة الكونسول (docker save)
├── docker-compose.release.yml  # مثبّت على الصور، بلا build
├── .env.example            # قالب البيئة (بلا أسرار)
├── CHANGELOG.md
├── manifest.json           # الإصدار + sha256 + أحجام القطع
└── README-deploy.md        # خطوات التشغيل والاستعادة
```

## 4. النشر من الحزمة (على جهاز الهدف)

```bash
docker load -i cvem-app.tar
docker load -i cvem-site.tar
cp .env.example .env        # املأ كل الأسرار
docker compose -f docker-compose.release.yml up -d
curl -fsS http://127.0.0.1:${APP_PORT:-3100}/api/health
```

## 5. نسخة عميل / on-prem (علامة بيضاء) — مخطط

1. نسخة معزولة لقاعدة المستأجر: `npm run backup` (أو dump مخصص).
2. حزمة العلامة البيضاء: نفس الحزمة + `brand.json` (اسم/شعار/ألوان).
3. الاستعادة: استيراد الـ dump إلى قاعدة جديدة ثم `docker compose up -d`.

> التنفيذ الفعلي للعلامة البيضاء (`scripts/brand.mjs`) مجدول في P3 من `docs/saas-plan.md`.

## 6. الوسوم والتسمية

- الوسوم: `vMAJOR.MINOR.PATCH` (مثل `v0.2.0`).
- الرسائل: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
