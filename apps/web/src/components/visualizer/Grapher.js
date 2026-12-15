export class Grapher {
  constructor(canvasEl, legendEl) {
    this.canvas = canvasEl;
    this.legendEl = legendEl;
    this.ctx = canvasEl ? canvasEl.getContext('2d') : null;

    this.scale = 20; // 20px per unit
    this.originX = canvasEl ? canvasEl.width / 2 : 300;
    this.originY = canvasEl ? canvasEl.height / 2 : 160;

    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.currentFn = x => x * x - 5 * x + 6;
    this.fnLabel = 'f(x) = x^2 - 5x + 6';

    this.initEvents();
    this.draw();
  }

  setFunction(fn, label) {
    this.currentFn = fn || (x => 0);
    this.fnLabel = label || 'f(x)';
    this.draw();
  }

  plot(graphData) {
    if (!graphData) return;
    if (typeof graphData === 'function') {
      this.setFunction(graphData, 'f(x)');
    } else if (graphData.fn) {
      this.setFunction(graphData.fn, graphData.label || 'f(x)');
    } else if (graphData.graphFn) {
      this.setFunction(graphData.graphFn, graphData.label || 'f(x)');
    }
  }

  initEvents() {
    if (!this.canvas) return;

    this.canvas.addEventListener('mousedown', e => {
      this.isDragging = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', e => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.originX += dx;
      this.originY += dy;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.draw();
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    // Touch events for mobile
    this.canvas.addEventListener('touchstart', e => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    this.canvas.addEventListener('touchmove', e => {
      if (this.isDragging && e.touches.length === 1) {
        const dx = e.touches[0].clientX - this.lastMouse.x;
        const dy = e.touches[0].clientY - this.lastMouse.y;
        this.originX += dx;
        this.originY += dy;
        this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        this.draw();
      }
    }, { passive: true });

    this.canvas.addEventListener('touchend', () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      
      const mouseX = e.offsetX;
      const mouseY = e.offsetY;

      this.originX = mouseX - (mouseX - this.originX) * zoomFactor;
      this.originY = mouseY - (mouseY - this.originY) * zoomFactor;
      this.scale *= zoomFactor;

      this.scale = Math.max(5, Math.min(200, this.scale));
      this.draw();
    });
  }

  setZoom(delta) {
    if (delta > 0) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
  }

  zoomIn() {
    this.scale = Math.min(200, this.scale * 1.25);
    this.draw();
  }

  zoomOut() {
    this.scale = Math.max(5, this.scale / 1.25);
    this.draw();
  }

  resetView() {
    this.scale = 20;
    this.originX = this.canvas.width / 2;
    this.originY = this.canvas.height / 2;
    this.draw();
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    if (parent) {
      const rect = parent.getBoundingClientRect();
      if (rect.width > 100) {
        this.canvas.width = Math.floor(rect.width - 40);
        this.originX = this.canvas.width / 2;
        this.originY = this.canvas.height / 2;
        this.draw();
      }
    }
  }

  draw() {
    if (!this.ctx || !this.canvas) return;

    const w = this.canvas.width;
    const h = this.canvas.height;

    // Clear background
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(0, 0, w, h);

    // Draw Grid & Numerical Axis Ticks
    this.ctx.lineWidth = 1;

    const stepPx = this.scale;

    // Vertical grid & ticks
    for (let x = this.originX % stepPx; x < w; x += stepPx) {
      this.ctx.strokeStyle = '#1e293b';
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, h);
      this.ctx.stroke();

      const val = Math.round((x - this.originX) / this.scale);
      if (val !== 0 && Math.abs(x - this.originX) > 10) {
        this.ctx.fillStyle = '#64748b';
        this.ctx.font = '10px Inter, sans-serif';
        this.ctx.fillText(`${val}`, x - 4, this.originY + 14);
      }
    }

    // Horizontal grid & ticks
    for (let y = this.originY % stepPx; y < h; y += stepPx) {
      this.ctx.strokeStyle = '#1e293b';
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(w, y);
      this.ctx.stroke();

      const val = Math.round((this.originY - y) / this.scale);
      if (val !== 0 && Math.abs(y - this.originY) > 10) {
        this.ctx.fillStyle = '#64748b';
        this.ctx.font = '10px Inter, sans-serif';
        this.ctx.fillText(`${val}`, this.originX + 6, y + 4);
      }
    }

    // Axes
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 2;

    // X Axis
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.originY);
    this.ctx.lineTo(w, this.originY);
    this.ctx.stroke();

    // Y Axis
    this.ctx.beginPath();
    this.ctx.moveTo(this.originX, 0);
    this.ctx.lineTo(this.originX, h);
    this.ctx.stroke();

    // Function Curve
    if (this.currentFn) {
      this.ctx.strokeStyle = '#38bdf8';
      this.ctx.lineWidth = 2.5;
      this.ctx.beginPath();

      let started = false;
      for (let px = 0; px < w; px += 2) {
        const xVal = (px - this.originX) / this.scale;
        try {
          const yVal = this.currentFn(xVal);
          if (typeof yVal === 'number' && !isNaN(yVal) && isFinite(yVal)) {
            const py = this.originY - yVal * this.scale;
            if (!started) {
              this.ctx.moveTo(px, py);
              started = true;
            } else {
              this.ctx.lineTo(px, py);
            }
          }
        } catch {
          started = false;
        }
      }
      this.ctx.stroke();
    }
  }
}
