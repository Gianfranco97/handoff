"""Initial workspace configuration. Never include customer data in the image."""
import json
import os
import re

DEFAULT = '["Demo","demo",[["Website","Home",["Layout","Copy","Navigation"]]]]'

def initial():
    name, username, groups = json.loads(os.environ.get("HANDOFF_SEED", DEFAULT))
    if not isinstance(name,str) or not 1 <= len(name.strip()) <= 60:
        raise ValueError("Invalid client name")
    if not re.fullmatch(r'[a-z0-9_-]{1,60}',username) or username == 'admin':
        raise ValueError("Invalid client username")
    if not isinstance(groups,list):
        raise ValueError("Expected a list of groups")
    for area, section, titles in groups:
        if not isinstance(area,str) or not area.strip() or not isinstance(section,str):
            raise ValueError("Invalid group")
        if not isinstance(titles,list) or not all(isinstance(t,str) and t.strip() for t in titles):
            raise ValueError("Invalid tasks")
    return name, username, groups
