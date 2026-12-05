(() => {
  const tableBody = document.getElementById('letter-table-body');
  if (tableBody) {
    for (let i = 0; i < 13; i += 1) {
      const left = i + 1;
      const right = i + 14;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${String.fromCharCode(64 + left)}</td><td>$${(left / 100).toFixed(2)}</td>
        <td>${String.fromCharCode(64 + right)}</td><td>$${(right / 100).toFixed(2)}</td>
      `;
      tableBody.appendChild(row);
    }
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('show');
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-on-scroll').forEach((el) => observer.observe(el));

  const counters = document.querySelectorAll('[data-count]');
  counters.forEach((counter) => {
    const target = Number(counter.getAttribute('data-count'));
    let value = 0;
    const step = Math.max(1, Math.floor(target / 60));
    const tick = () => {
      value = Math.min(target, value + step);
      counter.textContent = value.toLocaleString();
      if (value < target) requestAnimationFrame(tick);
    };
    tick();
  });
})();
