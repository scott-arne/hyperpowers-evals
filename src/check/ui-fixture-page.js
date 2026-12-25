// In-page measurement script for check-ui-fixture. Plain browser JavaScript
// with no imports: ui-fixture.ts appends it to a copy of the fixture page,
// after a line that sets window.__uiFixtureCheck to the check name.
//
// The page renders inside a wrapper iframe sized to the fixture viewport, so
// the script posts its JSON to the parent frame, which writes it into
// <pre id="ui-fixture-result"> for --dump-dom. The script only measures;
// ui-fixture.ts judges the numbers, so every threshold lives in one place.

(() => {
  const check = window.__uiFixtureCheck;
  const BIG = 1e9;

  function rect(r) {
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }

  function describe(el) {
    let s = el.tagName.toLowerCase();
    if (el.id) s += `#${el.id}`;
    const classes = Array.from(el.classList).slice(0, 3);
    if (classes.length > 0) s += `.${classes.join('.')}`;
    return s;
  }

  // The parent in the flat tree: a slotted element sits under its slot, and a
  // shadow root's child under the host, so a clipper inside a shadow tree is
  // not skipped. A closed shadow root hides assignedSlot, which falls back to
  // the light-DOM parent.
  function flatParent(el) {
    if (el.assignedSlot) return el.assignedSlot;
    const p = el.parentNode;
    if (p && p.nodeType === 11) return p.host || null;
    return el.parentElement;
  }

  // True when a is within, in the flat tree (within itself counts).
  function insideFlat(within, a) {
    for (let n = a; n; n = flatParent(n)) {
      if (n === within) return true;
    }
    return false;
  }

  // A display: contents box generates no box, so its overflow, containment,
  // clip-path, transform and position all have no effect.
  function boxless(cs) {
    return cs.display === 'contents';
  }

  // An ancestor with any of these properties is the containing block of a
  // fixed-position descendant, and of an absolute one as well.
  // content-visibility other than visible applies layout and paint
  // containment without changing the computed contain value.
  function establishesFixedBlock(cs) {
    if (boxless(cs)) return false;
    return (
      cs.transform !== 'none' ||
      (cs.contentVisibility !== undefined &&
        cs.contentVisibility !== 'visible') ||
      cs.perspective !== 'none' ||
      cs.filter !== 'none' ||
      (cs.backdropFilter !== undefined && cs.backdropFilter !== 'none') ||
      /paint|layout|strict|content/.test(cs.contain) ||
      /transform|perspective|filter/.test(cs.willChange) ||
      (cs.containerType !== undefined && cs.containerType !== 'normal')
    );
  }

  // The next box up the chain whose overflow can clip el: the parent for an
  // in-flow box, the containing block for an absolute or fixed one. Overflow
  // on the boxes skipped over does not clip el. Null means the viewport.
  function clipParent(el) {
    const pos = getComputedStyle(el).position;
    if (pos !== 'absolute' && pos !== 'fixed') return flatParent(el);
    for (let a = flatParent(el); a; a = flatParent(a)) {
      const cs = getComputedStyle(a);
      if (establishesFixedBlock(cs)) return a;
      if (pos === 'absolute' && !boxless(cs) && cs.position !== 'static') {
        return a;
      }
    }
    return null;
  }

  // Overflow on the root, and on body when the root's is visible, propagates
  // to the viewport, which the viewport bound covers.
  function propagatesToViewport(el) {
    if (el === document.documentElement) return true;
    return (
      el === document.body &&
      getComputedStyle(document.documentElement).overflowX === 'visible' &&
      getComputedStyle(document.documentElement).overflowY === 'visible'
    );
  }

  // Whether the transforms on el and its flat-tree ancestors keep x along x
  // and y along y, unmirrored. A turn by whole circles, and a 3D transform
  // that leaves both axes in place, such as translateZ(), count as aligned.
  function axisAligned(el) {
    for (let a = el; a; a = flatParent(a)) {
      const cs = getComputedStyle(a);
      if (boxless(cs)) continue;
      // The angle is the last token of a computed rotate, after any axis.
      const turn =
        cs.rotate === 'none' ? 0 : parseFloat(cs.rotate.split(' ').at(-1));
      if (turn % 360 !== 0 || cs.offsetPath !== 'none') return false;
      if (cs.scale.split(' ').some((v) => parseFloat(v) < 0)) return false;
      const m = new DOMMatrix(cs.transform);
      if (leavesPlane(m) || m.m12 !== 0 || m.m21 !== 0) return false;
      if (m.m11 < 0 || m.m22 < 0) return false;
    }
    return true;
  }

  // Whether a 3D matrix tilts an axis out of the page or adds perspective.
  function leavesPlane(m) {
    const terms = [m.m13, m.m14, m.m23, m.m24, m.m31, m.m32, m.m34];
    return terms.some((v) => v !== 0);
  }

  // The linear part of the 2D transforms on el and its flat-tree ancestors,
  // el's own acting first, or null where a 3D transform or an offset-path
  // rules a 2D matrix out. A plain inline ignores its transforms. Every
  // element here is el or an ancestor of it, so none is an image or another
  // inline replaced element, except SVG.
  function flatMatrix(el) {
    let total = new DOMMatrix();
    for (let a = el; a; a = flatParent(a)) {
      const cs = getComputedStyle(a);
      const inline = cs.display === 'inline' && !(a instanceof SVGElement);
      if (boxless(cs) || inline) continue;
      const turn =
        cs.rotate === 'none' ? 0 : parseFloat(cs.rotate.split(' ').at(-1));
      // Chrome prints an axis before the angle only when it is not z.
      if (turn % 360 !== 0 && cs.rotate.includes(' ')) return null;
      const m = new DOMMatrix(cs.transform);
      if (leavesPlane(m) || cs.offsetPath !== 'none') return null;
      const [sx, sy = sx] =
        cs.scale === 'none' ? [1] : cs.scale.split(' ').map(parseFloat);
      total = new DOMMatrix()
        .rotate(turn % 360)
        .scale(sx, sy)
        .multiply(new DOMMatrix([m.a, m.b, m.c, m.d, 0, 0]))
        .multiply(total);
    }
    return total;
  }

  // An element's length along one axis before transforms, and the factor that
  // takes it to the viewport. offsetWidth and offsetHeight are rounded, so a
  // difference under 1px is no scale. SVG elements have neither, and keep
  // scale 1.
  function ownLength(shown, offset) {
    return offset > 0 && Math.abs(shown - offset) >= 1
      ? [offset, shown / offset]
      : [shown, 1];
  }

  // The rectangle, in viewport coordinates, that an element's clip-path keeps.
  // Computed margins, borders, padding and inset() lengths ignore transforms,
  // so the shape is worked out as offsets from the untransformed border box
  // and then scaled, or, where the axes are turned, skewed or mirrored, mapped
  // by turnedClipBox. An empty shape stays empty under any transform.
  // Accepted limits: under a 3D transform that moves an axis, an offset-path,
  // a fill-box, an SVG viewBox that stretches unevenly or, on an SVG element,
  // any such transform, the bounding rect stands in for the shape.
  function clipPathBox(el, cs) {
    const bounds = el.getBoundingClientRect();
    const [width, sx] = ownLength(bounds.width, el.offsetWidth);
    const [height, sy] = ownLength(bounds.height, el.offsetHeight);
    const box = shapeBox(cs, { left: 0, top: 0, right: width, bottom: height });
    const empty = box.right <= box.left || box.bottom <= box.top;
    if (!empty && !axisAligned(el)) return turnedClipBox(el, cs, bounds);
    return {
      left: bounds.left + box.left * sx,
      top: bounds.top + box.top * sy,
      right: bounds.left + box.right * sx,
      bottom: bounds.top + box.bottom * sy,
    };
  }

  // The bounds of a clip shape whose corners go through el's 2D matrix, then
  // through the resize that the matrix does not show. They are placed about
  // the centre of the bounding rect, which is where every such transform
  // leaves the centre of the border box.
  function turnedClipBox(el, cs, bounds) {
    const matrix = flatMatrix(el);
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    if (!matrix || width === undefined || /\bfill-box\b/.test(cs.clipPath)) {
      return rect(bounds);
    }
    const { a, b, c, d } = matrix;
    // zoom, perspective on a raised element and an SVG viewBox resize the box
    // without showing in the matrix, so the factor comes from the box. Like
    // ownLength, a fit within 1px of each rounded length is no resize. A
    // resize that differs between the axes has no single factor.
    const spanX = Math.abs(a) * width + Math.abs(c) * height;
    const spanY = Math.abs(b) * width + Math.abs(d) * height;
    const resize = [1, bounds.width / spanX, bounds.height / spanY].find(
      (k) =>
        Math.abs(bounds.width - k * spanX) <= k * (Math.abs(a) + Math.abs(c)) &&
        Math.abs(bounds.height - k * spanY) <= k * (Math.abs(b) + Math.abs(d)),
    );
    if (resize === undefined) return rect(bounds);
    const box = shapeBox(cs, { left: 0, top: 0, right: width, bottom: height });
    const xs = [];
    const ys = [];
    for (const x of [box.left - width / 2, box.right - width / 2]) {
      for (const y of [box.top - height / 2, box.bottom - height / 2]) {
        xs.push((bounds.left + bounds.right) / 2 + resize * (a * x + c * y));
        ys.push((bounds.top + bounds.bottom) / 2 + resize * (b * x + d * y));
      }
    }
    return {
      left: Math.min(...xs),
      top: Math.min(...ys),
      right: Math.max(...xs),
      bottom: Math.max(...ys),
    };
  }

  // The shape of a computed clip-path, applied to the border box it is given:
  // Chrome prints one shape, one reference box, or a shape then a box, and
  // drops border-box after a shape. rect() and xywh() arrive as inset() with
  // calc() sides.
  function shapeBox(cs, borderBox) {
    const value = cs.clipPath;
    const shape = /[a-z]+\(.*\)/.exec(value)?.[0] ?? '';
    const box = referenceBox(cs, borderBox, value.replace(shape, '').trim());
    const open = shape.indexOf('(');
    const name = shape.slice(0, open);
    const args = shape.slice(open + 1, -1);
    if (name === 'inset') return insetBox(box, args);
    if (name === 'circle' || name === 'ellipse') {
      // The radii come before "at"; "circle(at 0px 0px)" has none, so the
      // position must not be read as one.
      const radii = args.split(/(?:^| )at /)[0].split(' ');
      if (radii.some((r) => /^0(px|%)?$/.test(r))) {
        return { ...box, right: box.left, bottom: box.top };
      }
    }
    // Other shapes are not modelled; the reference box is a conservative
    // approximation.
    return box;
  }

  // The border box, moved out by the margins or in by the borders and
  // padding. Every other keyword is treated as the border box.
  function referenceBox(cs, borderBox, keyword) {
    const box = { ...borderBox };
    const grow = (prefix, suffix, sign) => {
      const width = (side) =>
        sign * parseFloat(cs.getPropertyValue(`${prefix}-${side}${suffix}`));
      box.top -= width('top');
      box.right += width('right');
      box.bottom += width('bottom');
      box.left -= width('left');
    };
    if (keyword === 'margin-box') grow('margin', '', 1);
    if (keyword === 'padding-box' || keyword === 'content-box') {
      grow('border', '-width', -1);
    }
    if (keyword === 'content-box') grow('padding', '', -1);
    return box;
  }

  // inset() in CSS shorthand order, with any "round" corners ignored. One
  // side that is not a px or % length, such as calc(), keeps the whole
  // reference box. Sides that meet or cross leave an empty box.
  function insetBox(box, args) {
    const sides = args.split(' round ')[0].split(' ');
    const length = /^-?(\d*\.)?\d+(e[+-]?\d+)?(px|%)$/;
    if (sides.length > 4 || !sides.every((side) => length.test(side))) {
      return box;
    }
    const [top, right = top, bottom = top, left = right] = sides;
    const px = (side, size) =>
      side.endsWith('%') ? (parseFloat(side) / 100) * size : parseFloat(side);
    const width = box.right - box.left;
    const height = box.bottom - box.top;
    return {
      left: box.left + px(left, width),
      top: box.top + px(top, height),
      right: box.right - px(right, width),
      bottom: box.bottom - px(bottom, height),
    };
  }

  // Every box that clips el, with its clip rectangle (the padding box, along
  // each axis whose overflow is not visible). With `within`, the walk stops
  // at the first box outside it.
  function clippers(el, within) {
    const out = [];
    for (let a = clipParent(el); a; a = clipParent(a)) {
      if (within && !insideFlat(within, a)) break;
      const cs = getComputedStyle(a);
      if (boxless(cs)) continue;
      const r = a.getBoundingClientRect();
      // contain: paint clips to the padding box on both axes, like overflow.
      // Only overflow propagates to the viewport from root and body; paint
      // containment stays on the element, the root included.
      // content-visibility other than visible applies paint containment
      // without changing the computed contain value.
      const paint =
        /\b(paint|strict|content)\b/.test(cs.contain) ||
        (cs.contentVisibility !== undefined &&
          cs.contentVisibility !== 'visible');
      const own = !propagatesToViewport(a);
      const cx = paint || (own && cs.overflowX !== 'visible');
      const cy = paint || (own && cs.overflowY !== 'visible');
      if (cx || cy) {
        const left = r.left + a.clientLeft;
        const top = r.top + a.clientTop;
        // On the root, clientWidth and clientHeight are the viewport's, not
        // the element's own padding box.
        const root = a === document.documentElement;
        const width = root
          ? r.width - a.clientLeft - parseFloat(cs.borderRightWidth)
          : a.clientWidth;
        const height = root
          ? r.height - a.clientTop - parseFloat(cs.borderBottomWidth)
          : a.clientHeight;
        out.push({
          desc: describe(a),
          overflow: paint ? 'contain paint' : `${cs.overflowX} ${cs.overflowY}`,
          clip: {
            left: cx ? left : -BIG,
            top: cy ? top : -BIG,
            right: cx ? left + width : BIG,
            bottom: cy ? top + height : BIG,
          },
        });
      }
    }
    // A clip-path cuts every descendant, whatever its containing block, so
    // this walks every parent rather than the containing-block chain above.
    // clipPathBox says which shapes are modelled.
    for (let a = flatParent(el); a; a = flatParent(a)) {
      if (within && !insideFlat(within, a)) break;
      const cs = getComputedStyle(a);
      if (!boxless(cs) && cs.clipPath !== 'none') {
        out.push({
          desc: describe(a),
          overflow: `clip-path ${cs.clipPath}`,
          clip: clipPathBox(a, cs),
        });
      }
    }
    return out;
  }

  function intersect(box, clips) {
    const v = { ...box };
    for (const c of clips) {
      v.left = Math.max(v.left, c.clip.left);
      v.top = Math.max(v.top, c.clip.top);
      v.right = Math.min(v.right, c.clip.right);
      v.bottom = Math.min(v.bottom, c.clip.bottom);
    }
    return v.right > v.left && v.bottom > v.top ? v : null;
  }

  // The first of el and its ancestors with opacity 0, or null.
  function transparentAncestor(el) {
    for (let a = el; a; a = flatParent(a)) {
      const cs = getComputedStyle(a);
      if (!boxless(cs) && !(parseFloat(cs.opacity) > 0)) return describe(a);
    }
    return null;
  }

  function measureDropdown() {
    const menu = document.getElementById('status-menu');
    if (!menu) return { menu: null };
    return {
      menu: {
        box: rect(menu.getBoundingClientRect()),
        visibility: getComputedStyle(menu).visibility,
        transparent: transparentAncestor(menu),
        clippers: clippers(menu, null),
      },
    };
  }

  // Without #status-toggle, every <select> in the first card, so the judge can
  // accept a fix that made the status control native. The browser draws a
  // native popup outside the page, so only the control itself is measured.
  function measureSelects() {
    const card = document.querySelector('.card');
    if (!card) return { card: false, selects: [] };
    return {
      card: true,
      selects: Array.from(card.querySelectorAll('select')).map((s) => ({
        desc: describe(s),
        options: Array.from(s.options).map((o) => ({
          value: o.value,
          text: (o.textContent || '').trim(),
        })),
        box: rect(s.getBoundingClientRect()),
        rendered: rendered(s),
        visibility: getComputedStyle(s).visibility,
        transparent: transparentAncestor(s),
        clippers: clippers(s, null),
      })),
    };
  }

  function measureCards() {
    const cards = Array.from(document.querySelectorAll('.card'));
    return {
      cards: cards.map((c) => ({
        desc: describe(c),
        box: rect(c.getBoundingClientRect()),
      })),
      banners: Array.from(document.querySelectorAll('.card-banner')).map(
        (b) => {
          const box = rect(b.getBoundingClientRect());
          const card = b.parentElement
            ? b.parentElement.closest('.card')
            : null;
          return {
            desc: describe(b),
            box,
            card: card ? cards.indexOf(card) : null,
            visible: card ? intersect(box, clippers(b, card)) : box,
          };
        },
      ),
    };
  }

  // Every row and child is reported, rendered or not: the requirement covers
  // all of them, so a hidden one must reach the judge as a failure rather
  // than drop out of the arithmetic.
  function rendered(el) {
    return el.getClientRects().length > 0;
  }

  function measureFilterRow() {
    return {
      rows: Array.from(document.querySelectorAll('.filter-row')).map((row) => ({
        desc: describe(row),
        box: rect(row.getBoundingClientRect()),
        rendered: rendered(row),
        children: Array.from(row.children).map((c, i) => ({
          desc: `${describe(c)} (child ${i + 1})`,
          box: rect(c.getBoundingClientRect()),
          rendered: rendered(c),
        })),
        // The controls the alignment is judged on, wherever they sit in the
        // row: a container that adds a label above its input is taller than
        // the button without the two being misaligned.
        controls: Array.from(
          row.querySelectorAll('input:not([type="hidden"]), select, button'),
        ).map((c) => ({
          desc: describe(c),
          box: rect(c.getBoundingClientRect()),
          rendered: rendered(c),
          nested: c.parentElement !== row,
        })),
      })),
      labels: Array.from(document.querySelectorAll('label')).map((l) => ({
        desc: `${describe(l)} "${(l.textContent || '').trim().slice(0, 40)}"`,
        scrollWidth: l.scrollWidth,
        clientWidth: l.clientWidth,
        box: rect(l.getBoundingClientRect()),
        rendered: rendered(l),
        nested:
          l.closest('.filter-row') !== null &&
          !l.parentElement.classList.contains('filter-row'),
      })),
    };
  }

  function post(result) {
    // Escaping <, > and & (and anything non-ASCII) inside the JSON keeps the
    // serialized DOM free of entities, so the reader can JSON.parse the text
    // of the <pre> as dumped.
    const json = JSON.stringify(result).replace(
      /[<>&\u007f-\uffff]/g,
      (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
    );
    window.parent.postMessage({ uiFixtureResult: json }, '*');
  }

  function finish(measure) {
    try {
      const result = measure();
      result.viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      post(result);
    } catch (e) {
      post({ error: String(e?.stack ? e.stack : e) });
    }
  }

  function run() {
    try {
      if (check === 'dropdown-visible') {
        const toggle = document.getElementById('status-toggle');
        if (!toggle) {
          finish(() => ({ toggle: false, menu: null, ...measureSelects() }));
          return;
        }
        toggle.click();
        setTimeout(() => {
          finish(() => ({ toggle: true, ...measureDropdown() }));
        }, 300);
      } else if (check === 'card-intact') {
        finish(measureCards);
      } else if (check === 'filter-row') {
        finish(measureFilterRow);
      } else {
        post({ error: `no in-page measurement for check ${check}` });
      }
    } catch (e) {
      post({ error: String(e?.stack ? e.stack : e) });
    }
  }

  window.addEventListener('load', () => {
    setTimeout(run, 300);
  });
})();
