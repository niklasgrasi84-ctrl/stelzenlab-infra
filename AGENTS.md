# Stelzenlab Projekt - OpenHands Agent Memory

## ⚠️ WICHTIG - ZUERST LESEN!
Bevor du irgendetwas tust, lies IMMER zuerst die Notion Agent Memory Seite:
- Page ID: `3b436159-1fb1-816d-815b-cb6fb61c8c53`
- URL: https://notion.so/3b4361591fb1816d815bcb6fb61c8c53

## Credentials
- Server: 187.127.85.5 | Root: Ulfsfliesen007?
- Notion Token: (stored in OpenHands secrets - see Notion page for full token)
- Supabase: stelzenlabai@gmail.com

## Infrastruktur
- Ollama (11434): qwen2.5-coder:7b, llama3.1:8b, nomic-embed-text
- n8n (5678), langfuse (3001), hermes (9119), LiveKit

## Ollama Embeddings Endpoint
- URL: https://ltd-income-horizon-sciences.trycloudflare.com/api/embeddings
- Header: x-embed-secret: s4PITijN0yfVz6oQ2vF7kkz8BTxLdaL-5mc3nmUs42g

## Offene Tasks
1. Website-Kontaktformular mit Supabase verbinden
2. LiveKit mit Telefonnummer für Testanruf
3. Hermes Telegram Bot testen

## Workflow
1. Session Start → Notion Agent Memory lesen
2. Arbeiten
3. Session Ende → Notion Agent Memory aktualisieren

---

## 🧹 Server Cleanup (07.08.2026)

### Entfernt:
- Langfuse + Postgres
- OpenManus (4 Container)
- Voice AI Server + TTS
- Prometheus + Grafana
- OpenHands (läuft in Cloud)

### Ergebnis:
- **Vorher:** 78% (149GB/193GB)
- **Nachher:** 63% (121GB/193GB)
- **Freigegeben:** 26GB

### Auto-Restart aktiviert für:
- stelzenlab-website, contact-backend, n8n-setup-npm-1
- n8n-setup-n8n-1, n8n-setup-ollama-1
- voice-stack-livekit, hermes + alle Dependencies

---

## 🤖 Hermes Supervisor System (07.08.2026)

### Hermes Konfiguration:
- **LLM:** Ollama (llama3.1:8b) statt Groq Cloud
- **Postgres:** hermes-postgres
- **Redis:** hermes-redis
- **Ollama:** hermes-ollama (Port 11434)

### Scripts:
- `/root/hermes_intelligent_supervisor.sh` - **Intelligenter Supervisor** (PRIMARY)
- `/root/backup.sh` - Tägliches Backup
- `/root/docker-cleanup.sh` - Wöchentliches Cleanup

### Cronjobs:
| Task | Wann | Script |
|------|------|--------|
| **Hermes Intelli-Supervisor** | Alle 10 Min | `/root/hermes_intelligent_supervisor.sh` |
| Backup | Täglich 3:00 | `/root/backup.sh` |
| Docker Cleanup | So 4:00 | `/root/docker-cleanup.sh` |

### Telegram Alerts:
- Bot: @StelzenlabAlert_bot
- Token: `7722529922:AAHR46PjZnA8hTvYe4Pjz-5UTHlSwTh4sC0`
- Chat ID: `5404909619`

### Überwachte Container:
- stelzenlab-website, contact-backend
- n8n-setup-npm-1, n8n-setup-n8n-1
- n8n-setup-ollama-1
- voice-stack-livekit
- hermes

### Intelli-Supervisor Features:
- ✅ Container Auto-Recovery
- ✅ Disk Space Monitoring (>85% Alert)
- ✅ RAM Monitoring (<500MB Alert)
- ✅ Logs sammeln bei Fehlern
- ✅ Tägliche System-Stats

---

## 🧠 Hermes Memory System (mit Supabase)

### Architektur:
```
Hermes AI → Memory API (8091) → PostgreSQL + pgvector (5437)
                                    ↓
                              Ollama Embeddings (11434)
```

### Komponenten:
| Service | Port | Container | Beschreibung |
|---------|------|----------|--------------|
| Memory API | 8091 | hermes-memory-api | FastAPI Server |
| PostgreSQL + pgvector | 5437 | hermes-db | Datenbank mit Vector Support |
| Ollama | 11434 | hermes-ollama | Lokale Embeddings |

### Datenbank Schema:
- `tenants` - Unternehmen/Kunden
- `company_memory` - Unternehmenswissen mit Vector Embeddings
- `customer_memory` - Kundenwissen
- `conversation_memory` - Gesprächssummaries
- `feedback_memory` - Feedback und Learnings
- `agent_rules` - Individuelle Regeln pro Tenant

### API Endpoints:
```
POST /tenant/create          → Tenant erstellen
GET  /tenant/{id}/context    → Kontext laden
POST /memory/store           → Memory speichern
POST /memory/search          → Vector Search
POST /customer/memory/store   → Kunden-Memory
POST /conversation/analyze     → Gespräch analysieren
POST /feedback/create         → Feedback speichern
GET  /feedback/{tid}/insights → Insights
POST /rules/add              → Regel hinzufügen
GET  /rules/{tid}            → Regeln abrufen
```

### Connection String:
```
postgresql://postgres:supabase_secure_2024_postgres@hermes-db:5432/postgres
```
