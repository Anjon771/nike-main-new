// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The shoe is a pen: two lines, then two more, then the whole page
  const TX = [...Array(8)].map((_, i) => $("t" + i)), J = [[1, 0.24, 0.34], [4, 0.5, 0.57], [5, 0.59, 0.68]];
  function scene(p) {
    let x = 400, y = 640; const Y = (i) => 84 + i * 66; const W = (i) => TX[i].getComputedTextLength() + 16;
    for (let i = 0; i < 8; i++) $("h" + i).setAttribute("width", 0);
    J.forEach(([i, a, b]) => $("h" + i).setAttribute("width", W(i) * part(p, a, b)));
    const K = [[0, 420, 560], [0.16, 420, 560], [0.24, 80, Y(1)], [0.34, 80 + W(1), Y(1)], [0.42, 400, 380], [0.5, 80, Y(4)], [0.57, 80 + W(4), Y(4)], [0.59, 80, Y(5)], [0.68, 80 + W(5), Y(5)], [0.76, 20, 60]]; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; let t = part(p, K[i][0], K[i + 1][0]); x = K[i][1] + (K[i + 1][1] - K[i][1]) * t; y = K[i][2] + (K[i + 1][2] - K[i][2]) * t;
    const f = part(p, 0.77, 0.96), L = $("al").getTotalLength(); $("al").setAttribute("stroke-dashoffset", 1 - f); $("al").style.opacity = f > 0 ? 1 : 0; if (f > 0) { const q = $("al").getPointAtLength(f * L); x = q.x; y = q.y; }
    $("pn").setAttribute("transform", `translate(${Math.min(430, x)} ${y}) rotate(${-24 + Math.sin(x / 26) * 5})`);
  }
  const AT = [0, 0.24, 0.5, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
