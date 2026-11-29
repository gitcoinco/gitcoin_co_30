---
id: '9999999999'
slug: xss-probe-test
name: "XSS Body Probe"
shortDescription: "testing markdown rendering"
tags:
  - test
lastUpdated: '2026-11-29'
relatedMechanisms: []
relatedApps: []
relatedCaseStudies: []
relatedResearch: []
relatedCampaigns: []
---

# Body probe

<img src=x onerror="window.__BODYXSS__='PWNED'">

<script>window.__BODYXSS2__='PWNED2'</script>

[click](javascript:window.__BODYXSS3__='PWNED3')

<div id="bodyxss">RAWHTML</div>
