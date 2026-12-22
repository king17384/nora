# Nora

Nora ist eine KI als Webseite: chatten, sprechen, programmieren, Bilder und Videos erstellen.

## Modelle

| Name | Läuft mit |
| --- | --- |
| Funke 1.1 | Gemma 4 |
| Komet 1.1 | DeepSeek 4.1 |
| Stern 1.1 | Qwen 3.8 |
| Sonne 1.1 | DeepSeek 4 Pro |
| Supernova 1.1 | Qwen 3.8 (2,4 T) |

Es sind offene Modelle anderer Hersteller. Nora ruft sie über [Puter.js](https://docs.puter.com/) auf. Modelle und Stimmen lassen sich ganz oben in `app.js` ändern.

## Konto und Kosten

Jede Person meldet sich mit einem eigenen Puter-Konto an, auch mit Google. Puter gibt jedem Konto jeden Monat ein kostenloses Guthaben. Ist es verbraucht, bietet Puter ein Bezahl-Abo an. In dieser Webseite steckt kein geheimer Schlüssel.

## Auf GitHub veröffentlichen

Mit einem kostenlosen GitHub-Konto geht eine Webseite (GitHub Pages) nur, wenn das Repository öffentlich ist. In einem privaten Repository ist der Code nur gespeichert, einen Link zum Benutzen gibt es dann nicht.

1. Alle Dateien aus diesem Ordner in ein Repository legen.
2. Nur wenn Nora online gehen soll: das Repository öffentlich machen.
3. Dort **Settings**, dann **Pages** öffnen.
4. Bei **Branch** `main` und `/ (root)` wählen und speichern.

## Auf dem eigenen PC ansehen

Über einen kleinen Webserver öffnen, nicht per Doppelklick, sonst klappt die Anmeldung nicht:

```
python -m http.server 5196
```

Danach `http://localhost:5196` im Browser öffnen.
