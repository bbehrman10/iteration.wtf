# Iteration

The Iteration homepage, listening room and Mac installation guide. The Mac plug-ins, build instructions and individual manuals are in [Iteration Audio](https://github.com/bbehrman10/Iteration-Audio).

## Preview locally

After cloning this project, open `index.html` in your browser. The player, links and installation guide work directly from disk. No development server, build step or package install is required.

## Adding an example

Add an editor image in `assets/editors/` and the two listening examples in `assets/sound/`. Add the plug-in ID, caption, sound names and tempo to `tracks` in `assets/sounds.js`. For each recording, include its filename, duration in seconds and 120 waveform peak levels from 0 to 99 in `sounds`. The ID also identifies the guide under `Plugins/` and the URL fragment, for example `/audio/#ReverseLift`.

Match the start time of each pair so that switching between versions preserves the listener’s position. Check both versions, the editor and its guide on desktop and mobile.
