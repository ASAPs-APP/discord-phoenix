    // Christmas Snowfall + Bottom Snowy Ground / Trees / Gifts / Santa & Rudolph Sleigh
    (function initChristmasScene() {
      const snowCanvas = document.getElementById('snowCanvas');
      const groundCanvas = document.getElementById('xmasGroundCanvas');
      if (!snowCanvas || !groundCanvas) return;

      const sCtx = snowCanvas.getContext('2d');
      const gCtx = groundCanvas.getContext('2d');
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let vw = window.innerWidth;
      let vh = window.innerHeight;
      const groundH = 138;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      function resize() {
        vw = window.innerWidth;
        vh = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        snowCanvas.width = Math.round(vw * dpr);
        snowCanvas.height = Math.round(vh * dpr);
        sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        groundCanvas.width = Math.round(vw * dpr);
        groundCanvas.height = Math.round(groundH * dpr);
        gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener('resize', resize);

      // 3-depth dreamy snowfall + 6-point snow crystals
      const flakeCount = Math.min(84, Math.max(40, Math.round(vw / 20)));
      const flakes = [];
      for (let i = 0; i < flakeCount; i++) {
        const layer = i % 3;
        flakes.push({
          x: Math.random() * vw,
          y: Math.random() * vh,
          r: layer === 0 ? (0.9 + Math.random() * 0.6)
           : layer === 1 ? (1.5 + Math.random() * 0.8)
           : (2.2 + Math.random() * 1.1),
          speed: (layer === 0 ? 14 : layer === 1 ? 24 : 36) + Math.random() * 10,
          drift: 10 + layer * 8 + Math.random() * 8,
          phase: Math.random() * Math.PI * 2,
          alpha: layer === 0 ? 0.24 : layer === 1 ? 0.48 : 0.78,
          crystal: layer === 2 && (i % 6 === 2)
        });
      }

      // Golden stardust sparkles trailing behind Santa's flying sleigh
      const sparkles = [];
      for (let i = 0; i < 24; i++) {
        sparkles.push({
          offset: (i / 24),
          jitterY: (Math.sin(i * 2.7) * 6.5),
          size: 1.0 + (i % 3) * 0.65,
          phase: i * 0.85
        });
      }

      const boxBase = ['#DC2634', '#16A34A', '#2563EB', '#D97706'];
      const boxDark = ['#991723', '#0F7032', '#1844AF', '#A15205'];
      const ribCols = ['#FDE047', '#F87171', '#F8FAFC', '#EF4444'];

      // Real-physics gifts tossed from Santa's sleigh that land & rest on the snow
      const fallingGifts = [];
      let nextGiftTime = 0.6;
      let giftColorIdx = 0;
      let lastFrameTime = performance.now();

      function drawSilhouettePine(ctx, x, baseY, sc, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, baseY - 26 * sc);
        ctx.lineTo(x + 9 * sc, baseY - 12 * sc);
        ctx.lineTo(x + 5 * sc, baseY - 12 * sc);
        ctx.lineTo(x + 12 * sc, baseY);
        ctx.lineTo(x - 12 * sc, baseY);
        ctx.lineTo(x - 5 * sc, baseY - 12 * sc);
        ctx.lineTo(x - 9 * sc, baseY - 12 * sc);
        ctx.closePath();
        ctx.fill();
      }

      function drawCottage(ctx, cx, baseY, sc, t) {
        ctx.save();
        ctx.translate(cx, baseY);
        ctx.scale(sc, sc);

        // Warm ambient light spilled onto the snow in front of the cottage
        const spill = ctx.createRadialGradient(0, 2, 2, 0, 2, 34);
        spill.addColorStop(0, 'rgba(251, 191, 36, 0.26)');
        spill.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = spill;
        ctx.beginPath();
        ctx.ellipse(0, 2, 34, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Chimney + lazy rising smoke puffs
        ctx.fillStyle = '#573628';
        ctx.fillRect(9, -35, 5.5, 14);
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.35 + i * 0.25) % 1;
          const sx = 11.8 + Math.sin(p * 4.5 + i) * 3.5 + p * 7;
          const sy = -37 - p * 22;
          const sr = 2.0 + p * 3.8;
          ctx.fillStyle = `rgba(203, 213, 225, ${(0.22 * (1 - p)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Timber cabin walls
        const wallGrad = ctx.createLinearGradient(0, -24, 0, 0);
        wallGrad.addColorStop(0, '#5B3A29');
        wallGrad.addColorStop(1, '#3B2318');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(-18, -22, 36, 22);

        // Pitched cabin gable
        ctx.beginPath();
        ctx.moveTo(-20, -22);
        ctx.lineTo(0, -37);
        ctx.lineTo(20, -22);
        ctx.closePath();
        ctx.fill();

        // Warm glowing windows (left & right) + arched wooden door
        const glowPulse = 0.88 + 0.12 * Math.sin(t * 2.2 + cx * 0.1);
        const drawWin = (wx, wy, ww, wh) => {
          const wg = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 1, wx + ww / 2, wy + wh / 2, ww * 1.9);
          wg.addColorStop(0, `rgba(253, 224, 71, ${(0.42 * glowPulse).toFixed(3)})`);
          wg.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.arc(wx + ww / 2, wy + wh / 2, ww * 1.9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FDE047';
          ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeStyle = '#4A2C1D';
          ctx.lineWidth = 1.0;
          ctx.strokeRect(wx, wy, ww, wh);
          ctx.beginPath();
          ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
          ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
          ctx.stroke();
        };
        drawWin(-13.5, -16, 7.5, 7.5);
        drawWin(6.0, -16, 7.5, 7.5);
        drawWin(-3.2, -29.5, 6.4, 5.2);

        // Door
        ctx.fillStyle = '#2A1810';
        ctx.fillRect(-3.4, -12, 6.8, 12);
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(1.8, -6, 0.8, 0, Math.PI * 2);
        ctx.fill();

        // Thick snow-covered roof with soft eaves
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-21.5, -21);
        ctx.lineTo(0, -37.5);
        ctx.lineTo(21.5, -21);
        ctx.stroke();

        ctx.strokeStyle = '#BFDBFE';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-20.5, -19.2);
        ctx.lineTo(0, -35.2);
        ctx.lineTo(20.5, -19.2);
        ctx.stroke();

        ctx.restore();
      }

      function drawLampPost(ctx, x, baseY, sc, t) {
        ctx.save();
        ctx.translate(x, baseY);
        ctx.scale(sc, sc);
        const pulse = 0.86 + 0.14 * Math.sin(t * 2.5 + x * 0.05);
        const halo = ctx.createRadialGradient(0, -28, 1, 0, -28, 22);
        halo.addColorStop(0, `rgba(253, 224, 71, ${(0.45 * pulse).toFixed(3)})`);
        halo.addColorStop(0.5, `rgba(251, 191, 36, ${(0.14 * pulse).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -28, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -25);
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.fillRect(-3.0, -2.5, 6.0, 2.5);
        ctx.fillRect(-3.4, -25.5, 6.8, 1.4);

        // Lantern glass
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(-2.4, -25.5);
        ctx.lineTo(-3.2, -30.5);
        ctx.lineTo(3.2, -30.5);
        ctx.lineTo(2.4, -25.5);
        ctx.closePath();
        ctx.fill();

        // Lantern cap + tiny snow tuft
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.moveTo(-4.2, -30.5); ctx.lineTo(0, -33.5); ctx.lineTo(4.2, -30.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-3.2, -31.0); ctx.lineTo(0, -33.4); ctx.lineTo(3.2, -31.0);
        ctx.stroke();
        ctx.restore();
      }

      function drawSnowman(ctx, x, baseY, sc) {
        ctx.save();
        ctx.translate(x, baseY);
        ctx.scale(sc, sc);
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath(); ctx.arc(0, -5.5, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -13.5, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -20.0, 3.3, 0, Math.PI * 2); ctx.fill();
        // Red scarf
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-3.8, -17.3, 7.6, 2.0);
        ctx.fillRect(1.6, -16.8, 2.0, 5.2);
        // Eyes + carrot nose
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.arc(-1.1, -20.8, 0.55, 0, Math.PI * 2); ctx.arc(1.1, -20.8, 0.55, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath(); ctx.moveTo(0.4, -19.8); ctx.lineTo(4.4, -19.3); ctx.lineTo(0.4, -18.8); ctx.closePath(); ctx.fill();
        // Top hat
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-4.2, -23.4, 8.4, 1.3);
        ctx.fillRect(-2.7, -27.8, 5.4, 4.6);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-2.7, -24.4, 5.4, 1.0);
        ctx.restore();
      }

      function drawTree(ctx, cx, baseY, sc, t, decorated) {
        ctx.save();
        ctx.translate(cx, baseY);
        ctx.scale(sc, sc);
        ctx.fillStyle = '#6E4226';
        ctx.fillRect(-2.6, -6.5, 5.2, 6.8);

        const tierY = [-5.5, -14.5, -23.0, -30.5];
        const tierW = [16.0, 12.8, 9.6, 6.4];
        const tierH = [12.0, 11.2, 10.2, 9.0];
        for (let i = 0; i < 4; i++) {
          const ty = tierY[i], tw = tierW[i], th = tierH[i];
          const grad = ctx.createLinearGradient(0, ty - th, 0, ty + 1);
          grad.addColorStop(0, '#229A52');
          grad.addColorStop(1, '#0E4C2A');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, ty - th);
          ctx.lineTo(tw, ty);
          ctx.lineTo(tw * 0.45, ty - 1.1);
          ctx.lineTo(0, ty + 0.7);
          ctx.lineTo(-tw * 0.45, ty - 1.1);
          ctx.lineTo(-tw, ty);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-tw + 1.2, ty - 0.3);
          ctx.lineTo(-tw * 0.52, ty - 1.5);
          ctx.moveTo(tw * 0.52, ty - 1.5);
          ctx.lineTo(tw - 1.2, ty - 0.3);
          ctx.stroke();
        }

        if (decorated) {
          // Subtle golden garland arcs
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(-10.5, -8.5); ctx.quadraticCurveTo(0, -4.8, 10.5, -9.2);
          ctx.moveTo(-8.0, -17.2); ctx.quadraticCurveTo(0, -13.8, 8.0, -17.8);
          ctx.moveTo(-5.2, -25.2); ctx.quadraticCurveTo(0, -22.6, 5.2, -25.6);
          ctx.stroke();

          const orns = [
            [-6.5, -8.5], [5.8, -9.2], [0.0, -7.2],
            [-4.6, -16.8], [4.4, -17.6], [-0.4, -15.2],
            [-2.8, -24.8], [2.6, -25.4], [0.2, -31.8]
          ];
          const ornCols = ['#F87171', '#FDE047', '#60A5FA', '#FDE047', '#F87171', '#A78BFA', '#60A5FA', '#F87171', '#FDE047'];
          for (let i = 0; i < orns.length; i++) {
            const p = 0.55 + 0.45 * Math.sin(t * 3.1 + i * 1.25);
            ctx.fillStyle = ornCols[i];
            ctx.globalAlpha = p * 0.32;
            ctx.beginPath(); ctx.arc(orns[i][0], orns[i][1], 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 0.72 + 0.28 * p;
            ctx.beginPath(); ctx.arc(orns[i][0], orns[i][1], 1.45, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;

          // Radiant golden star topper
          const sy = -40.5;
          const sg = ctx.createRadialGradient(0, sy, 1, 0, sy, 11);
          sg.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
          sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.arc(0, sy, 11, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const ang = -Math.PI / 2 + (i * Math.PI) / 5;
            const rad = i % 2 === 0 ? 4.6 : 1.9;
            const px = Math.cos(ang) * rad;
            const py = sy + Math.sin(ang) * rad;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      function drawGift(ctx, cx, baseY, bw, bh, bodyCol, darkCol, ribCol) {
        const x = cx - bw / 2;
        const y = baseY - bh;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.beginPath();
        ctx.ellipse(cx, baseY - 0.6, bw * 0.62, 1.4, 0, 0, Math.PI * 2);
        ctx.fill();

        const grad = ctx.createLinearGradient(0, y, 0, baseY);
        grad.addColorStop(0, bodyCol);
        grad.addColorStop(1, darkCol);
        ctx.fillStyle = grad;
        ctx.fillRect(x, y + 1.6, bw, bh - 1.6);

        ctx.fillStyle = bodyCol;
        ctx.fillRect(x - 0.6, y, bw + 1.2, 2.3);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x, y + 2.3, bw, 0.8);

        ctx.fillStyle = ribCol;
        ctx.fillRect(cx - 0.85, y, 1.7, bh);
        ctx.fillRect(x, y + bh * 0.52, bw, 1.3);

        ctx.strokeStyle = ribCol;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.ellipse(cx - 1.6, y - 1.2, 1.5, 1.1, -0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx + 1.6, y - 1.2, 1.5, 1.1, 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }

      function drawReindeer(ctx, rx, ry, trot, isRudolph) {
        ctx.strokeStyle = '#7C4826';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - 3.2, ry + 2.2); ctx.lineTo(rx - 4.8 - trot * 2.2, ry + 5.6);
        ctx.moveTo(rx - 1.5, ry + 2.2); ctx.lineTo(rx - 0.8 + trot * 1.9, ry + 5.6);
        ctx.moveTo(rx + 2.2, ry + 2.2); ctx.lineTo(rx + 1.4 - trot * 1.9, ry + 5.6);
        ctx.moveTo(rx + 3.6, ry + 2.2); ctx.lineTo(rx + 5.2 + trot * 2.2, ry + 5.6);
        ctx.stroke();

        const deerGrad = ctx.createLinearGradient(0, ry - 3, 0, ry + 3);
        deerGrad.addColorStop(0, isRudolph ? '#A86638' : '#965A30');
        deerGrad.addColorStop(1, '#703E1E');
        ctx.fillStyle = deerGrad;
        ctx.beginPath();
        ctx.ellipse(rx, ry + 0.4, 5.0, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F1F5F9';
        ctx.beginPath();
        ctx.ellipse(rx - 4.8, ry - 0.8, 1.1, 0.8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#9C5E32';
        ctx.beginPath();
        ctx.moveTo(rx + 2.2, ry - 0.5);
        ctx.lineTo(rx + 5.2, ry - 5.8);
        ctx.lineTo(rx + 7.2, ry - 5.0);
        ctx.lineTo(rx + 4.8, ry + 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(rx + 6.8, ry - 5.6, 2.7, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isRudolph ? '#EF4444' : '#22C55E';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(rx + 3.4, ry - 2.2);
        ctx.lineTo(rx + 6.0, ry - 1.4);
        ctx.stroke();

        ctx.strokeStyle = '#D6B280';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(rx + 5.5, ry - 7.0); ctx.lineTo(rx + 4.0, ry - 11.4);
        ctx.moveTo(rx + 4.6, ry - 9.4); ctx.lineTo(rx + 6.2, ry - 10.6);
        ctx.moveTo(rx + 6.5, ry - 7.0); ctx.lineTo(rx + 6.2, ry - 11.2);
        ctx.moveTo(rx + 6.3, ry - 9.3); ctx.lineTo(rx + 7.8, ry - 10.3);
        ctx.stroke();

        if (isRudolph) {
          const nx = rx + 9.5, ny = ry - 5.6;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
          ctx.beginPath(); ctx.arc(nx, ny, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FF4848';
          ctx.beginPath(); ctx.arc(nx, ny, 1.25, 0, Math.PI * 2); ctx.fill();
        }
      }

      function drawSantaTeam(ctx, x, baseY, t) {
        const bob = Math.sin(t * 5.2) * 1.4;
        const trot1 = Math.sin(t * 10.5);
        const trot2 = Math.sin(t * 10.5 + 1.2);

        // Shimmering golden magic stardust trail behind the sleigh
        for (let i = 0; i < sparkles.length; i++) {
          const sp = sparkles[i];
          const sx = x - 18 - sp.offset * 95;
          const sy = baseY - 6 + bob * (1 - sp.offset) + sp.jitterY + Math.sin(t * 4 + sp.phase) * 2.2;
          const a = (1 - sp.offset) * (0.45 + 0.55 * Math.sin(t * 6 + sp.phase));
          if (a <= 0.04) continue;
          ctx.fillStyle = `rgba(254, 240, 138, ${(a * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.size * (1 - sp.offset * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(x, baseY + bob);
        ctx.scale(1.22, 1.22);

        // Two reindeer: Dasher (back) + Rudolph (front lead)
        const r1x = 15.5, r1y = -6.0 - trot1 * 0.5;
        const r2x = 31.5, r2y = -6.5 - trot2 * 0.5;
        drawReindeer(ctx, r1x, r1y, trot1, false);
        drawReindeer(ctx, r2x, r2y, trot2, true);

        // Gold reins linking sleigh -> Dasher -> Rudolph
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(1.5, -9.2);
        ctx.bezierCurveTo(6.5, -5.8, 12.0, -6.0, r1x + 4.8, r1y - 2.0);
        ctx.quadraticCurveTo(23.5, -6.5, r2x + 4.8, r2y - 2.0);
        ctx.moveTo(4.5, -4.5);
        ctx.lineTo(r1x + 2.0, r1y + 0.2);
        ctx.lineTo(r2x + 2.0, r2y + 0.2);
        ctx.stroke();

        // Sleigh runner
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(-13.5, -0.7);
        ctx.lineTo(5.8, -0.7);
        ctx.arc(6.0, -3.1, 2.4, Math.PI * 0.5, 0, true);
        ctx.stroke();

        ctx.strokeStyle = '#D9A919';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-9.5, -0.9); ctx.lineTo(-9.5, -3.6);
        ctx.moveTo(1.5, -0.9); ctx.lineTo(1.5, -3.6);
        ctx.stroke();

        // Overflowing gift sack
        ctx.fillStyle = '#9A6212';
        ctx.beginPath(); ctx.ellipse(-8.8, -8.0, 4.0, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#22C55E'; ctx.fillRect(-10.5, -13.2, 3.2, 3.0);
        ctx.fillStyle = '#3B82F6'; ctx.fillRect(-7.2, -12.6, 2.6, 2.5);

        // Santa
        ctx.fillStyle = '#DC2626';
        ctx.beginPath(); ctx.ellipse(-1.9, -7.4, 3.9, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FED7AA';
        ctx.beginPath(); ctx.arc(-1.5, -13.1, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(-0.2, -10.8, 2.2, 1.7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(-4.4, -14.8); ctx.lineTo(0.8, -14.8); ctx.lineTo(-4.2, -19.0);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-4.6, -15.5, 5.8, 1.5);
        ctx.beginPath(); ctx.arc(-4.4, -18.8, 1.2, 0, Math.PI * 2); ctx.fill();

        // Sleigh body
        const slGrad = ctx.createLinearGradient(0, -9.5, 0, -2.5);
        slGrad.addColorStop(0, '#EF4444');
        slGrad.addColorStop(1, '#941620');
        ctx.fillStyle = slGrad;
        ctx.beginPath();
        ctx.moveTo(-13.2, -7.8);
        ctx.lineTo(-10.5, -3.2);
        ctx.lineTo(4.2, -3.2);
        ctx.bezierCurveTo(7.4, -3.2, 8.2, -7.0, 5.4, -8.8);
        ctx.lineTo(1.2, -6.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-12.6, -7.5); ctx.lineTo(1.2, -6.4); ctx.lineTo(5.2, -8.6);
        ctx.stroke();

        ctx.restore();
      }

      const start = performance.now();

      function renderScene(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;
        const t = reduced ? 1.4 : (now - start) / 1000;

        // 1. Snowfall
        sCtx.clearRect(0, 0, vw, vh);
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          const fy = (f.y + t * f.speed) % (vh + 12) - 6;
          let fx = f.x + Math.sin(t * 0.9 + f.phase) * f.drift;
          if (fx < -8) fx += vw + 16;
          if (fx > vw + 8) fx -= vw + 16;

          if (f.crystal) {
            sCtx.fillStyle = `rgba(200, 232, 255, ${(f.alpha * 0.25).toFixed(3)})`;
            sCtx.beginPath(); sCtx.arc(fx, fy, f.r * 1.7, 0, Math.PI * 2); sCtx.fill();
            sCtx.strokeStyle = `rgba(245, 251, 255, ${f.alpha.toFixed(3)})`;
            sCtx.lineWidth = 1.0;
            const arm = f.r * 1.4;
            sCtx.beginPath();
            sCtx.moveTo(fx - arm, fy); sCtx.lineTo(fx + arm, fy);
            sCtx.moveTo(fx - arm * 0.5, fy - arm * 0.86); sCtx.lineTo(fx + arm * 0.5, fy + arm * 0.86);
            sCtx.moveTo(fx - arm * 0.5, fy + arm * 0.86); sCtx.lineTo(fx + arm * 0.5, fy - arm * 0.86);
            sCtx.stroke();
          } else {
            sCtx.fillStyle = `rgba(210, 235, 255, ${(f.alpha * 0.3).toFixed(3)})`;
            sCtx.beginPath(); sCtx.arc(fx, fy, f.r * 1.55, 0, Math.PI * 2); sCtx.fill();
            sCtx.fillStyle = `rgba(248, 252, 255, ${f.alpha.toFixed(3)})`;
            sCtx.beginPath(); sCtx.arc(fx, fy, f.r * 0.72, 0, Math.PI * 2); sCtx.fill();
          }
        }

        // 2. Grand Winter Wonderland Horizon
        gCtx.clearRect(0, 0, vw, groundH);
        const barH = 14;
        const barY = groundH - barH;
        const steps = Math.max(24, Math.round(vw / 16));

        // 2a. Subtle moonlit winter horizon mist
        const mistGrad = gCtx.createLinearGradient(0, 24, 0, groundH);
        mistGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        mistGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.055)');
        mistGrad.addColorStop(1, 'rgba(147, 197, 253, 0.14)');
        gCtx.fillStyle = mistGrad;
        gCtx.fillRect(0, 24, vw, groundH - 24);

        // 2b. Distant rolling mountain/hill silhouette + misty pine silhouettes
        gCtx.fillStyle = '#131B2E';
        gCtx.beginPath();
        gCtx.moveTo(0, groundH);
        for (let s = 0; s <= steps; s++) {
          const px = (vw * s) / steps;
          const u = px / vw;
          // Higher on left & right flanks, gentle low valley in center behind footer
          const flank = Math.pow(Math.abs(u - 0.5) * 2, 1.8) * 18;
          const wave = Math.sin(px * 0.008) * 6 + Math.cos(px * 0.017) * 3;
          gCtx.lineTo(px, barY - 12 - flank + wave);
        }
        gCtx.lineTo(vw, groundH);
        gCtx.closePath();
        gCtx.fill();

        // Distant silhouette pine clusters across the horizon
        const pineCount = Math.max(6, Math.round(vw / 110));
        for (let i = 0; i < pineCount; i++) {
          const px = (i + 0.35) * (vw / pineCount);
          const u = px / vw;
          if (Math.abs(u - 0.5) < 0.16) continue; // keep center valley open
          const flank = Math.pow(Math.abs(u - 0.5) * 2, 1.8) * 16;
          const py = barY - 4 - flank * 0.65;
          drawSilhouettePine(gCtx, px, py, 0.75 + (i % 3) * 0.22, '#182238');
        }

        // 2c. Mid-ground icy snow hill
        gCtx.fillStyle = 'rgba(154, 198, 236, 0.88)';
        gCtx.beginPath();
        gCtx.moveTo(0, groundH);
        for (let s = 0; s <= steps; s++) {
          const px = (vw * s) / steps;
          const u = px / vw;
          const flank = Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 8;
          const dy = Math.sin(px * 0.014 + 1.1) * 3.0 - flank;
          gCtx.lineTo(px, barY - 2 + dy);
        }
        gCtx.lineTo(vw, groundH);
        gCtx.closePath();
        gCtx.fill();

        // 2d. Left & Right Cozy Christmas Village Scenes
        if (vw >= 760) {
          // Left village cluster
          drawTree(gCtx, 28, barY + 2, 0.92, t + 0.3, false);
          drawCottage(gCtx, 92, barY + 2, 1.02, t);
          drawLampPost(gCtx, 134, barY + 2, 0.95, t);
          drawTree(gCtx, 172, barY + 2, 1.18, t, true);
          drawGift(gCtx, 154, barY + 3, 9.0, 7.8, boxBase[0], boxDark[0], ribCols[0]);
          drawGift(gCtx, 188, barY + 3.2, 8.0, 6.8, boxBase[2], boxDark[2], ribCols[2]);
          drawSnowman(gCtx, 214, barY + 3, 0.88);

          // Right village cluster
          drawLampPost(gCtx, vw - 210, barY + 2, 0.92, t + 1.2);
          drawTree(gCtx, vw - 166, barY + 2, 1.26, t + 0.7, true);
          drawGift(gCtx, vw - 186, barY + 3, 9.4, 8.0, boxBase[1], boxDark[1], ribCols[1]);
          drawGift(gCtx, vw - 148, barY + 3.2, 8.2, 7.0, boxBase[3], boxDark[3], ribCols[3]);
          drawCottage(gCtx, vw - 94, barY + 2, 1.08, t + 1.5);
          drawTree(gCtx, vw - 32, barY + 2, 0.96, t + 1.1, false);
        } else {
          // Compact mobile/tablet framing
          if (vw >= 460) {
            drawTree(gCtx, 38, barY + 2, 1.0, t, true);
            drawGift(gCtx, 22, barY + 3, 8.0, 6.8, boxBase[2], boxDark[2], ribCols[2]);
            drawGift(gCtx, 54, barY + 3, 7.4, 6.4, boxBase[3], boxDark[3], ribCols[3]);
          }
          drawTree(gCtx, vw - 42, barY + 2, 1.08, t + 0.7, true);
          drawGift(gCtx, vw - 60, barY + 3, 8.4, 7.2, boxBase[0], boxDark[0], ribCols[0]);
          drawGift(gCtx, vw - 24, barY + 3, 7.6, 6.5, boxBase[1], boxDark[1], ribCols[1]);
        }

        // 2e. Santa & 2 Reindeer gliding across the snowy skyline with golden stardust
        const travelW = vw + 220;
        const speedPx = Math.max(52, Math.min(82, vw * 0.058));
        const sleighX = reduced ? (vw * 0.28) : (((t * speedPx) % travelW) - 110);
        const arcLift = Math.sin(Math.max(0, Math.min(1, sleighX / vw)) * Math.PI) * 14;
        const sleighY = barY - 12 - arcLift;

        // Spawn real-physics gifts from Santa's sack that arc, fall naturally, bounce & rest on the snow
        if (!reduced && sleighX > 65 && sleighX < vw - 65 && t >= nextGiftTime) {
          nextGiftTime = t + 1.9;
          const ci = giftColorIdx++ % boxBase.length;
          fallingGifts.push({
            x: sleighX - 11,
            y: sleighY - 12,
            vx: -8 + (Math.random() - 0.5) * 8,
            vy: -24 - Math.random() * 10,
            angle: -0.25 + Math.random() * 0.5,
            vAngle: (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.2),
            landed: false,
            landTime: 0,
            ci
          });
          if (fallingGifts.length > 10) fallingGifts.shift();
        }

        drawSantaTeam(gCtx, sleighX, sleighY, t);

        // 2f. Foreground sculpted sparkling snowdrift
        const snowGrad = gCtx.createLinearGradient(0, barY - 2, 0, groundH);
        snowGrad.addColorStop(0, '#FFFFFF');
        snowGrad.addColorStop(0.65, '#E0F2FE');
        snowGrad.addColorStop(1, '#BAE6FD');
        gCtx.fillStyle = snowGrad;
        gCtx.beginPath();
        gCtx.moveTo(0, groundH);
        for (let s = 0; s <= steps; s++) {
          const px = (vw * s) / steps;
          const dy = Math.sin(px * 0.022) * 2.2 + Math.cos(px * 0.01) * 1.2;
          gCtx.lineTo(px, barY + 3.2 + dy);
        }
        gCtx.lineTo(vw, groundH);
        gCtx.closePath();
        gCtx.fill();

        // Update & draw real-physics falling/landed gifts on top of the snow
        for (let i = fallingGifts.length - 1; i >= 0; i--) {
          const gf = fallingGifts[i];
          const snowSurfaceY = barY + 4.5 + Math.sin(gf.x * 0.022) * 2.0;
          let alpha = 1;
          if (!gf.landed) {
            gf.vy += 155 * dt;
            gf.x += gf.vx * dt;
            gf.y += gf.vy * dt;
            gf.angle += gf.vAngle * dt;
            if (gf.y >= snowSurfaceY) {
              gf.y = snowSurfaceY;
              if (Math.abs(gf.vy) > 22) {
                gf.vy = -gf.vy * 0.24;
                gf.vx *= 0.35;
                gf.vAngle *= 0.25;
              } else {
                gf.vy = 0;
                gf.vx = 0;
                gf.vAngle = 0;
                gf.landed = true;
                gf.landTime = t;
              }
            }
          } else {
            // Smoothly settle upright on the snow, rest for 7s, then gently fade out
            gf.angle *= Math.max(0, 1 - 10 * dt);
            const age = t - gf.landTime;
            if (age > 7.0) {
              alpha = Math.max(0, 1 - (age - 7.0) / 1.5);
              if (alpha <= 0.01) {
                fallingGifts.splice(i, 1);
                continue;
              }
            }
          }
          gCtx.save();
          gCtx.globalAlpha = alpha;
          gCtx.translate(gf.x, gf.y - 3.3);
          gCtx.rotate(gf.angle);
          drawGift(gCtx, 0, 3.3, 7.6, 6.6, boxBase[gf.ci], boxDark[gf.ci], ribCols[gf.ci]);
          gCtx.restore();
        }

        // Subtle sparkling snow glints on foreground snow
        const glintCount = Math.max(10, Math.round(vw / 90));
        for (let i = 0; i < glintCount; i++) {
          const gx = ((i * 137.5) % vw);
          const gy = barY + 6 + (i % 4) * 1.8;
          const ga = 0.25 + 0.75 * Math.max(0, Math.sin(t * 2.8 + i * 1.9));
          gCtx.fillStyle = `rgba(255, 255, 255, ${ga.toFixed(3)})`;
          gCtx.beginPath();
          gCtx.arc(gx, gy, 1.1, 0, Math.PI * 2);
          gCtx.fill();
        }

        if (!reduced) {
          requestAnimationFrame(renderScene);
        }
      }

      requestAnimationFrame(renderScene);
    })();