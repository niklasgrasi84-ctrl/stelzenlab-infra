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
