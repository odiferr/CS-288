/* Inspect mock HTTP responses and derive line-based extractors from the HTML tree.
Uses fixture s3-mock-site/routes.json, mapping paths to filenames or {file,status,headers,redirect}. Optional url.
~~~widget http-explorer 
~~~
*/
import { lab, h, row, box, pre, btn, label, pick, test, quote, run, live } from './_kit.js';

const sample = {
  '/garden': { body: '<main>\n<h1>Field notes</h1>\n<a href="/fern">Fern</a>\n</main>' },
  '/fern': { body: '<article><h2>Fern</h2><p>Shade</p></article>' },
  '/missing': { status: 404, body: '<p>No entry</p>' },
};
function commands(tag) {
  let pattern = '<' + tag + '([[:space:]][^>]*)?>[^<]*</' + tag + '>';
  return [
    'grep -Eo ' + quote(pattern),
    'sed -En ' + quote('s@.*<' + tag + '([[:space:]][^>]*)?>([^<]*)</' + tag + '>.*@\\2@p'),
  ];
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'HTTP explorer', ({ body, goal, active }) => {
    let routes = {},
      paths = pick([], null, draw),
      out = box(),
      note = pre(),
      serial = 0,
      a = goal('Inspect an error response.'),
      b = goal('Select a link in the tree.');
    async function read(file) {
      if (!/^[\w./-]+$/.test(file) || file.startsWith('/') || file.includes('..'))
        throw Error('Invalid fixture path');
      let r = await run(api, { kind: 'shell', fixture: 's3-mock-site', code: 'cat -- ' + quote(file) });
      if (r.exitCode || r.stdout == null) throw Error(r.stderr || 'Fixture unavailable');
      return r.stdout;
    }
    async function draw() {
      let id = ++serial,
        path = paths.value,
        d = routes[path];
      if (typeof d === 'string') d = { file: d };
      out.textContent = 'Reading…';
      try {
        let text = d.body ?? (d.file ? await read(d.file) : ''),
          status = d.status || (d.redirect ? 301 : 200);
        if (id !== serial || !active()) return;
        let headers = {
          'Content-Type': path.endsWith('.txt') ? 'text/plain' : 'text/html',
          ...d.headers,
          ...(d.redirect ? { Location: d.redirect } : {}),
        };
        let doc = document.implementation.createHTMLDocument('');
        doc.documentElement.innerHTML = text;
        let extract = box(
          'Choose an element. Candidates assume simple text on one line. Nested markup or repeated tags can change the result.',
        );
        function branch(x, depth) {
          let tag = x.localName;
          return [
            btn(
              '· '.repeat(depth) +
                '<' +
                tag +
                '> ' +
                (x.children.length ? '' : x.textContent.trim().slice(0, 28)),
              () => {
                if (!/^[a-z][a-z0-9-]*$/.test(tag)) return;
                b(tag === 'a');
                extract.replaceChildren(
                  ...commands(tag).map((code) => {
                    let edit = h('textarea', { value: code, rows: 2 });
                    return box(
                      label('Extractor', edit),
                      live(api, () => ({ kind: 'shell', code: edit.value, stdin: text }), 'Run on body'),
                    );
                  }),
                );
              },
            ),
            ...Array.from(x.children, (y) => branch(y, depth + 1)),
          ];
        }
        let tree = box(
          'HTML tree',
          ...(headers['Content-Type'].includes('html')
            ? branch(doc.documentElement, 0)
            : ['Plain text']),
        );
        tree.style.maxHeight = '21rem';
        tree.style.overflow = 'auto';
        out.replaceChildren(
          pre(
            'GET ' +
              path +
              ' HTTP/1.1\nHost: mock.local\n\nHTTP/1.1 ' +
              status +
              ' ' +
              ({ 200: 'OK', 301: 'Moved Permanently', 404: 'Not Found' }[status] || '') +
              '\n' +
              Object.entries(headers)
                .map(([k, v]) => k + ': ' + v)
                .join('\n'),
          ),
          row(box('Body', pre(text)), tree),
          extract,
        );
        a(status >= 400);
      } catch (e) {
        if (id === serial) out.textContent = e.message;
      }
    }
    async function load() {
      note.textContent = 'Opening route manifest…';
      try {
        let manifest = JSON.parse(await read('routes.json'));
        routes = manifest.routes || manifest;
        if (Array.isArray(routes)) routes = Object.fromEntries(routes.map((d) => [d.path, d]));
        if (!Object.keys(routes).length) throw Error('No mock routes');
        note.textContent = 'Simulated exchange from the local course fixture.';
      } catch (e) {
        routes = sample;
        note.textContent = 'Offline garden example · ' + e.message;
      }
      paths.replaceChildren(
        ...Object.keys(routes).map((k) => h('option', { selected: k === p.url }, k)),
      );
      draw();
    }
    body.append(row(label('URL', paths), btn('Reload routes', load)), note, out);
    load();
  });
}
function selfTest() {
  test(commands('p')[0].includes('</p>') && commands('a').length === 2);
}
if (location.hash === '#selftest') selfTest();
