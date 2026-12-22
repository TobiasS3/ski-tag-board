# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Das dreiköpfige Ski-Tag-Team (Tobias Strobl – Wirtschaft, Lukas Eder – Netzwerk, Maximilian Joszt – Hardware). Sie nutzen das Board gleichermaßen am Laptop (planen, Kosten eintragen) und am Handy als Home-Bildschirm-App (kurz nachschauen, abhaken, chatten).

## Product Purpose
Internes Team-Board für das Projekt Ski Tag (Chip für Skifahrer mit LoRa-Netz und SOS): wer macht was bis wann. Ziel ist die Präsentation bei KitzSki im Februar 2027.

## Operating Context
Mehrmals täglich kurz öffnen: Seite „Neu“ zeigt, was die anderen geschrieben haben; Aufgaben abhaken; Tagebuch-Eintrag; Fragen beantworten; Chat; Kosten und Einnahmen im Businessplan pflegen. Tägliche Push-Erinnerung um 17 Uhr.

## Capabilities and Constraints
- Statische Seite (GitHub Pages), Vanilla HTML/CSS/JS, kein Build-Schritt. `bump.py` vor jedem Hochladen.
- Alle Daten liegen im privaten Repo `TobiasS3/ski-tag-plan` (Issues, Kommentare, Discussions, Dateien) und werden mit dem GitHub-Token des Nutzers gelesen/geschrieben. Datenformate (Kommentar-Syntax für Anhänge, Links, Tagebuch-Bereiche, `daten/kosten.json`) dürfen sich nicht inkompatibel ändern.
- Seiten: Neu, Chat (mit Unterlagen: Links und Dateien), Meine Aufgaben, Tagebuch, Zeitplan (Gantt), Fragen, Businessplan.
- Alles auf Deutsch (österreichisch, de-AT).

## Brand Commitments
Name „Ski Tag Board“. Pistenfarben (blau, rot, schwarz, gelb) markieren Bereiche. Sachliche, direkte Sprache.

## Product Principles
- Auf einen Blick sehen, was neu ist und was zu tun ist.
- Nichts geht verloren: jede Aktion hat Rückfrage oder „Rückgängig“.
- Am Handy genauso gut wie am Laptop.

## Accessibility & Inclusion
Hell- und Dunkelmodus (umschaltbar), reduzierte Bewegung respektieren.
