# /// script
# requires-python = ">=3.12"
# dependencies = ["dmgbuild"]
# ///
"""Packs build/Moppling.app into a DMG. Run through dmg.sh. Usage: dmg.py OUT.dmg"""
import sys

import dmgbuild

dmgbuild.build_dmg(
    sys.argv[1],
    "Moppling",
    settings={
        "files": ["build/Moppling.app"],
        "symlinks": {"Applications": "/Applications"},
        "icon": "build/Moppling.app/Contents/Resources/Moppling.icns",
        "background": "apps/mac/bundle/dmg.tiff",
        "format": "UDZO",
        "window_rect": ((300, 300), (660, 468)),
        "icon_size": 112,
        "text_size": 13,
        "icon_locations": {"Moppling.app": (165, 200), "Applications": (495, 200)},
        "show_toolbar": False,
        "show_status_bar": False,
        "show_pathbar": False,
        "show_sidebar": False,
        "show_tab_view": False,
    },
)
