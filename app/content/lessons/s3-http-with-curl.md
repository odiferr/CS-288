---
id: s3-http-with-curl
title: Talking HTTP with curl
zone: s3
order: 8.5
week: 13
outcomes: 13, 2
emoji: 📡
minutes: 40
summary: Send real requests to a practice website, read status codes and headers, follow redirects safely and refresh a cache politely.
challenge: trace
challengeTitle: Predict the exchange
challenge2: shell
challengeTitle2: Status code only
challenge3: bash
challengeTitle3: Status and size
challenge4: bash
challengeTitle4: The conditional refresh
challenge5: bash
challengeTitle5: Ask robots.txt first
---
@@ body
## From saved files to a live conversation

The earlier scraping lessons read pages that were already sitting in a folder. A real scraper has to ask a server for them, and the server answers with more than the page: a status code, a set of headers and then the body. Programs that ignore the first two parts are the ones that quietly store an error page as if it were data.

This lesson gives you a small practice website. It is not the internet. It runs inside the same locked-down sandbox as your code, at `http://mock.local:8080`, and it answers with the same bytes every time. Nothing outside the sandbox can be reached, which is why the blocks below are marked with a 🌐. Start with the simplest possible request:

~~~shell run net=mock fixture=s3-http-lab
curl -s http://mock.local:8080/mock/news
~~~

The `-s` flag keeps curl's progress meter out of your output. You get the page and nothing else, which is exactly what you want when the output feeds another command.

## Read the status line and the headers first

Add `-i` and curl prints the response headers before the body. Pipe through `head` so you see only the interesting top part:

~~~shell run net=mock fixture=s3-http-lab
curl -si http://mock.local:8080/mock/stocks/1 | head -8
~~~

The first line is the **status line**: the protocol version, a three digit code and a reason phrase. Codes starting with 2 mean success, 3 mean "look somewhere else", 4 mean the request was wrong or the page is gone, and 5 mean the server failed. Below it come headers, one `Name: value` per line. `Content-Type` says how to interpret the body, `Content-Length` says how many bytes follow, and `ETag` is a version label we will use later.

Every header line ends with a carriage return as well as a newline. Terminals hide the extra character, but your scripts will not, so pipe headers through `tr -d '\r'` before comparing them or `awk` will see `200\r` and nothing will match.

`curl -I` is a different request: it sends `HEAD`, which asks for the headers only. That is a cheap way to check a page without downloading it.

## Ask for exactly the fact you need

You rarely want the whole response in a script. The `-o` flag chooses where the body goes, and `-w` prints a message after the transfer using variables curl fills in. Together they turn curl into a probe:

~~~shell run net=mock fixture=s3-http-lab
curl -s -o /dev/null -w '%{http_code} %{content_type} %{size_download}\n' http://mock.local:8080/mock/news
~~~

The body is discarded to `/dev/null`, and the write-out string reports the status code, the media type and how many bytes were downloaded. Other variables worth knowing are `%{redirect_url}` and `%{num_redirects}`.

## Redirects and failures are normal

Publishers move pages. A 301 or 302 response carries a `Location` header, and the body is just a courtesy note. By default curl does not follow it. Compare the three routes below:

~~~shell run net=mock fixture=s3-http-lab
for p in news old missing; do
  printf '%-8s' "$p"
  curl -s -o /dev/null -w '%{http_code}\n' "http://mock.local:8080/mock/$p"
done
~~~

Two flags change that behaviour. `-L` follows redirects, and you should always pair it with `--max-redirs 5` or similar, because a misconfigured server can send you in a circle. `-f` (fail) makes curl exit with status 22 when the server answers 400 or above, instead of happily printing the error page. A script that checks `$?` after a `-f` request can stop at the first failure.

> [!mistake] Treating any answer as data
> Without `-f`, curl exits with status 0 for a 404 because the transfer itself worked. If you redirect that output into your results file, an error page becomes your data. Check the status, or use `-f` and check the exit code.

## Do not download what you already have

A well behaved client remembers the version label of what it fetched. On the next visit it sends that label back in an `If-None-Match` header. If nothing changed, the server replies **304 Not Modified** with no body at all, and the client keeps its cached copy.

~~~shell run net=mock fixture=s3-http-lab
url=http://mock.local:8080/mock/stocks/3
tag=$(curl -sI "$url" | tr -d '\r' | awk -F': ' 'tolower($1)=="etag" {print $2}')
echo "tag=$tag"
curl -s -o /dev/null -w '%{http_code}\n' -H "If-None-Match: $tag" "$url"
~~~

The `awk` field separator is a colon followed by a space, so everything after the header name lands in `$2`. Header names are case-insensitive, which is why the comparison lowercases the first field.

## Be a polite visitor

Sites publish a `robots.txt` file at the root of the host. It lists path prefixes that automated clients are asked to avoid. Reading it takes one request:

~~~shell run net=mock fixture=s3-http-lab
curl -s http://mock.local:8080/robots.txt
~~~

Honouring it is part of the job, along with a few other habits: identify your client with `-A`, pause between requests with `sleep`, cap retries and stop when the server keeps failing. A fast loop that hammers a server is indistinguishable from an attack, and real servers respond by blocking you.

> [!tip] Quote every URL
> A `&` in a URL ends the command and starts a background job unless the URL is in quotes. Put `"$url"` in double quotes every time, even when the address looks harmless today.

## Where the explorer fits

The widget below simulates exchanges from route data so you can see the pieces side by side. It is a model, not a network: use it to build intuition, then confirm each idea with a real `curl` in the blocks above.

~~~widget http-explorer
~~~

@@ quiz
? What does `curl -I` send?
- A POST with an empty body
* A HEAD request, which asks for headers only
- A GET that saves the body to a file
! Headers without a body are enough to check status or size cheaply.

? Which flag makes curl exit with status 22 when the server answers 404?
- `-s`
- `-L`
* `-f`
! Without it the exit status is 0 because the transfer itself succeeded.

? What exit status does `curl -f` return for an HTTP 404?
= number: 22
! Status 22 is curl's HTTP error code for responses of 400 and above.

? What does a 304 response tell the client?
- The page moved permanently
* Your cached copy is still current, so no body is sent
- The server refused the request
! The client keeps using the version it already has.

? Why do scripts that parse headers often start with `tr -d '\r'`?
- To lowercase the names
* Header lines end with a carriage return that otherwise sticks to the last field
- To remove blank lines from the body
! Compare `200\r` with `200` and the match silently fails.

? Where do crawlers look for a site's robots rules?
* At `/robots.txt` on the host root
- In the page's first HTML comment
- In the `Server` response header
! One predictable location lets every client find the rules.

? What can go wrong with `-L` and no `--max-redirs`?
- Nothing, curl already stops at one hop
* A redirect loop can keep the client busy for a very long time
- The body is always empty
! Always bound the number of hops you are willing to follow.

@@ task
Read this command carefully and write what it prints. The practice site has a page that moved. Give the status code, one space, then the full address the server points to.

@@ code
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://mock.local:8080/mock/old

@@ expected
301 http://mock.local:8080/mock/stocks/1

@@ spec
lang: shell
net: mock
fixture: s3-http-lab

@@ hints
- The first variable is the numeric status of this very response, not the final page.
- curl does not follow the redirect here, so it reports where the server pointed.

@@ solution
301 http://mock.local:8080/mock/stocks/1

@@ task2
Print the numeric HTTP status of `http://mock.local:8080/mock/missing` and nothing else. One command line, using curl.

@@ hints2
- Throw the body away with `-o /dev/null`.
- `-w '%{http_code}'` prints the status after the transfer.

@@ spec2
fixture: s3-http-lab
net: mock
single-line: true
allow: curl cut tr head awk grep

@@ expected2
404

@@ starter2
:

@@ solution2
curl -s -o /dev/null -w '%{http_code}' http://mock.local:8080/mock/missing

@@ task3
Write a script. Argument one is a path on the practice site such as `/mock/news`. Print the HTTP status, one space, and the number of body bytes the server sent. Do not follow redirects.

@@ hints3
- The host is `http://mock.local:8080`, followed by the path in `$1`.
- `%{http_code}` and `%{size_download}` are both write-out variables.

@@ spec3
fixture: s3-http-lab
net: mock
allow: curl cut tr head awk grep

@@ cases3
name: A normal page
args: /mock/news
--- stdout
200 268
====
name: A moved page
args: /mock/old
--- stdout
301 169
====
name: A missing page
args: /mock/missing
--- stdout
404 155
====
name: A larger page
args: /mock/stocks/4
--- stdout
200 1751

@@ starter3
#!/bin/bash
# $1 is a path such as /mock/news
:

@@ solution3
#!/bin/bash
curl -s -o /dev/null -w '%{http_code} %{size_download}\n' "http://mock.local:8080$1"

@@ task4
Argument one is a path. Fetch it, remember its `ETag` header (if there is one), then fetch it again asking the server only for a change. Print the two status codes separated by a space. If the page has no ETag, simply fetch the second time without any condition.

@@ hints4
- `-D headers.txt` saves the response headers to a file while `-o /dev/null` drops the body.
- Remove the carriage returns before extracting the value.
- A matching `If-None-Match` earns a 304.

@@ spec4
fixture: s3-http-lab
net: mock
allow: curl cut tr head awk grep sed

@@ cases4
name: Page with a version label
args: /mock/stocks/2
--- stdout
200 304
====
name: Another labelled page
args: /mock/stocks/4
--- stdout
200 304
====
name: Page without a label
args: /mock/news
--- stdout
200 200

@@ starter4
#!/bin/bash
url="http://mock.local:8080$1"
# first request, then the conditional one
:

@@ solution4
#!/bin/bash
url="http://mock.local:8080$1"
first=$(curl -s -o /dev/null -D headers.txt -w '%{http_code}' "$url")
tag=$(tr -d '\r' < headers.txt | awk -F': ' 'tolower($1)=="etag" {print $2}')
if [[ -n $tag ]]; then
  second=$(curl -s -o /dev/null -w '%{http_code}' -H "If-None-Match: $tag" "$url")
else
  second=$(curl -s -o /dev/null -w '%{http_code}' "$url")
fi
echo "$first $second"

@@ task5
Argument one is a path. Fetch `http://mock.local:8080/robots.txt` and print `blocked` if the path starts with any prefix listed on a `Disallow:` line, otherwise print `allowed`. Ignore `Allow:` lines for this exercise.

@@ hints5
- `read -r field value` splits a line like `Disallow: /x/` into two variables.
- A bash pattern such as `[[ $path == "$value"* ]]` tests a prefix.
- Feed the loop from `< <(curl ... )` so the variable survives after the loop.

@@ spec5
fixture: s3-http-lab
net: mock
allow: curl cut tr head awk grep sed

@@ cases5
name: A private path
args: /mock/private/keys
--- stdout
blocked
====
name: A listed page
args: /mock/stocks/1
--- stdout
allowed
====
name: An unrelated page
args: /mock/news
--- stdout
allowed

@@ starter5
#!/bin/bash
path=$1
# TODO: read the rules, then print allowed or blocked
:

@@ solution5
#!/bin/bash
path=$1
verdict=allowed
while read -r field value; do
  if [[ $field == Disallow: && -n $value && $path == "$value"* ]]; then
    verdict=blocked
  fi
done < <(curl -s http://mock.local:8080/robots.txt | tr -d '\r')
echo "$verdict"
