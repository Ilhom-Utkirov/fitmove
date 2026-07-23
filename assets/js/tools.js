/* ===== FitMove — BMI & calorie calculators ===== */
const Tools = (() => {
  function bmi() {
    const h = parseFloat(document.getElementById('bmiHeight').value);
    const w = parseFloat(document.getElementById('bmiWeight').value);
    const out = document.getElementById('bmiResult');
    if (!h || !w || h < 50 || w < 20) { out.className = 'result'; out.textContent = 'Enter a valid height and weight.'; return; }
    const b = w / Math.pow(h / 100, 2);
    let cat, note, color;
    if (b < 18.5) { cat = 'Underweight'; color = 'var(--accent-3)'; note = 'Focus on nutritious, calorie-dense foods and strength training to build up healthily.'; }
    else if (b < 25) { cat = 'Healthy weight'; color = 'var(--accent)'; note = 'Great range! Keep training and eating well to maintain it.'; }
    else if (b < 30) { cat = 'Overweight'; color = '#f6c445'; note = 'A small calorie deficit and regular movement will help. Try the Fat Burner HIIT and high-protein recipes.'; }
    else { cat = 'Obese'; color = 'var(--danger)'; note = "You can absolutely turn this around — start gentle with Foundation + daily walks, and let me remind you to stay hydrated. One step at a time."; }
    out.className = 'result show';
    out.innerHTML = `<span class="rv" style="color:${color}">${b.toFixed(1)}</span>
      <div style="margin-top:6px"><strong style="color:${color}">${cat}</strong></div>
      <p class="muted" style="margin-top:8px">${note}</p>`;
  }

  function calories() {
    const age = parseFloat(document.getElementById('calAge').value);
    const sex = document.getElementById('calSex').value;
    const h = parseFloat(document.getElementById('calHeight').value);
    const w = parseFloat(document.getElementById('calWeight').value);
    const act = parseFloat(document.getElementById('calActivity').value);
    const out = document.getElementById('calResult');
    if (!age || !h || !w) { out.className = 'result'; out.textContent = 'Fill in age, height and weight.'; return; }
    // Mifflin-St Jeor
    const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'male' ? 5 : -161);
    const tdee = Math.round(bmr * act);
    out.className = 'result show';
    out.innerHTML = `
      <span class="rv">${tdee}</span> <span class="muted">kcal / day to maintain</span>
      <div class="macros" style="margin-top:12px">
        <div><strong>${tdee - 400}</strong><small>lose fat</small></div>
        <div><strong>${tdee}</strong><small>maintain</small></div>
        <div><strong>${tdee + 300}</strong><small>build muscle</small></div>
      </div>
      <p class="muted" style="margin-top:10px">Aim for ~${Math.round(w * 1.8)}g protein daily. These are estimates — adjust based on real results over 2–3 weeks.</p>`;
  }

  function init() {
    document.getElementById('bmiCalc').addEventListener('click', bmi);
    document.getElementById('calCalc').addEventListener('click', calories);
  }

  return { init };
})();
