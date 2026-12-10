# Release version anchor for ThermalAccountant.
#
# This is the single source of truth the GitLab pipeline reads:
# .gitlab-ci.yml (mirror-to-github) refuses to publish a vX.Y.Z tag unless it
# equals the value below (scripts/ci_release_guard.sh).
#
# Named __version__.py rather than __init__.py on purpose - a root
# __init__.py turns the repo into a package for pytest and breaks test
# collection (tests import `custom_components.*` relative to the repo root).
#
# Bump procedure for a release:
#   1. edit __version__ here
#   2. mirror it into custom_components/thermalaccountant/manifest.json
#      (what HACS/Home Assistant read) and const.py VERSION (runtime)
#   3. commit, then tag that commit vX.Y.Z and push origin
# The guard rejects drift between these three files.
__version__ = "4.0.1"
