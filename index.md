---
layout: home
title: Ali Arastehfard
description: Ph.D. candidate at UConn researching secure and privacy-preserving computing and trustworthy AI.
---

## About me

Hi! I'm Ali Arastehfard, a Ph.D. candidate at the University of Connecticut. My research focuses on secure and privacy-preserving computing, particularly secure knowledge retrieval and trustworthy AI.

Outside of research, I enjoy playing tennis, hiking new trails, and reading books—especially on social and behavioral psychology.

## Updates

{% assign recent_updates = site.data.updates | slice: 0, 8 %}
<ul class="updates-list">
{% for update in recent_updates %}
  <li><strong>{{ update.date }}:</strong> {{ update.description | markdownify | remove: '<p>' | remove: '</p>' | strip }}</li>
{% endfor %}
</ul>

<p class="updates-more"><a href="{{ '/updates/' | relative_url }}">See all updates →</a></p>

## Professional Service

- **ACM Conference on Computer and Communications Security (CCS 2026)** — Artifact Evaluation Program Committee Member / Reviewer
- **NDSS, ACM CCS, USENIX Security, and IEEE Symposium on Security and Privacy (S&P)** — External Reviewer / Subreviewer, 2022–2026
- **IEEE Transactions on Dependable and Secure Computing (TDSC)** — Reviewer, 2024–2026
- **IEEE International Conference on Trust, Privacy and Security in Intelligent Systems, and Applications (IEEE TPS)** — External Reviewer / Subreviewer, 2022–2024
- **ACM International Conference on Autonomous Agents and Multiagent Systems (AAMAS)** — External Reviewer / Subreviewer, 2023
