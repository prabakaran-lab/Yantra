# Blog home: "Solutions by team" and "Solutions by industry", shown as two calm sections above the guide library.
# No buttons inside the cards: the whole card is the link; one quiet text link per section. Styles: public/blogsol.css
from ind_content import IND, ICONS
from blog_industries import URL as IND_URL
from blog_teams import URL as TEAM_URL, ROLES

CHEV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'
AR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
def svg(d, s=22): return f'<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'

ROLE_IC = {
  'operator': '<path d="M4 18h16M6 18v-2a6 6 0 0 1 12 0v2M10 10V7a2 2 0 0 1 4 0v3"/>',
  'maintenance': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
  'supervisor': '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  'production-manager': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  'quality-engineer': '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  'plant-head': '<path d="M3 21V9l6 4V9l6 4V5h4v16H3Z"/>',
  'management': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
}

def section(arts):
    by = {a['slug']: a for a in arts}
    # ---------- teams: intro left, role list right
    rows = ''
    for key, name, line in ROLES:
        a = by[TEAM_URL[key].split('/')[-1]]
        rows += (f'<li><a href="{TEAM_URL[key]}"><span class="st-ic">{svg(ROLE_IC[key], 22)}</span>'
                 f'<span class="st-t"><b>{name}</b><small>{a["h1a"]}</small></span><i class="st-go">{CHEV}</i></a></li>')
    teams = (f'<section class="sol-sec sol-team" id="teams" aria-labelledby="sol-team-t" data-scope><div class="wrap sol-split">'
             f'<div class="sol-intro" data-reveal><span class="sol-eye">Solutions by team</span>'
             f'<h2 id="sol-team-t">One system. Every person on the floor.</h2>'
             f'<p>Pick your role. Each guide shows what you see on Yantra24x7, how a shift looks with it, and what changes.</p>'
             f'<a class="sol-link" href="{TEAM_URL["hub"]}">Read the overview {AR}</a></div>'
             f'<ul class="st-list" data-reveal style="--rd:.08s">{rows}</ul></div></section>')
    # ---------- industries: heading row, then a 3 x 3 photo grid
    cards = ''.join(
        f'<li><a href="{IND_URL[d["slug"]]}"><span class="si-img"><img src="/img/industries/{d["slug"]}-sm.webp?v=1" alt="" width="500" height="400" loading="lazy"></span>'
        f'<span class="si-b"><span class="si-ic">{svg(ICONS[d["slug"]], 18)}</span><span class="si-t"><b>{d["name"]}</b><small>{d["line"]}</small></span></span></a></li>'
        for d in IND)
    inds = (f'<section class="sol-sec sol-ind" id="industries" aria-labelledby="sol-ind-t" data-scope><div class="wrap">'
            f'<div class="sol-row" data-reveal><div><span class="sol-eye">Solutions by industry</span><h2 id="sol-ind-t">Built for how your industry makes parts.</h2></div>'
            f'<a class="sol-link" href="{IND_URL["hub"]}">Read the overview {AR}</a></div>'
            f'<ul class="si-grid" data-reveal style="--rd:.08s">{cards}</ul></div></section>')
    return teams + inds
