---
layout: app
title: Tags
description: "SEORY0's writings by topic."
permalink: /tags/
nav: writings
bar: filter
hint: Search tags and writings
---
{%- comment -%} Every tag with its posts; the chips jump to a tag. {%- endcomment -%}
{%- assign tags = site.tags | sort -%}
<h1 class="large">Tags</h1>
<p class="sub" id="list-sub" data-all="{{ tags.size }} topics across {{ site.posts.size }} writings.">{{ tags.size }} topics across {{ site.posts.size }} writings.</p>
<nav class="chips" aria-label="Tags">
  {%- for tag in tags %}
  <a href="#{{ tag[0] | slugify }}">{{ tag[0] }}<small>{{ tag[1].size }}</small></a>
  {%- endfor %}
</nav>
{%- for tag in tags %}
<section data-grp aria-labelledby="{{ tag[0] | slugify }}">
  <h2 class="yr" id="{{ tag[0] | slugify }}">{{ tag[0] }}</h2>
  <ul class="rows posts">
    {%- for post in tag[1] %}
    {%- capture hay %}{{ tag[0] }} {{ post.title }} {{ post.summary | default: post.description }} {{ post.date | date: '%Y-%m-%d' }}{% endcapture %}
    <li data-f="{{ hay | downcase | escape }}"><a href="{{ post.url | relative_url }}"><span class="t">{{ post.title }}</span><span class="s"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%Y-%m-%d" }}</time></span></a></li>
    {%- endfor %}
  </ul>
</section>
{%- endfor %}
<div id="list-none" hidden></div>
