import { Controller, Get, Query, BadRequestException, Res } from '@nestjs/common';
import { Response } from 'express';
import { CaptiveService } from './captive.service';

@Controller('captive')
export class CaptiveController {
  constructor(private readonly captiveService: CaptiveService) {}

  @Get()
  portal(
    @Query('location_id') location_id: string,
    @Query('mac') mac: string,
    @Query('ip') ip: string,
    @Res() res: Response,
  ) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>WiFi Access</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #1e3a5f 0%, #0f2027 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }

    .card {
      background: #fff;
      border-radius: 20px;
      width: 100%;
      max-width: 400px;
      overflow: hidden;
      box-shadow: 0 24px 64px rgba(0,0,0,0.4);
    }

    /* ── Header ── */
    .header {
      background: linear-gradient(135deg, #1e3a5f, #2563eb);
      padding: 1.5rem;
      text-align: center;
      color: #fff;
    }
    .wifi-icon { font-size: 2rem; margin-bottom: 0.4rem; }
    .header h1 { font-size: 1.25rem; font-weight: 700; letter-spacing: -0.02em; }
    .header p  { font-size: 0.8rem; opacity: 0.75; margin-top: 0.25rem; }

    /* ── Media ── */
    .media-wrap {
      position: relative;
      background: #0f172a;
      min-height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .media-wrap img,
    .media-wrap video {
      width: 100%;
      max-height: 240px;
      object-fit: cover;
      display: block;
    }
    .media-placeholder {
      color: #475569;
      font-size: 0.85rem;
      padding: 3rem 1rem;
      text-align: center;
    }

    /* ── Countdown ring ── */
    .timer-wrap {
      position: absolute;
      bottom: 10px;
      right: 10px;
    }
    .ring { transform: rotate(-90deg); }
    .ring-bg  { fill: none; stroke: rgba(255,255,255,0.15); stroke-width: 3; }
    .ring-bar { fill: none; stroke: #38bdf8; stroke-width: 3; stroke-linecap: round;
                stroke-dasharray: 69.1; stroke-dashoffset: 0; transition: stroke-dashoffset 0.9s linear; }
    .ring-text {
      position: absolute; inset: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 700; color: #fff;
    }

    /* ── Body ── */
    .body { padding: 1.5rem; }

    .ad-title {
      font-size: 1rem; font-weight: 600; color: #1e293b;
      margin-bottom: 1.25rem; text-align: center;
    }

    /* Progress bar */
    .progress-track {
      height: 4px; background: #e2e8f0; border-radius: 99px;
      margin-bottom: 0.5rem; overflow: hidden;
    }
    .progress-fill {
      height: 100%; background: linear-gradient(90deg, #2563eb, #38bdf8);
      border-radius: 99px; width: 0%;
      transition: width 0.9s linear;
    }
    .progress-label {
      font-size: 0.75rem; color: #94a3b8;
      text-align: right; margin-bottom: 1.25rem;
    }

    /* Button */
    #btn {
      width: 100%; padding: 0.875rem;
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: #fff; font-size: 1rem; font-weight: 600;
      border: none; border-radius: 12px; cursor: pointer;
      transition: opacity 0.2s, transform 0.1s;
      letter-spacing: 0.01em;
    }
    #btn:disabled { background: #cbd5e1; cursor: not-allowed; color: #94a3b8; }
    #btn:hover:not(:disabled) { opacity: 0.92; }
    #btn:active:not(:disabled) { transform: scale(0.98); }

    /* States */
    .status-msg {
      margin-top: 1rem; padding: 0.75rem 1rem;
      border-radius: 10px; font-size: 0.875rem;
      text-align: center; display: none;
    }
    .status-msg.success { background: #f0fdf4; color: #16a34a; }
    .status-msg.error   { background: #fef2f2; color: #dc2626; }

    /* Loading skeleton */
    .skeleton { background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
                background-size: 200% 100%; animation: shimmer 1.4s infinite;
                border-radius: 6px; height: 14px; margin-bottom: 0.5rem; }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    .footer {
      text-align: center; padding: 0.75rem;
      font-size: 0.7rem; color: #cbd5e1;
      border-top: 1px solid #f1f5f9;
    }
  </style>
</head>
<body>
<div class="card">

  <div class="header">
    <div class="wifi-icon">📶</div>
    <h1>Free WiFi Access</h1>
    <p>Watch a short ad to connect</p>
  </div>

  <div class="media-wrap" id="media-wrap">
    <div class="media-placeholder" id="media-placeholder">
      <div class="skeleton" style="width:60%;margin:0 auto 0.5rem"></div>
      <div class="skeleton" style="width:40%;margin:0 auto"></div>
    </div>
    <div class="timer-wrap" id="timer-wrap" style="display:none">
      <svg width="44" height="44" class="ring" viewBox="0 0 24 24">
        <circle class="ring-bg"  cx="12" cy="12" r="11"/>
        <circle class="ring-bar" cx="12" cy="12" r="11" id="ring-bar"/>
      </svg>
      <div class="ring-text" id="ring-num"></div>
    </div>
  </div>

  <div class="body">
    <div class="ad-title" id="ad-title">Loading ad...</div>

    <div class="progress-track">
      <div class="progress-fill" id="progress-fill"></div>
    </div>
    <div class="progress-label" id="progress-label">&nbsp;</div>

    <button id="btn" disabled>Please wait...</button>

    <div class="status-msg success" id="status">
      ✅ Connected! You now have internet access.
    </div>
    <div class="status-msg error" id="error"></div>
  </div>

  <div class="footer">Powered by WiFi Platform</div>
</div>

<script>
  const API = '/api';
  const LOC = '${location_id || ''}';
  const MAC = '${mac || ''}';
  const IP  = '${ip || ''}';

  const CIRCUMFERENCE = 2 * Math.PI * 11; // ≈ 69.1

  let sessionId   = null;
  let totalSecs   = 0;
  let timerHandle = null;

  async function init() {
    if (!LOC) { showError('Missing location_id parameter.'); return; }

    try {
      const ad = await fetch(API + '/captive/ad?location_id=' + LOC).then(r => r.json());

      // Render media
      const wrap = document.getElementById('media-wrap');
      document.getElementById('media-placeholder').remove();

      if (ad.media_url) {
        const isVideo = ad.type === 'video' || /\\.mp4|webm|ogg/i.test(ad.media_url);
        if (isVideo) {
          const v = document.createElement('video');
          v.src = ad.media_url; v.autoplay = true; v.muted = true;
          v.playsInline = true; v.controls = false;
          wrap.insertBefore(v, wrap.firstChild);
        } else {
          const img = document.createElement('img');
          img.src = ad.media_url; img.alt = ad.title || 'Ad';
          wrap.insertBefore(img, wrap.firstChild);
        }
      } else {
        wrap.style.minHeight = '60px';
      }

      document.getElementById('ad-title').textContent = ad.title || 'Advertisement';

      // Start session
      const session = await fetch(API + '/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location_id: LOC,
          device_mac:  MAC || 'FF:FF:FF:FF:FF:FF',
          ip_address:  IP  || '0.0.0.0',
          ad_id: ad.id,
        }),
      }).then(r => r.json());

      sessionId = session.id;
      startCountdown(ad.duration_seconds || 5);
    } catch (e) {
      showError('Could not load ad. Please try again.');
    }
  }

  function startCountdown(seconds) {
    totalSecs = seconds;
    let remaining = seconds;

    const ringBar   = document.getElementById('ring-bar');
    const ringNum   = document.getElementById('ring-num');
    const timerWrap = document.getElementById('timer-wrap');
    const fill      = document.getElementById('progress-fill');
    const label     = document.getElementById('progress-label');
    const btn       = document.getElementById('btn');

    ringBar.style.strokeDasharray  = CIRCUMFERENCE;
    ringBar.style.strokeDashoffset = 0;
    timerWrap.style.display = 'flex';
    ringNum.textContent = remaining;

    timerHandle = setInterval(() => {
      remaining--;
      const pct = (totalSecs - remaining) / totalSecs;

      ringBar.style.strokeDashoffset = CIRCUMFERENCE * pct;
      ringNum.textContent = remaining > 0 ? remaining : '';

      fill.style.width  = (pct * 100) + '%';
      label.textContent = remaining > 0 ? remaining + 's remaining' : 'Done!';

      if (remaining <= 0) {
        clearInterval(timerHandle);
        timerWrap.style.display = 'none';
        btn.disabled    = false;
        btn.textContent = '🌐 Connect to Internet';
      }
    }, 1000);
  }

  document.getElementById('btn').addEventListener('click', async () => {
    const btn = document.getElementById('btn');
    btn.disabled    = true;
    btn.textContent = 'Connecting...';

    try {
      await fetch(API + '/session/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      });

      document.getElementById('status').style.display = 'block';
      btn.textContent = '✅ Connected';
      document.getElementById('progress-label').textContent = '';
    } catch (e) {
      showError('Connection failed. Please try again.');
      btn.disabled    = false;
      btn.textContent = '🌐 Connect to Internet';
    }
  });

  function showError(msg) {
    const el = document.getElementById('error');
    el.textContent = msg;
    el.style.display = 'block';
    const btn = document.getElementById('btn');
    btn.textContent = 'Retry';
    btn.disabled = false;
  }

  init();
</script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  }

  @Get('ad')
  getAd(@Query('location_id') location_id: string) {
    if (!location_id) throw new BadRequestException('location_id is required');
    return this.captiveService.getAd(location_id);
  }
}
