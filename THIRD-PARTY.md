# Other people's work

Goosedeck’s own code is under the AGPL-3.0 (see LICENSE). The pieces below belong to others and keep their own licences.

Included in the package: Claude’s official library (@anthropic-ai/sdk), @opentelemetry/api, node-ical and temporal-spec (Apache-2.0); rrule-temporal, temporal-polyfill, temporal-utils, standardwebhooks, @stablelib/base64 and qrcode-generator (MIT); fast-sha256 (Unlicense); and libheif-js 1.23.7 (LGPL-3.0), which turns HEIC pictures into JPG and is kept unchanged as its own file. Its source is github.com/catdad-experiments/libheif-js and github.com/strukturag/libheif. Each keeps its licence in `node_modules`, except qrcode-generator, whose package leaves it out. It's below.

Downloaded by the installer from their makers, not included: Webview Kiosk (AGPL-3.0), Termux and Termux:Boot (GPL-3.0), Rethink DNS + Firewall (Apache-2.0), Vosk and its small US English model (Apache-2.0), RHVoice’s English language and its Slt voice (made from CMU recordings, under the CMU licence), LineageOS 18.1 for crown (unofficial build by R0rt1z2), and Android platform-tools (Google's terms).

Amazon, Echo, Spotify, TiviMate, M3UAndroid, Claude, LineageOS and the teams and leagues named here belong to their owners, who have no part in this project.

The French, Spanish and Polish lesson recordings (`screens/public/say-*.mp3`) were made with Piper (github.com/OHF-Voice/piper1-gpl) from three of its voices: French "siwis", trained on the SIWIS French Speech Synthesis Database by the University of Edinburgh and partners (CC BY 4.0, datashare.is.ed.ac.uk/handle/10283/2353), and Spanish "davefx" and Polish "darkman" (CC0). The French recordings are shared under CC BY 4.0 too. `tools/record-words.py` makes them again.

`echo/say` is built from RHVoice 1.18.5 (GPL-3.0) and is under the same licence. Its source is github.com/RHVoice/RHVoice, `echo/say.cpp` and `tools/build-say.sh`.

The website includes the Roboto typeface, © The Roboto Project Authors, under the SIL Open Font License 1.1: openfontlicense.org.

## qrcode-generator licence (MIT)

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
