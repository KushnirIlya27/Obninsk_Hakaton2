def level_progress(confirmed_hours):
    """One confirmed hour grants ten XP, in whole points."""
    xp = int(confirmed_hours * 10)
    level = 1
    progress = xp
    required = 20
    while progress >= required:
        progress -= required
        level += 1
        required += 10
    return {"level": level, "xp": xp, "progress": progress, "required": required}
