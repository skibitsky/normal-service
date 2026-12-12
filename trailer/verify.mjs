import { existsSync } from 'node:fs';
import { readFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
async function executable(name) {
  if (process.env[name.toUpperCase()]) return process.env[name.toUpperCase()];
  const path = 'build/media-tools/node_modules/@' + name + '-installer/darwin-arm64/' + name;
  try {
    await access(path);
    return path;
  } catch {
    return name;
  }
}
const ffprobe = await executable('ffprobe'),
  ffmpeg = await executable('ffmpeg');
for (const [name, w, h] of [
  ['Vertical', 1080, 1920],
  ['Widescreen', 1920, 1080],
]) {
  const path = name === 'Widescreen' ? 'docs/trailer.mp4' : 'Trailers/Normal Service - Vertical.mp4';
  if (name === 'Vertical' && !existsSync(path)) continue;
  const info = JSON.parse(
    execFileSync(ffprobe, ['-v', 'error', '-count_frames', '-show_format', '-show_streams', '-of', 'json', path]),
  );
  const [video, audio] = info.streams;
  assert.equal(video.codec_name, 'h264');
  assert.equal(video.width, w);
  assert.equal(video.height, h);
  assert.equal(video.pix_fmt, 'yuv420p');
  assert.equal(video.r_frame_rate, '30/1');
  assert.equal(Number(video.nb_read_frames), 900);
  assert.equal(video.color_space, 'bt709');
  assert.equal(audio.codec_name, 'aac');
  assert.equal(audio.channels, 2);
  assert.equal(audio.sample_rate, '48000');
  for (const item of [video, audio, info.format]) assert.equal(Number(item.duration), 30);
  const file = await readFile(path);
  assert(file.indexOf('moov') > 0 && file.indexOf('moov') < file.indexOf('mdat'), 'Missing fast start');
  const statistics = execFileSync(
    ffmpeg,
    [
      '-loglevel',
      'error',
      '-i',
      path,
      '-an',
      '-vf',
      'scale=216:-2,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-',
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8' },
  );
  const motion = Array.from(statistics.matchAll(/YDIF=([.\d]+)/g), (v) => Number(v[1]));
  assert.equal(motion.length, 900);
  assert.equal(motion.slice(1).filter((d) => d === 0).length, 0, 'Found a duplicated frame');
  console.log(
    name,
    w + '×' + h,
    '900 distinct consecutive frames, stereo AAC, 30.000 seconds, ' + (file.byteLength / 1e6).toFixed(2) + ' MB.',
  );
}
