# Daymark

[Open Daymark](https://ayush-raj-1.github.io/daymark/)

Plan your week, run a countdown beside each task and restore earlier versions from your activity history.

![Daymark demo showing how to add a task, start a timer, mark the task complete and review its history](./daymark-demo.gif)

*Demo with sample tasks. The countdown is sped up.*

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000). No packages or build step are required. Use HTTPS when hosting online.

## Timers and history

- Select **Timer** beside an active task. Choose a preset or enter 1–1440 minutes.
- Reopen the countdown to pause, resume, reset or remove it. Completing a task pauses its timer.
- **History** records changes and lets you restore a previous task version. **Trash** keeps deleted tasks available for recovery.

## Personalize your planner

- **Appearance** lets you pair six themes with thirteen illustrated wallpapers and turn the daily quote on or off.
- **Music → Add music** opens a local file picker. Select one or more audio tracks, then use the player to skip, seek, repeat or change volume. You can close the player and pause or resume from the header.
- The playlist stays in this browser when storage is available. Music files stay on your device and are separate from JSON task backups.

## Moving your data

Tasks, timers and history use local storage in the current browser profile and site origin. A different URL or browser starts with an empty planner. To move your history, open **Backups → Export JSON** on the original site, then select **Backups → Import backup** at the new address. Back up before clearing browser data.

Keep exported JSON private. This repository contains only the app source and documentation.
