---
layout: app
title: Search
description: "Search the full text of every writing on seory0.github.io."
permalink: /search/
nav: more
bar: site
hint: Search all writings
---
{%- comment -%}
  The bar searches the full text of every post (search.json) and the
  achievements; assets/js/app.js lists the matches here. /search/?q=...
  searches on load.
{%- endcomment -%}
<h1 class="large">Search</h1>
<p class="sub" id="list-sub">Type in the bar below. It searches the full text of every writing, and the achievements.</p>
<div id="results" aria-live="polite"></div>
