"""Release version anchor for ThermalAccountant.

Importing this module yields the version Home Assistant reads from
custom_components/thermalaccountant/manifest.json. There is no second literal
to bump: edit manifest.json, commit, then tag that commit vX.Y.Z and push.

Named __version__.py rather than __init__.py on purpose - a root
__init__.py turns the repo into a package for pytest and breaks test
collection (tests import `custom_components.*` relative to the repo root).
"""

import json
from pathlib import Path

__version__ = json.loads(
    (Path(__file__).parent / "custom_components" / "thermalaccountant" / "manifest.json").read_text(encoding="utf-8")
)["version"]
