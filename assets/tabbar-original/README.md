# Original BBM 1.0.0.72 tab-bar assets

Files in this directory were extracted from the supplied original APK, from `res/drawable-xhdpi/`, without recompression or editing.

| Asset | APK SHA-256 | Git blob SHA-1 |
|---|---|---|
| `ic_tab_actionoverflow_centered.png` | `f53609c86d01e371929d006bcc36727783d53f72b8128a418605a6f6e67208b6` | `f57af81a1247c6020404a67493bcf5127de226de` |
| `ic_tab_taboverflow_dark.png` | `ba76963d986d2216ade5a41141f2ec4931fb808bba26400c47c3dfa50b1c3d0c` | `cdde2d57e9e3b55b814eda5bc2cb559d5378bda2` |
| `main_tab_bar_tab_base_line.9.png` | `fd25a059c0e5391d8cd67f7677fca74bdc8c6fedef9b06f0185e072f7602e3d5` | `c5cbc4d4094fb574d21f231d624d5cf34d06cce9` |
| `main_tab_bar_tab_high_line.9.png` | `4730e6857f5c037f5e3dc9aa76c5bc25106455bce85282456e6bfe2b8c376cb6` | `489ae588c6c0d4e84776c9853890ed006c6e39cc` |
| `main_tab_bar_tab_overflow_shadow.png` | `ff098343f9bbcb9d501255985030cb88ada55b0ba11f068c4361a380bd542489` | `dc7f2fa59fefde4682b1589e83b5e04006b5b0e5` |
| `main_tab_bar_tab_pressed.png` | `a853bf5388ae3d41db22ead7bed807d58c54e847dbab6abe46762eeeff4119b9` | `f820bafd1f0921272b5bb41adfa2dfd3db0d6db2` |

The left overflow icon is reused from `assets/tabicons/ic_tab_taboverflow.png`; its Git blob SHA matches the APK source exactly. The centered right overflow icon is stored in this directory.

The original APK assets listed above have been checked against their Git blob hashes. Two attempted uploads were excluded because their uploaded bytes did not pass the hash check. The web adaptation is not yet certified pixel-identical. The original Android nine-patch stretch rules, drawable selectors, pressed states and runtime screenshot comparison still require implementation/verification.
