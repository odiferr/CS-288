Q: What does a successful HTTP 200 response establish?
A: The request succeeded. The body still needs validation.

Q: What does a 204 response lack?
A: A response body.

Q: What does a 301 indicate?
A: A permanent redirect.

Q: Which header normally supplies a redirect destination?
A: Location.

Q: What does a 304 mean after a conditional GET?
A: Reuse the cached representation.

Q: What does a 404 indicate for the requested resource?
A: The server did not find it or declines to disclose it.

Q: How should a scraper handle a 429?
A: Pause requests and respect any Retry-After guidance.

Q: Which server response suggests temporary unavailability?
A: 503.

Q: Which header describes the representation's media type?
A: Content-Type.

Q: What can a declared charset help decode?
A: Response bytes into text.

Q: What is the purpose of an ETag?
A: A validator for a particular representation.

Q: Which header submits a cached entity tag for conditional retrieval?
A: If-None-Match.

Q: Which part of a URL stays client-side during ordinary retrieval?
A: The fragment.

Q: What does the DOM represent?
A: The parsed document tree.

Q: Why might a browser table be absent from fetched HTML?
A: Client-side JavaScript may build it after loading.

Q: Why select rows before extracting individual fields?
A: Missing cells otherwise shift unrelated records together.

Q: Why keep a visited-page set during pagination?
A: Repeated next links can form loops.

Q: How should an absent measurement differ from zero?
A: Represent it explicitly as missing until validated.

Q: Why cap retries?
A: A persistent failure would otherwise consume requests indefinitely.

Q: What makes a local HTML fixture useful for tests?
A: It freezes the input and permits deliberate edge cases without live requests.

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urlsplit(u).scheme`
A: https

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urlsplit(u).path`
A: /a/b

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urlsplit(u).query`
A: t=7

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urlsplit(u).fragment`
A: old

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urljoin(u,'/sky')`
A: https://bay.test/sky

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urljoin(u,'#x')`
A: https://bay.test/a/b?t=7#x

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urljoin(u,'?z')`
A: https://bay.test/a/b?z

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') urljoin(u,'./fog')`
A: https://bay.test/a/fog

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') parse_qs('x=&x=9')['x'][0]`
A: 9

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') unescape('a&lt;b')`
A: a<b

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') len(s.select('p'))`
A: 1

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') s.select_one('p').name`
A: p

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') s.select_one('p')['id']`
A: red

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') s.select_one('p').get_text(strip=True)`
A: HiSky

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') len(s.select('p b'))`
A: 1

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') len(s.select('p > i'))`
A: 0

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') s.select_one('b').parent.name`
A: p

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') s.select_one('#red').get('href','?')`
A: ?

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') s.select_one('i').string`
A: Fog

Q: Python with BeautifulSoup, urllib.parse and html.unescape. Give the result. `u='https://bay.test/a/b?t=7#old'; s=BeautifulSoup('<p id="red"> Hi <b>Sky</b></p><i>Fog</i>', 'html.parser') len(s.select('[id]'))`
A: 1
