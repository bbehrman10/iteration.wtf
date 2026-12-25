# Iteration

The Iteration homepage and listening room. The ten Mac plug-ins, build instructions and individual manuals are in [Iteration Audio](https://github.com/bbehrman10/Iteration-Audio).

## Preview locally

Run `python3 -m http.server 8080 --bind 127.0.0.1` in this directory, then open [the homepage](http://127.0.0.1:8080/) or [the collection](http://127.0.0.1:8080/audio/). No build step or package install is needed.

## Adding an example

Add an editor image in `assets/editors/` and the two listening examples in `assets/sound/`. Add the plug-in ID, caption, sound names and tempo to `tracks` in `assets/sounds.js`. For each recording, include its filename, duration in seconds and 120 waveform peak levels from 0 to 99 in `sounds`. The ID also identifies the guide under `Plugins/` and the URL fragment, for example `/audio/#ReverseLift`.

Match the start time of each pair so that switching between versions preserves the listener’s position. Check both versions, the editor and its guide on desktop and mobile. Update the counts in the two HTML files when the collection grows.
