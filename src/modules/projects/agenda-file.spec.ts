import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AGENDA_FILE_MAX_BYTES,
  detectAgendaFile,
  fileRejection,
  safeFilename,
} from './agenda-file';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const GIF = Buffer.from('GIF89a\x01\x00\x01\x00', 'latin1');
const WEBP = Buffer.concat([
  Buffer.from('RIFF', 'latin1'),
  Buffer.from([0x1a, 0x00, 0x00, 0x00]),
  Buffer.from('WEBPVP8 ', 'latin1'),
]);
const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF', 'latin1');
const ZIP = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('docx body')]);
const HTML = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', 'utf8');

describe('agenda attachments', () => {
  it('accepts an image by its bytes, not by its name', () => {
    assert.deepEqual(detectAgendaFile(PNG, 'shot.png'), { mime: 'image/png', kind: 'image' });
    assert.deepEqual(detectAgendaFile(JPEG, 'photo'), { mime: 'image/jpeg', kind: 'image' });
    assert.deepEqual(detectAgendaFile(GIF, 'anim.gif'), { mime: 'image/gif', kind: 'image' });
    assert.deepEqual(detectAgendaFile(WEBP, 'cover.webp'), { mime: 'image/webp', kind: 'image' });
  });

  it('accepts the document formats the platform can hand back safely', () => {
    assert.deepEqual(detectAgendaFile(PDF, 'report.pdf'), { mime: 'application/pdf', kind: 'document' });
    assert.equal(detectAgendaFile(ZIP, 'notes.docx')?.mime.includes('wordprocessingml'), true);
    assert.equal(detectAgendaFile(ZIP, 'sheet.xlsx')?.mime.includes('spreadsheetml'), true);
    assert.equal(detectAgendaFile(ZIP, 'deck.pptx')?.mime.includes('presentationml'), true);
    assert.deepEqual(detectAgendaFile(Buffer.from('a,b\n1,2\n', 'utf8'), 'rows.csv'), {
      mime: 'text/csv',
      kind: 'document',
    });
    assert.deepEqual(detectAgendaFile(Buffer.from('# Notes', 'utf8'), 'readme.md'), {
      mime: 'text/markdown',
      kind: 'document',
    });
  });

  it('refuses executable documents and unknown containers', () => {
    assert.equal(detectAgendaFile(HTML, 'page.html'), null);
    assert.equal(detectAgendaFile(SVG, 'logo.svg'), null);
    assert.equal(detectAgendaFile(ZIP, 'archive.zip'), null, 'a zip that is not Office is refused');
    assert.equal(detectAgendaFile(Buffer.from([0x4d, 0x5a, 0x90]), 'tool.exe'), null);
    assert.equal(detectAgendaFile(Buffer.alloc(0), 'empty.pdf'), null);
    // The bytes decide: a PNG named .txt is still a PNG, and an HTML file
    // named .png is still refused.
    assert.equal(detectAgendaFile(PNG, 'payload.txt')?.mime, 'image/png');
    assert.equal(detectAgendaFile(HTML, 'payload.png'), null);
  });

  it('keeps only the file name, never a path or a control sequence', () => {
    assert.equal(safeFilename('../../etc/passwd'), 'passwd');
    assert.equal(safeFilename('C:\\Windows\\system32\\cmd.exe'), 'cmd.exe');
    assert.equal(safeFilename('..\\..\\secret'), 'secret');
    assert.equal(safeFilename('a\u0000b\u001fc.pdf'), 'abc.pdf');
    assert.equal(safeFilename('   '), 'file');
    assert.equal(safeFilename(null), 'file');
    assert.equal(safeFilename('x'.repeat(400)).length, 200);
  });

  it('explains a refusal with a message a user can act on', () => {
    assert.equal(fileRejection(PNG, 'shot.png'), null);
    assert.match(String(fileRejection(Buffer.alloc(0), 'empty.png')), /empty/);
    assert.match(String(fileRejection(Buffer.alloc(AGENDA_FILE_MAX_BYTES + 1), 'big.pdf')), /larger than 6 MB/);
    assert.match(String(fileRejection(HTML, 'page.html')), /not allowed/);
  });
});
