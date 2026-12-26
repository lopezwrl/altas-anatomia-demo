import https from 'https';

https.get('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt', (res) => {
  let data = '';
  res.on('data', c => {
    data += c;
    if (data.length > 2000) {
      console.log('partof_element_parts.txt sample:\n', data.slice(0, 1000));
      res.destroy();
    }
  });
}).on('error', err => console.error(err));
