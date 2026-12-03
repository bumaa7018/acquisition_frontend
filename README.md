# acquisition_frontend

## Суулгах (хоосон серверээс эхлэн)

Бүрэн заавар: **[INSTALLATION.md](INSTALLATION.md)** (Word хувилбар: `INSTALLATION.docx`, `government-frontend` репо-д).
**Нэг командаар** (бүх системийг зөв дарааллаар суулгаж асаана; `government` репод):

```bash
cd government && ./scripts/install-all.sh      # эсвэл: make install-all
```

Систем 4 репо + MinIO-оос бүрдэх ба **асаах дараалал чухал**:

| № | Алхам | Репо / хавтас | Команд |
|:-:|---|---|---|
| 0 | Шаардлага: Docker 24+, Compose v2, git, make, curl | — | `docker compose version` |
| 1 | Репо 4-ийг нэг эцэг хавтсанд, заасан нэрээр татах | — | `INSTALLATION.md` §4 |
| 2 | Docker сүлжээ | — | `docker network create gov_network` |
| 3 | **Backend + PostgreSQL + MinIO** (migration, seed автоматаар) | `government` | `cp .env.example .env && make up` |
| 4 | **MinIO** ажиллаж буйг шалгах | `government` | `INSTALLATION.md` §7 |
| 5 | Дундын сервис (middleware) | `goverment-middleware` | `cp .env.example .env && make docker-up` |
| 6 | GeoServer | `government-geoserver` | `cp .env.example .env && make up` |
| 7 | Frontend | `government-frontend` | `cp .env.example .env && make up` |

> Backend заавал **эхэлж** асна: бусад нь түүний PostgreSQL (`authdb`, `appdb`) болон
> migration-аас хамаарна. Frontend хамгийн **сүүлд** асна.

