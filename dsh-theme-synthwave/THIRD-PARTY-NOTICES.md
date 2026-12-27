# Third-party notices

This plugin derives DeepSeek Harness color tokens from four community VS Code themes installed under `~/.vscode/extensions/`. Only palette values (colors / tokenColors foregrounds) were used; no extension code, animations or custom CSS were copied. `themes.source.json` is the extracted source record.

## 1. SynthWave '84

- Extension: `robbowen.synthwave-vscode@0.1.20` (`themes/synthwave-color-theme.json`)
- Author: Robb Owen
- Repository: https://github.com/robb0wen/synthwave-vscode
- License: MIT — Copyright (c) 2019 Robb Owen

```
MIT License

Copyright (c) 2019 Robb Owen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The original "Neon Dreams" glow is a custom CSS injection shipped by the extension; this plugin's `SynthWave '84 · Neon Dreams` variant is an original DSH-only interpretation built from theme tokens and neon elevation shadows.

## 2. SynthWave '84 Blues

- Extension: `sabrsorensen.synthwave-blues@0.1.21` (`themes/synthwave-color-theme.json`)
- Author: Sam Sorensen
- Repository: https://github.com/sabrsorensen/synthwave-blues-vscode-theme
- License: MIT (the extension's `LICENSE.txt` carries `Copyright (c) 2019 Robb Owen`, as it is derived from SynthWave '84)

## 3. Synthwave x Fluoromachine

- Extension: `webrender.synthwave-x-fluoromachine@0.0.15` (`themes/synthwave-x-fluoromachine.json`)
- Author: Jeremy Laskar (webrender)
- Repository: https://github.com/webrender/synthwave-vscode-x-fluoromachine
- The extension's readme describes it as a fork of Robb Owen's SynthWave '84 merged with fullerenedream's Fluoromachine. The installed package ships no separate LICENSE file and its `package.json` declares no license field; attribution is given here to its author and upstream projects. Only palette colors were extracted for this personal theme port.

The `Synthwave x Fluoromachine · Neon Glow` variant is an original DSH-only interpretation built from theme tokens and neon elevation shadows.

## 4. Synthwave x Fluoromachine & epic animations

- Extension: `thecodemonkey.synthwave-x-fluoromachine-epic-animations@1.4.13` (`themes/synthwave-x-fluoromachine.json`)
- Author: Ilja Leyberman (TheCodemonkey)
- Repository: https://github.com/thecodemonkey/synthwave-x-fluoromachine-epic-animations
- License: MIT — Copyright (c) 2021 TheCodemonkey

```
MIT License

Copyright (c) 2021 TheCodemonkey

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The "epic animations" CSS transitions of this extension are not ported; only its palette is used.

## Notes

- The plugin itself is an independent implementation for DeepSeek Harness, not affiliated with or endorsed by any of the authors above.
- A few source colors were brightened for legibility on their own dark backgrounds (for example Fluoromachine's `#8a2dc0` strings become `#b57bff`, numbers/constants become `#c084fc`, comments become `#7c86d6`). These are intentional deviations documented in `README.md`.
