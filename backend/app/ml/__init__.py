"""Trained C-MAPSS model serving (Phase 3).

features.py in this package is a verbatim copy of ml/features.py (the
offline Phase 2 pipeline). The backend Docker image only contains
backend/, so the module is duplicated for deployment; a backend test
asserts the two copies stay identical when both are present in the repo.
"""
