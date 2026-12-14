# Original BBM 1.0.0.72 tab-bar assets

These files are copied byte-for-byte from the user's supplied BBM Android 2013 APK, under `res/drawable-xhdpi/`. No redraw, recolor, resize, or recompression was applied.

| File | Original APK source | SHA-256 |
|---|---|---|
| ic_tab_taboverflow.png | res/drawable-xhdpi/ic_tab_taboverflow.png | b63c64f6d73a167c50df4b64a632c7574b4e2c283cac13eca3825556050b2bb6 |
| ic_tab_taboverflow_dark.png | res/drawable-xhdpi/ic_tab_taboverflow_dark.png | ba76963d986d2216ade5a41141f2ec4931fb808bba26400c47c3dfa50b1c3d0c |
| ic_tab_actionoverflow.png | res/drawable-xhdpi/ic_tab_actionoverflow.png | e358425ca4f30468784d05805e4666a450c5ccfcc949ad32d5672610592d07c5 |
| ic_tab_actionoverflow_centered.png | res/drawable-xhdpi/ic_tab_actionoverflow_centered.png | f53609c86d01e371929d006bcc36727783d53f72b8128a418605a6f6e67208b6 |
| main_tab_bar_tab_base_line.9.png | res/drawable-xhdpi/main_tab_bar_tab_base_line.9.png | fd25a059c0e5391d8cd67f7677fca74bdc8c6fedef9b06f0185e072f7602e3d5 |
| main_tab_bar_tab_high_line.9.png | res/drawable-xhdpi/main_tab_bar_tab_high_line.9.png | 4730e6857f5c037f5e3dc9aa76c5bc25106455bce85282456e6bfe2b8c376cb6 |
| main_tab_bar_tab_overflow_shadow.png | res/drawable-xhdpi/main_tab_bar_tab_overflow_shadow.png | ff098343f9bbcb9d501255985030cb88ada55b0ba11f068c4361a380bd542489 |

The APK also contains the pressed-state nine-patch resources and binary XML selectors/layout. Those must be decoded and mapped before claiming the web tab-bar appearance is identical. These source assets are preserved here for that next implementation step.

Density: xhdpi. Keep the files unchanged as source assets; web sizing must be derived from the APK layout/dimensions, not inferred from the PNG pixel dimensions alone.
