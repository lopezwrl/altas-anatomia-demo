import https from 'https';

https.get('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/', (res) => {
  let html = '';
  res.on('data', c => { html += c; });
  res.on('end', () => {
    const lines = html.split('\n');
    const hrefs = [];
    for (const line of lines) {
      const match = line.match(/href="([^"?][^"]*)"/);
      if (match) hrefs.push(match[1]);
    }
    console.log('Files in LATEST:', hrefs);
  });
}).on('error', err => console.error(err));
