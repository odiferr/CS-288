---
title: Parsing a harbor guide
---

~ outcome=13 week=14 type=trace difficulty=1 time=75
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
urljoin(base,'../ice')
~~~
= exact: https://dock.test/ice
! A parent step discards the current directory after removing the page filename.

~ outcome=13 week=13 type=trace difficulty=1 time=75
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('#bay')['data-n']
~~~
= exact: 007
! Attribute access preserves leading zeros as text.

~ outcome=13 week=13 type=short difficulty=1 time=65
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('li > a'))
~~~
= exact: 1
! Only direct children qualify. A nested span interrupts the relationship.

~ outcome=13 week=14 type=short difficulty=1 time=65
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(urlsplit(base).path)
~~~
= exact: 9
! The path excludes scheme, host and query but includes the leading slash.

~ outcome=13 week=13 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('li + li')['class'][0]
~~~
- `wide`
- `hot`
* `cold`
! The adjacent sibling of the first item is the second. Read its first class token.

~ outcome=13 week=13 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('[href^="/"]'))
~~~
* `1`
- `0`
- `2`
! A starts-with test admits root-relative paths only here.

~ outcome=13 week=14 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
urljoin(base,'?p=8')
~~~
- `https://dock.test/maps/?p=8`
* `https://dock.test/maps/day?p=8`
- `https://dock.test/?p=8`
! A query-only reference preserves the path and replaces the query.

~ outcome=13 week=14 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
unescape('A&amp;B')
~~~
* `A&B`
- `AB`
- `A&amp;B`
! One decoding step restores the literal ampersand between the letters.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('a').get_text(strip=True)
~~~
= exact: Pier
! The first matching anchor supplies text. Strip trims outer whitespace.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('li.hot'))
~~~
= exact: 2
! A class selector matches a token even when another class is present.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select('a')[1]['href']
~~~
= exact: ice
! Index one selects the second link. Attribute lookup leaves it relative.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('b').get_text()
~~~
= exact: A&B
! The parser decodes the ampersand entity before returning text.

~ outcome=13 week=13 type=short difficulty=2 time=80
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('li a'))
~~~
= exact: 2
! The descendant combinator allows intermediate elements.

~ outcome=13 week=13 type=short difficulty=2 time=80
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len('café'.encode())
~~~
= exact: 5
! The accented letter occupies two UTF-8 bytes.

~ outcome=13 week=13 type=oneliner difficulty=2 time=115
? Count list items with Python len around s.select using a single-quoted tag. Omit optional spaces.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
~~~
= regex: ^len\(s\.select\('li'\)\)$
@@ solution len(s.select('li'))
! Count matching nodes before extracting text to include blank rows.

~ outcome=13 week=13 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('li:last-child').get_text(strip=True)
~~~
* `Fog`
- `Pier`
- `Ice`
! The last sibling contains a plain label without an anchor.

~ outcome=13 week=14 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
parse_qs('k=red&k=blue')['k'][-1]
~~~
* `blue`
- `red`
- `k`
! Repeated query fields produce a list in arrival order.

~ outcome=13 week=14 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(set(['dock','Dock','dock']))
~~~
- `3`
- `1`
* `2`
! Exact string equality distinguishes case. Only identical labels merge.

~ outcome=13 week=13 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('li').get('title','none')
~~~
* `none`
- `Pier`
- `hot`
! The fallback applies when the attribute is absent even on a matched node.

~ outcome=13 week=13 type=bug difficulty=3 time=120
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. Why does this miss the highlighted list items?
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select('li hot')
~~~
- Whitespace requests a sibling
* The selector searches for a tag
- The parser drops classes
! Whitespace requests a descendant tag named hot. Use a dot for a class token.

~ outcome=13 week=13 type=bug difficulty=3 time=120
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. Why is the target missing?
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('a').get('src')
~~~
* The wrong attribute is requested
- The link must be absolute
- Get removes the link
! An anchor stores its destination in href. Missing attributes default to None here.

~ outcome=13 week=14 type=bug difficulty=3 time=120
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. Why does this fail to navigate up a directory?
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
base+'../port'
~~~
- Parent references require HTTPS
- The host lacks a slash
* The suffix becomes query data
! String concatenation leaves the query attached. Resolve references with URL rules.

~ outcome=13 week=14 type=bug difficulty=3 time=120
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. Why is the smallest measurement missed?
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
sorted(['9','104','22'])[0]
~~~
- Sort is descending
- Brackets select the last item
* Values are still strings
! Strings compare their first characters before numeric magnitude. Convert before ranking.

~ outcome=13 week=13 type=oneliner difficulty=3 time=130
? Use s.select with single-quoted CSS a[href], index zero, then single-quoted href lookup to read the first target. Omit optional spaces.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
~~~
= regex: ^s\.select\('a\[href\]'\)\[0\]\['href'\]$
@@ solution s.select('a[href]')[0]['href']
! Restrict to anchors carrying the attribute before indexing.

~ outcome=13 week=13 type=oneliner difficulty=3 time=130
? Use Python urlsplit on base then its hostname property to get only the host. Omit optional spaces.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
~~~
= regex: ^urlsplit\(base\)\.hostname$
@@ solution urlsplit(base).hostname
! Hostname isolates the host from the path and scheme.
