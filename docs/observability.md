# المراقبة والتشغيل (Observability)

## نقاط النهاية

| المسار | الغرض | المصادقة |
|---|---|---|
| `GET /api/health` | حياة العملية (liveness) | عامة |
| `GET /api/health/ready` | الجهوزية: اتصال قاعدة البيانات + تراكم صادر التسليم | عامة |
| `GET /api/metrics` | قياسات Prometheus بصيغة النص | عامة |

`/api/metrics` لا يعرض أي إعداد أو بيانات مستأجر أو إصدار — فقط قياسات عملية وتراكم.

## المقاييس المتاحة

```
cvem_up                                            1 = العملية تعمل
cvem_uptime_seconds                                مدة التشغيل بالثواني
cvem_db_up                                         1 = قاعدة التحكم تجيب استعلاماً بسيطاً
cvem_delivery_outbox_total{state="pending"}        صفوف outbox تنتظر الإرسال
cvem_delivery_outbox_total{state="dead"}           صفوف outbox استسلمت
```

> كتلة `cvem_delivery_outbox_total` تُحذف بالكامل إذا لم يوجد جدول outbox (قاعدة جديدة) — لا نختلق رقماً.

## إعداد Prometheus (scrape)

```yaml
scrape_configs:
  - job_name: cvem
    metrics_path: /api/metrics
    static_configs:
      - targets: ['127.0.0.1:3100']
```

## قواعد تنبيه (Alert rules)

```yaml
groups:
  - name: cvem
    rules:
      - alert: CvemDown
        expr: cvem_up == 0
        for: 2m
        labels: { severity: critical }

      - alert: CvemDatabaseDown
        expr: cvem_db_up == 0
        for: 2m
        labels: { severity: critical }

      - alert: CvemOutboxDead
        expr: cvem_delivery_outbox_total{state="dead"} > 0
        for: 15m
        labels: { severity: warning }

      - alert: CvemOutboxBacklog
        expr: cvem_delivery_outbox_total{state="pending"} > 500
        for: 30m
        labels: { severity: warning }
```

## فحص سريع (بدون Prometheus)

```bash
npm run healthcheck                                   # http://127.0.0.1:3100/api/health/ready
npm run healthcheck -- http://127.0.0.1:3100/api/health
CVEM_HEALTH_URL=https://cvem.example.com/api/health/ready npm run healthcheck
```

يعيد `0` عند النجاح و`1` عند الفشل — مناسب لـ cron أو CI أو مراقب خارجي (UptimeRobot / healthchecks.io).

## بديل خفيف بلا Prometheus

- جهّز cron كل دقيقة: `node scripts/healthcheck.mjs >> /var/log/cvem-health.log 2>&1 || <alert>`.
- أو اربط UptimeRobot بـ `GET /api/health/ready` واعتبر `503` فشلاً.

## Docker healthchecks

- `app`: `GET /api/health/ready` كل 30s (start_period 45s).
- `site`: `GET /` كل 30s.
- `db`: `pg_isready` كل 10s.

كلها مُعرّفة في `docker-compose.prod.yml` و`Dockerfile` و`site/Dockerfile`.
