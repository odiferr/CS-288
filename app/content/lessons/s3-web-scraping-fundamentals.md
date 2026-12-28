---
id: s3-web-scraping-fundamentals
title: Reading a web page as data
zone: s3
order: 8
week: 13
outcomes: 13
emoji: 🌐
minutes: 45
summary: Inspect mock responses, follow pagination and extract fields under explicit HTML assumptions.
challenge: short
challengeTitle: Response trace
challenge2: bash
challengeTitle2: Read a policy
challenge3: bash
challengeTitle3: Follow the next link
challenge4: bash
challengeTitle4: Count rising issues
---
@@ body
## Start with a single request

Open the explorer below and choose `/mock/news`. Before reading the links, find the status and the content type. A perfectly successful transfer might bring back a helpful error page instead of the table you expected. Treat receiving bytes, checking the response and understanding the document as three separate jobs.

~~~widget http-explorer
~~~

The explorer uses local snapshots and route metadata. Our fictional Cloudberry Exchange publishes four listings pages. Each contains thirty rows. The same files are available in the run boxes, so you can experiment without a public network or a live market. Think of the route as the public name and the file as a saved copy of the response body.

~~~text
GET /mock/stocks/1 HTTP/1.1
Host: mock.local
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html
ETag: "cb-1"

<!doctype html>
~~~

The first three lines illustrate a client request. GET asks for a representation of the resource. Host tells the server which site the client meant. Accept describes a preference. The response starts with a status line, followed by fields and a blank line before the body. Content-Type describes what arrived. An ETag identifies a version that you can use to ask whether your cached copy is still current.

| Path | Status | Next decision |
|---|---|---|
| `/mock/stocks/1` | 200 | Check the table schema |
| `/mock/old` | 301 | Inspect Location before following |
| `/mock/missing` | 404 | Report the missing page |
| `/mock/news` | 200 | Extract links from the article |

Inspect the redirect in the explorer. Its body contains an anchor, but the Location header is what directs an HTTP client. If you follow redirects automatically with `curl -L`, cap the number of hops and only follow destinations your task permits. A request can succeed at the transport layer and return a 404. With HTTP, `curl -f` makes common error responses fail the command. Check its exit status.

## Reproduce the body locally

Use `curl` with a file URL to read the saved response. The two slashes after the scheme plus the leading slash in the absolute directory form a local URL. The quotes keep the path together. Silent mode suppresses progress and `-S` restores error messages. This file transfer cannot tell you the HTTP status. For that part use the explorer.

~~~bash run fixture=s3-mock-site
curl -fsS "file://$PWD/news.html" > copy.html || exit 1
grep -oE 'href="[^"]+"' copy.html
~~~

You should see three attributes. The first contains `/mock/detail/X001`. The negated character class stops at the next quote. A greedy dot followed by a star could swallow several links on a single line. Try replacing the input filename with `messy.html`. The attribute itself still fits on one line even when the opening tag spans two.

## From markup to columns

HTML describes a tree. A table has a header group and body group here. A row contains cells. Header cells use th while ordinary data uses td. Inspect the first row as a tree before choosing a delimiter.

~~~text
table
  thead -> tr -> th Symbol, th Cap, th Change
  tbody -> tr -> td X001, td 137, td -4
~~~

The following extractor relies on an unusually convenient promise. Every data row occupies one line with exactly three plain cells in a known order. We select only those lines and turn each tag into a separator. Print field numbers alongside the first record to discover where the data lands.

~~~bash run fixture=s3-mock-site
awk -F'[<>]' '/^<tr><td>/ {
    for (i=1;i<=NF;i++) printf "%d [%s]\n", i, $i
    exit
}' stocks1.html
~~~

Fields five, nine and thirteen contain the symbol, capitalization in fictional credits and signed percentage change. Empty fields count too. If you strip every tag with `sed 's/<[^>]*>//g'`, neighbouring cells can run together. Replace cell boundaries with a delimiter before removing wrappers when you need separate values.

> [!mistake] A cell hiding in a script
> Run `grep -oE '<td>[^<]*</td>' messy.html`. The match containing 999 is part of a script string. It has no place in a table. A general scraper needs a real HTML parser that understands the tree.

The messy document also contains `&amp;` and nested emphasis. Browsers decode the entity into one ampersand and combine text descendants for display. Raw source contains more characters. UTF-8 uses multiple bytes for some characters, including the accented letter in Café. Counting bytes with `wc -c` can differ from counting characters in a UTF-8 locale with `wc -m`. Decode text using the correct encoding before normalizing names. Leave encoded delimiters alone until you know which document or URL component you are processing.

## Walk the pages politely

Look for the anchor with `rel="next"`. A path starting with a slash resolves from the same origin's root. A relative filename resolves against the current document location. Save a set of visited locations and stop on repeats, an absent next link or a page limit. Check that each page really has the expected columns before treating an absent link as successful completion.

Before collecting from a real service, check its terms, permission and robots instructions. The mock robots file illustrates a restricted private path. Real crawlers look for `/robots.txt` at the origin root. A permitted path still needs reasonable request spacing and respect for server limits. Cache unchanged pages and stop on repeated errors.

> [!check] Check yourself
> If the fourth page has no next link, how can you distinguish completion from a broken selector? Confirm its expected row count and inspect the final marker. Then compare the number of unique symbols with the total number of records. Pagination can overlap even when every request succeeds.

@@ quiz
? What does `curl -L` do for HTTP redirects?
- Counts links
- Lists local files
* Follows redirects
! Location supplies the next destination.

? What does `grep -o` print?
* Matching portions
- Only line numbers
- Nonmatching lines
! Each match is emitted separately.

? Which code marks the missing listing?
- 301
* 404
- 200
! This route represents an absent resource.

? Does a file URL validate HTTP status?
- Yes
- Only with -f
* No
! There is no HTTP response on this transfer.

? What does the browser display for `&amp;` in text?
* One ampersand
- Five ampersands
- An empty string
! The entity represents one character.

? What prevents a next link cycle?
- Always retry forever
* Remember visited locations
- Discard status codes
! A repeated location signals a loop.

@@ task
Exam practice. Inspect /mock/old in the explorer or routes.json. Enter the numeric status before following the redirect.

@@ hints
- Find the status on the old route.

@@ answer
= exact: 301

@@ solution
301

@@ task2
Read robots.txt. Print the path on the Disallow line alone.

@@ hints2
- Match the first field exactly.

@@ spec2
fixture: s3-mock-site

@@ cases2
name: Sample 1
--- stdout
/mock/private/

@@ starter2
#!/bin/bash
# TODO
:

@@ solution2
#!/bin/bash
awk '$1=="Disallow:" {print $2}' robots.txt

@@ task3
Given a listings filename as $1, print the next path alone or END when no next link exists. Assume the exact anchor layout in the fixture.

@@ hints3
- Use sed with a capture group.
- Check for an empty extraction.

@@ spec3
fixture: s3-mock-site

@@ cases3
name: Sample 1
args: stocks1.html
--- stdout
/mock/stocks/2
====
name: Sample 2
args: stocks3.html
--- stdout
/mock/stocks/4
====
name: Sample 3
args: stocks4.html
--- stdout
END

@@ starter3
#!/bin/bash
# TODO
:

@@ solution3
#!/bin/bash
next=$(sed -n 's/^<a rel="next" href="\([^"]*\)">.*$/\1/p' "$1")
echo "${next:-END}"

@@ task4
Given a listings filename as $1, print the count of rows whose change is strictly positive. Ignore zero and the header.

@@ hints4
- Split on angle brackets.
- Convert the signed change to a number.

@@ spec4
fixture: s3-mock-site

@@ cases4
name: Sample 1
args: stocks1.html
--- stdout
13
====
name: Sample 2
args: stocks2.html
--- stdout
12
====
name: Sample 3
args: stocks4.html
--- stdout
15

@@ starter4
#!/bin/bash
# TODO
:

@@ solution4
#!/bin/bash
awk -F'[<>]' '/^<tr><td>/ && $13+0>0 {n++} END {print n+0}' "$1"

